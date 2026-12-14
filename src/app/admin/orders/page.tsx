import { db } from "@/lib/db";
import { can, requireAdminPage } from "@/lib/rbac";
import { formatCents, formatDateTime, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/components/AdminLabels";
import { AdminOrderStatus, AdminPaymentVerify } from "@/components/AdminOrderActions";
import Link from "next/link";
export const dynamic = "force-dynamic";

const STATUSES = ["PENDING_PAYMENT", "PAYMENT_REVIEW", "PAID", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"];

export default async function AdminOrders({ searchParams }: { searchParams: { status?: string } }) {
  const user = await requireAdminPage("order:manage");
  const statusFilter = STATUSES.includes(searchParams.status ?? "") ? searchParams.status! : "";
  const [orders, counts] = await Promise.all([
    db.order.findMany({ where: statusFilter ? { status: statusFilter as any } : {}, orderBy: { createdAt: "desc" }, include: { user: true, payment: true, items: true, delivery: true }, take: 100 }),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const countByStatus = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));
  const canVerify = can(user.role, "payment:verify");
  return (<div>
    <h1 className="text-3xl font-black">Orders <span className="font-khmer text-xl text-muted">ការបញ្ជាទិញ</span> ({orders.length})</h1>
    <div className="flex flex-wrap gap-2 mt-4">
      <Link href="/admin/orders" className={`h-11 px-4 rounded-full text-sm font-semibold inline-flex items-center border ${!statusFilter ? "bg-ink text-white border-ink" : "bg-white border-line"}`}>All ({counts.reduce((a, c) => a + c._count._all, 0)})</Link>
      {STATUSES.map((s) => (countByStatus[s] ?? 0) > 0 && <Link key={s} href={`/admin/orders?status=${s}`} className={`h-11 px-4 rounded-full text-sm font-semibold inline-flex items-center border ${statusFilter === s ? "bg-ink text-white border-ink" : "bg-white border-line"}`}>{s.replaceAll("_", " ")} ({countByStatus[s]})</Link>)}
    </div>
    {orders.length === 0 ? (
      <div className="card p-8 mt-6 text-center"><p className="font-bold text-lg">No orders yet</p><p className="text-muted mt-1">{statusFilter ? `No orders with status ${statusFilter}.` : "Orders placed in the shop will appear here for confirmation, packing and delivery."}</p></div>
    ) : orders.map((o) => (
      <div key={o.id} className="card p-5 mt-4">
        <div className="flex flex-wrap justify-between gap-3">
          <div>
            <p className="font-bold text-lg">{o.code} · {o.user.name} <span className="text-muted font-normal text-sm">{o.user.email ?? o.user.phone ?? ""}</span></p>
            <p className="text-muted text-sm">{formatDateTime(o.createdAt)} · {o.items.length} item{o.items.length === 1 ? "" : "s"} · {o.paymentMethod}{o.promoCode ? ` · Promo ${o.promoCode}` : ""}{o.note ? ` · “${o.note}”` : ""}</p>
            <p className="text-sm mt-1"><span className="font-semibold">{ORDER_STATUS_LABELS[o.status] ?? o.status}</span> · Payment: {PAYMENT_STATUS_LABELS[o.paymentStatus] ?? o.paymentStatus}</p>
          </div>
          <p className="font-black text-xl whitespace-nowrap">{formatCents(o.totalCents)}</p>
        </div>
        <details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold text-accent">Items · ទំនិញ ({o.items.reduce((a, i) => a + i.qty, 0)})</summary>
          <ul className="mt-2 space-y-1 text-muted">{o.items.map((i) => <li key={i.id}>{i.productName}{i.size ? ` · ${i.size}` : ""}{i.color ? ` · ${i.color}` : ""} — {i.qty} × {formatCents(i.unitPriceCents)} = {formatCents(i.qty * i.unitPriceCents)}</li>)}</ul>
          <p className="mt-2">Subtotal {formatCents(o.subtotalCents)} · Discount −{formatCents(o.discountCents)} · Delivery {formatCents(o.deliveryCents)} · <strong>Total {formatCents(o.totalCents)}</strong></p>
        </details>
        {o.payment?.proofUrl && <p className="mt-2 text-sm"><a href={o.payment.proofUrl} target="_blank" rel="noreferrer" className="text-accent font-semibold">View payment proof ↗</a>{o.payment.reference ? ` · Ref: ${o.payment.reference}` : ""}</p>}
        {o.delivery && <p className="mt-1 text-sm text-muted">Delivery: {o.delivery.status}{o.delivery.staffId ? " · assigned" : " · unassigned"} — <Link href="/admin/delivery" className="text-accent font-semibold">manage</Link></p>}
        <div className="flex flex-wrap gap-3 mt-4 items-center">
          <AdminOrderStatus orderId={o.id} status={o.status} />
          {canVerify && o.payment && o.payment.status === "PENDING_VERIFICATION" && <AdminPaymentVerify paymentId={o.payment.id} orderCode={o.code} />}
        </div>
      </div>))}
  </div>);
}
