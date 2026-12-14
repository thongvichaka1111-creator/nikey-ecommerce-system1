import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/rbac";
import { formatCents, formatDate } from "@/components/AdminLabels";
export const dynamic = "force-dynamic";

const PAID_STATUSES = ["PAID", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"] as const;
const RANGES = [7, 30, 90] as const;

export default async function ReportsPage({ searchParams }: { searchParams: { days?: string } }) {
  await requireAdminPage("report:view");
  const days = RANGES.includes(Number(searchParams.days) as any) ? Number(searchParams.days) : 30;
  const since = new Date(); since.setDate(since.getDate() - days); since.setHours(0, 0, 0, 0);
  const [orders, items, byStatus, top] = await Promise.all([
    db.order.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true, totalCents: true, status: true } }),
    db.orderItem.findMany({ where: { order: { createdAt: { gte: since }, status: { in: [...PAID_STATUSES] } } }, include: { variant: { include: { product: { include: { category: true } } } } } }),
    db.order.groupBy({ by: ["status"], _count: { _all: true }, _sum: { totalCents: true }, where: { createdAt: { gte: since } } }),
    db.orderItem.groupBy({ by: ["productName"], _sum: { qty: true, unitPriceCents: true }, _count: { _all: true }, orderBy: { _sum: { qty: "desc" } }, take: 10, where: { order: { createdAt: { gte: since }, status: { in: [...PAID_STATUSES] } } } }),
  ]);
  const paidOrders = orders.filter((o) => (PAID_STATUSES as readonly string[]).includes(o.status));
  const revenue = paidOrders.reduce((a, o) => a + o.totalCents, 0);
  // Sales by day (paid orders only)
  const byDay = new Map<string, { orders: number; revenue: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    byDay.set(d.toISOString().slice(0, 10), { orders: 0, revenue: 0 });
  }
  for (const o of paidOrders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    const row = byDay.get(key); if (row) { row.orders += 1; row.revenue += o.totalCents; }
  }
  const maxDayRevenue = Math.max(1, ...[...byDay.values()].map((r) => r.revenue));
  // Sales by category (paid order items, via variant -> product -> category)
  const byCategory = new Map<string, { qty: number; revenue: number }>();
  for (const i of items) {
    const name = i.variant.product.category.nameEn;
    const row = byCategory.get(name) ?? { qty: 0, revenue: 0 };
    row.qty += i.qty; row.revenue += i.qty * i.unitPriceCents;
    byCategory.set(name, row);
  }
  const categories = [...byCategory.entries()].sort((a, b) => b[1].revenue - a[1].revenue);
  return (<div>
    <h1 className="text-3xl font-black">Reports <span className="font-khmer text-xl text-muted">របាយការណ៍</span></h1>
    <div className="flex flex-wrap gap-2 mt-4">
      {RANGES.map((d) => <a key={d} href={`/admin/reports?days=${d}`} className={`h-11 px-4 rounded-full text-sm font-semibold inline-flex items-center border ${days === d ? "bg-ink text-white border-ink" : "bg-white border-line"}`}>Last {d} days</a>)}
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      {[["Revenue (paid)", formatCents(revenue)], ["Paid orders", String(paidOrders.length)], ["All orders", String(orders.length)], ["Avg. order value", paidOrders.length ? formatCents(Math.round(revenue / paidOrders.length)) : "$0.00"]].map(([l, v]) => <div key={l} className="card p-5"><p className="text-muted text-sm">{l}</p><p className="text-2xl font-black mt-1">{v}</p></div>)}
    </div>

    <h2 className="text-xl font-bold mt-10">Sales by day <span className="font-khmer text-muted text-base">លក់តាមថ្ងៃ</span></h2>
    {paidOrders.length === 0 ? <p className="card p-5 mt-3 text-muted">No paid orders in the last {days} days.</p> : (
      <div className="card p-5 mt-3 space-y-2">{[...byDay.entries()].map(([day, r]) => (
        <div key={day} className="flex items-center gap-3 text-sm">
          <span className="w-28 shrink-0 text-muted">{formatDate(new Date(day))}</span>
          <div className="flex-1 h-6 rounded bg-line overflow-hidden"><div className="h-full bg-accent" style={{ width: `${Math.max(r.revenue > 0 ? 2 : 0, (r.revenue / maxDayRevenue) * 100)}%` }} /></div>
          <span className="w-32 shrink-0 text-right font-semibold">{formatCents(r.revenue)} · {r.orders} order{r.orders === 1 ? "" : "s"}</span>
        </div>))}</div>)}

    <div className="grid md:grid-cols-2 gap-6 mt-10">
      <section>
        <h2 className="text-xl font-bold">Sales by category <span className="font-khmer text-muted text-base">លក់តាមប្រភេទ</span></h2>
        {categories.length === 0 ? <p className="card p-5 mt-3 text-muted">No paid sales in this period.</p> : <div className="card mt-3 divide-y divide-line">{categories.map(([name, r]) => <div key={name} className="p-4 flex justify-between gap-3"><span className="font-semibold">{name} <span className="text-muted font-normal text-sm">· {r.qty} sold</span></span><span className="font-bold">{formatCents(r.revenue)}</span></div>)}</div>}
      </section>
      <section>
        <h2 className="text-xl font-bold">Orders by status</h2>
        {byStatus.length === 0 ? <p className="card p-5 mt-3 text-muted">No orders in this period.</p> : <div className="card mt-3 divide-y divide-line">{byStatus.map((s) => <div key={s.status} className="p-4 flex justify-between gap-3"><span>{s.status.replaceAll("_", " ")}</span><span className="font-semibold">{s._count._all} orders — {formatCents(s._sum.totalCents ?? 0)}</span></div>)}</div>}
      </section>
    </div>

    <h2 className="text-xl font-bold mt-10">Best sellers <span className="font-khmer text-muted text-base">លក់ដាច់បំផុត</span></h2>
    {top.length === 0 ? <p className="card p-5 mt-3 text-muted">No paid sales in this period.</p> : <div className="card mt-3 divide-y divide-line">{top.map((t, i) => <div key={t.productName} className="p-4 flex justify-between gap-3"><span><strong>#{i + 1}</strong> {t.productName}</span><span className="font-semibold">{t._sum.qty ?? 0} sold</span></div>)}</div>}
  </div>);
}
