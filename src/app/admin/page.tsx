import { db } from "@/lib/db";
import { can, requireAdminPage } from "@/lib/rbac";
import AdminStatCard from "@/components/AdminStatCard";
import { AdminOrderStatus, AdminPaymentVerify } from "@/components/AdminOrderActions";
import { formatCents, formatDateTime, ORDER_STATUS_LABELS } from "@/components/AdminLabels";
import Link from "next/link";
export const dynamic = "force-dynamic";

const PAID_STATUSES = ["PAID", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"] as const;

export default async function AdminDashboard() {
  const user = await requireAdminPage(null);
  const monthStart = new Date();
  monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const [revenue, revenueMonth, orderCount, pendingOrders, userCount, customerCount, payments, lowStock, recentOrders] = await Promise.all([
    db.order.aggregate({ _sum: { totalCents: true }, where: { status: { in: [...PAID_STATUSES] } } }),
    db.order.aggregate({ _sum: { totalCents: true }, where: { status: { in: [...PAID_STATUSES] }, createdAt: { gte: monthStart } } }),
    db.order.count(),
    db.order.count({ where: { status: { in: ["PENDING_PAYMENT", "PAYMENT_REVIEW"] } } }),
    db.user.count(),
    db.user.count({ where: { role: "CUSTOMER" } }),
    can(user.role, "payment:verify")
      ? db.payment.findMany({ where: { status: "PENDING_VERIFICATION" }, include: { order: { include: { user: true } } }, orderBy: { order: { createdAt: "desc" } }, take: 10 })
      : Promise.resolve([]),
    can(user.role, "product:view")
      ? db.productVariant.findMany({ where: { stock: { lte: 5 }, isActive: true }, include: { product: true }, orderBy: { stock: "asc" }, take: 10 })
      : Promise.resolve([]),
    can(user.role, "order:manage")
      ? db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { user: true, payment: true } })
      : Promise.resolve([]),
  ]);
  const lowStockCount = can(user.role, "product:view") ? await db.productVariant.count({ where: { stock: { lte: 5 }, isActive: true } }) : 0;

  return (<div>
    <h1 className="text-3xl font-black">Dashboard <span className="font-khmer text-xl text-muted">ផ្ទាំងគ្រប់គ្រង</span></h1>
    <p className="text-muted mt-1">Welcome back, {user.name} — {user.role}. <span className="font-khmer">សួស្តី</span></p>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      {can(user.role, "finance:view") && <AdminStatCard label="Revenue (paid orders)" labelKm="ចំណូល" value={formatCents(revenue._sum.totalCents ?? 0)} sub={`This month: ${formatCents(revenueMonth._sum.totalCents ?? 0)}`} href="/admin/finance" />}
      <AdminStatCard label="Orders" labelKm="ការបញ្ជាទិញ" value={String(orderCount)} sub={pendingOrders > 0 ? `${pendingOrders} awaiting payment` : "No orders awaiting payment"} href={can(user.role, "order:manage") ? "/admin/orders" : undefined} />
      <AdminStatCard label="Users" labelKm="អ្នកប្រើប្រាស់" value={String(userCount)} sub={`${customerCount} customers`} href={can(user.role, "user:manage") ? "/admin/users" : undefined} />
      {can(user.role, "product:view") && <AdminStatCard label="Low-stock variants" labelKm="ស្តុកទាប" value={String(lowStockCount)} sub={lowStockCount > 0 ? "Stock 5 or fewer — reorder soon" : "All variants stocked"} href="/admin/inventory" />}
      {can(user.role, "payment:verify") && <AdminStatCard label="Payments to verify" labelKm="ត្រូវផ្ទៀងផ្ទាត់" value={String(payments.length)} sub="ABA / KHQR / ACLEDA / Card proof" href="/admin/orders" />}
    </div>

    {can(user.role, "payment:verify") && (<section className="mt-10">
      <div className="flex items-baseline justify-between"><h2 className="text-xl font-bold">Payments waiting for verification <span className="font-khmer text-muted text-base">រង់ចាំផ្ទៀងផ្ទាត់</span> ({payments.length})</h2><Link href="/admin/orders" className="text-accent font-semibold">All orders →</Link></div>
      {payments.length === 0 ? <p className="card p-5 mt-3 text-muted">No payments waiting for verification.</p> : payments.map((p) => (
        <div key={p.id} className="card p-4 mt-3 flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-52">
            <p className="font-bold">{p.order.code} · {p.order.user.name}</p>
            <p className="text-muted text-sm">{p.method} · {formatCents(p.amountCents)}{p.reference ? ` · Ref: ${p.reference}` : ""} · {formatDateTime(p.order.createdAt)}</p>
            {p.proofUrl && <a href={p.proofUrl} target="_blank" rel="noreferrer" className="text-accent font-semibold text-sm">View payment proof ↗</a>}
          </div>
          <AdminPaymentVerify paymentId={p.id} orderCode={p.order.code} />
        </div>))}
    </section>)}

    {can(user.role, "order:manage") && (<section className="mt-10">
      <div className="flex items-baseline justify-between"><h2 className="text-xl font-bold">Recent orders <span className="font-khmer text-muted text-base">ការបញ្ជាទិញថ្មីៗ</span></h2><Link href="/admin/orders" className="text-accent font-semibold">All orders →</Link></div>
      {recentOrders.length === 0 ? <p className="card p-5 mt-3 text-muted">No orders yet. Orders placed in the shop will appear here.</p> : (
        <div className="overflow-x-auto mt-3"><table className="w-full text-left bg-white rounded-xl border border-line overflow-hidden">
          <thead><tr className="text-sm text-muted border-b border-line"><th className="p-3 font-semibold">Order</th><th className="p-3 font-semibold">Customer</th><th className="p-3 font-semibold">Status</th><th className="p-3 font-semibold">Payment</th><th className="p-3 font-semibold text-right">Total</th><th className="p-3 font-semibold">Actions</th></tr></thead>
          <tbody>{recentOrders.map((o) => <tr key={o.id} className="border-b border-line last:border-0 align-top">
            <td className="p-3 font-bold whitespace-nowrap">{o.code}<br /><span className="text-muted text-xs font-normal">{formatDateTime(o.createdAt)}</span></td>
            <td className="p-3">{o.user.name}</td>
            <td className="p-3 text-sm">{ORDER_STATUS_LABELS[o.status] ?? o.status}</td>
            <td className="p-3 text-sm">{o.paymentMethod} · {o.paymentStatus.replaceAll("_", " ")}</td>
            <td className="p-3 text-right font-semibold whitespace-nowrap">{formatCents(o.totalCents)}</td>
            <td className="p-3"><AdminOrderStatus orderId={o.id} status={o.status} /></td>
          </tr>)}</tbody>
        </table></div>)}
    </section>)}

    {can(user.role, "product:view") && lowStock.length > 0 && (<section className="mt-10">
      <div className="flex items-baseline justify-between"><h2 className="text-xl font-bold">Low stock <span className="font-khmer text-muted text-base">ស្តុកទាប</span></h2><Link href="/admin/inventory" className="text-accent font-semibold">Inventory →</Link></div>
      <div className="card mt-3 divide-y divide-line">{lowStock.map((v) => <div key={v.id} className="p-4 flex justify-between gap-4"><span><strong>{v.product.nameEn}</strong> <span className="text-muted text-sm">{v.sku}{v.size ? ` · ${v.size}` : ""}{v.color ? ` · ${v.color}` : ""}</span></span><span className={`font-bold ${v.stock === 0 ? "text-red-600" : "text-amber-600"}`}>{v.stock === 0 ? "Out of stock" : `${v.stock} left`}</span></div>)}</div>
    </section>)}
  </div>);
}
