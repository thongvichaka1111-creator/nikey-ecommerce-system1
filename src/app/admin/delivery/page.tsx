import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/rbac";
import { formatCents, formatDateTime, DELIVERY_STATUS_LABELS, ORDER_STATUS_LABELS } from "@/components/AdminLabels";
import AdminDeliveryActions from "@/components/AdminDeliveryActions";
import Link from "next/link";
export const dynamic = "force-dynamic";

export default async function AdminDelivery({ searchParams }: { searchParams: { status?: string } }) {
  await requireAdminPage("delivery:manage");
  const statusFilter = searchParams.status || "";
  const [deliveries, couriers, counts] = await Promise.all([
    db.delivery.findMany({ where: statusFilter ? { status: statusFilter as any } : {}, orderBy: { id: "desc" }, include: { order: { include: { user: true, address: true } }, staff: true }, take: 100 }),
    db.user.findMany({ where: { role: "DELIVERY", isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.delivery.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const unassigned = deliveries.filter((d) => !d.staffId).length;
  return (<div>
    <h1 className="text-3xl font-black">Delivery <span className="font-khmer text-xl text-muted">ការដឹកជញ្ជូន</span> ({deliveries.length})</h1>
    <p className="text-muted mt-1">Deliveries are created automatically when an order is paid (or its payment is verified by staff). {unassigned > 0 && <span className="text-amber-600 font-semibold">{unassigned} unassigned — assign a rider below.</span>}</p>
    <div className="flex flex-wrap gap-2 mt-4">
      <Link href="/admin/delivery" className={`h-11 px-4 rounded-full text-sm font-semibold inline-flex items-center border ${!statusFilter ? "bg-ink text-white border-ink" : "bg-white border-line"}`}>All</Link>
      {["ASSIGNED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED"].map((s) => <Link key={s} href={`/admin/delivery?status=${s}`} className={`h-11 px-4 rounded-full text-sm font-semibold inline-flex items-center border ${statusFilter === s ? "bg-ink text-white border-ink" : "bg-white border-line"}`}>{s.replaceAll("_", " ")} ({counts.find((c) => c.status === s)?._count._all ?? 0})</Link>)}
    </div>
    {deliveries.length === 0 ? (
      <div className="card p-8 mt-6 text-center"><p className="font-bold text-lg">No deliveries yet</p><p className="text-muted mt-1">Deliveries are created when an order is paid. {couriers.length === 0 && "Tip: add staff with the DELIVERY role (Users page, Super Admin) so you can assign riders."}</p></div>
    ) : deliveries.map((d) => (
      <div key={d.id} className="card p-5 mt-4">
        <div className="flex flex-wrap justify-between gap-3">
          <div>
            <p className="font-bold text-lg">{d.order.code} · {d.order.user.name}</p>
            <p className="text-muted text-sm">{ORDER_STATUS_LABELS[d.order.status] ?? d.order.status} · {formatCents(d.order.totalCents)} · Fee {formatCents(d.feeCents)}</p>
            <p className="text-sm mt-1"><span className="font-semibold">{DELIVERY_STATUS_LABELS[d.status] ?? d.status}</span> · Rider: <strong>{d.staff?.name ?? "Unassigned"}</strong>{d.deliveredAt ? ` · Delivered ${formatDateTime(d.deliveredAt)}` : ""}</p>
            {d.order.address && <p className="text-muted text-sm mt-1">Deliver to: {d.order.address.receiver} · {d.order.address.phone} · {d.order.address.province}{d.order.address.district ? `, ${d.order.address.district}` : ""} · {d.order.address.detail}</p>}
            {d.note && <p className="text-muted text-sm">Note: {d.note}</p>}
          </div>
        </div>
        <div className="mt-4"><AdminDeliveryActions deliveryId={d.id} status={d.status} staffId={d.staffId} couriers={couriers} /></div>
        {couriers.length === 0 && <p className="text-muted text-sm mt-2">No delivery riders yet — add staff with the DELIVERY role on the Users page.</p>}
      </div>))}
  </div>);
}
