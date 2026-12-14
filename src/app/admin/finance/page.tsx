import { db } from "@/lib/db";
import { can, requireAdminPage } from "@/lib/rbac";
import { formatCents, formatDate } from "@/components/AdminLabels";
import AdminStatCard from "@/components/AdminStatCard";
import AdminExpenseForm from "@/components/AdminExpenseForm";
export const dynamic = "force-dynamic";

const PAID_STATUSES = ["PAID", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"] as const;

export default async function FinancePage() {
  const user = await requireAdminPage("finance:view");
  const [paidOrders, items, refunds, expenses] = await Promise.all([
    db.order.findMany({ where: { status: { in: [...PAID_STATUSES] } }, select: { totalCents: true, subtotalCents: true, deliveryCents: true, paymentMethod: true, createdAt: true } }),
    db.orderItem.findMany({ where: { order: { status: { in: [...PAID_STATUSES] } } }, include: { variant: { select: { costCents: true } } } }),
    db.refund.aggregate({ _sum: { amountCents: true } }),
    db.expense.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  const revenue = paidOrders.reduce((a, o) => a + o.totalCents, 0);
  const productRevenue = paidOrders.reduce((a, o) => a + o.subtotalCents, 0);
  const deliveryRevenue = paidOrders.reduce((a, o) => a + o.deliveryCents, 0);
  const cogs = items.reduce((a, i) => a + i.variant.costCents * i.qty, 0);
  const grossProfit = productRevenue - cogs;
  const refundTotal = refunds._sum.amountCents ?? 0;
  const expenseTotal = expenses.reduce((a, e) => a + e.amountCents, 0);
  const net = revenue - refundTotal - expenseTotal;
  const byMethod = paidOrders.reduce<Record<string, number>>((acc, o) => { acc[o.paymentMethod] = (acc[o.paymentMethod] ?? 0) + o.totalCents; return acc; }, {});
  // Revenue by month, last 6 months (paid orders only)
  const months: { key: string; label: string; total: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setMonth(d.getMonth() - i, 1); d.setHours(0, 0, 0, 0);
    const next = new Date(d); next.setMonth(next.getMonth() + 1);
    const total = paidOrders.filter((o) => o.createdAt >= d && o.createdAt < next).reduce((a, o) => a + o.totalCents, 0);
    months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString("en-GB", { month: "short", year: "numeric" }), total });
  }
  const canManage = can(user.role, "finance:manage");
  return (<div>
    <h1 className="text-3xl font-black">Finance <span className="font-khmer text-xl text-muted">ហិរញ្ញវត្ថុ</span></h1>
    <p className="text-muted mt-1">From {paidOrders.length} paid orders. Payments are staff-verified only (COD / ABA / KHQR / ACLEDA / Card) — no live payment gateway.</p>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      <AdminStatCard label="Revenue (paid orders)" labelKm="ចំណូល" value={formatCents(revenue)} sub={`Products ${formatCents(productRevenue)} · Delivery ${formatCents(deliveryRevenue)}`} />
      <AdminStatCard label="COGS" labelKm="ថ្លៃដើមទំនិញ" value={formatCents(cogs)} sub={`${items.reduce((a, i) => a + i.qty, 0)} units sold`} />
      <AdminStatCard label="Gross profit" labelKm="ប្រាក់ចំណេញដុល" value={formatCents(grossProfit)} sub={productRevenue > 0 ? `Margin ${((grossProfit / productRevenue) * 100).toFixed(1)}%` : "No product sales yet"} />
      <AdminStatCard label="Net (rev − refunds − expenses)" labelKm="សុទ្ធ" value={formatCents(net)} sub={`Refunds ${formatCents(refundTotal)} · Expenses ${formatCents(expenseTotal)}`} />
    </div>

    <div className="grid md:grid-cols-2 gap-6 mt-10">
      <section>
        <h2 className="text-xl font-bold">Revenue by payment method</h2>
        {Object.keys(byMethod).length === 0 ? <p className="card p-5 mt-3 text-muted">No paid orders yet.</p> : <div className="card mt-3 divide-y divide-line">{Object.entries(byMethod).sort((a, b) => b[1] - a[1]).map(([m, v]) => <div key={m} className="p-4 flex justify-between"><span className="font-semibold">{m}</span><span className="font-bold">{formatCents(v)}</span></div>)}</div>}
      </section>
      <section>
        <h2 className="text-xl font-bold">Revenue by month (last 6)</h2>
        <div className="card mt-3 divide-y divide-line">{months.map((m) => <div key={m.key} className="p-4 flex justify-between"><span>{m.label}</span><span className="font-bold">{formatCents(m.total)}</span></div>)}</div>
      </section>
    </div>

    <section className="mt-10">
      <h2 className="text-xl font-bold">Expenses <span className="font-khmer text-muted text-base">ចំណាយ</span> — total {formatCents(expenseTotal)}</h2>
      {expenses.length === 0 ? <p className="card p-5 mt-3 text-muted">No expenses recorded yet.</p> : <div className="card mt-3 divide-y divide-line">{expenses.map((e) => <div key={e.id} className="p-4 flex justify-between gap-4"><span><strong>{e.label}</strong>{e.category ? <span className="text-muted text-sm"> · {e.category}</span> : null}<br /><span className="text-muted text-sm">{formatDate(e.createdAt)}</span></span><span className="font-bold whitespace-nowrap">−{formatCents(e.amountCents)}</span></div>)}</div>}
      {canManage ? <AdminExpenseForm /> : <p className="text-muted text-sm mt-3">Your role ({user.role}) can view finance but not add expenses.</p>}
    </section>
  </div>);
}
