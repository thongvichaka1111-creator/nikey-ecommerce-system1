import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/rbac";
import { formatCents, formatDateTime, RETURN_STATUS_LABELS } from "@/components/AdminLabels";
import AdminReturnActions from "@/components/AdminReturnActions";
export const dynamic = "force-dynamic";

export default async function AdminReturns({ searchParams }: { searchParams: { status?: string } }) {
  await requireAdminPage("return:manage");
  const statusFilter = ["REQUESTED", "APPROVED", "REJECTED", "RECEIVED", "REFUNDED"].includes(searchParams.status ?? "") ? searchParams.status! : "";
  const returns = await db.returnRequest.findMany({
    where: statusFilter ? { status: statusFilter as any } : {},
    orderBy: { createdAt: "desc" },
    include: { order: { include: { user: true, items: true } }, items: true },
    take: 100,
  });
  const openCount = await db.returnRequest.count({ where: { status: "REQUESTED" } });
  return (<div>
    <h1 className="text-3xl font-black">Returns &amp; refunds <span className="font-khmer text-xl text-muted">ត្រឡប់ទំនិញ</span> ({returns.length})</h1>
    <p className="text-muted mt-1">{openCount > 0 ? `${openCount} request${openCount === 1 ? "" : "s"} waiting for a decision.` : "No requests waiting for a decision."} Flow: approve → receive items (stock is restored) → refund.</p>
    <div className="flex flex-wrap gap-2 mt-4">
      {["", "REQUESTED", "APPROVED", "RECEIVED", "REFUNDED", "REJECTED"].map((s) => <a key={s || "all"} href={s ? `/admin/returns?status=${s}` : "/admin/returns"} className={`h-11 px-4 rounded-full text-sm font-semibold inline-flex items-center border ${statusFilter === s ? "bg-ink text-white border-ink" : "bg-white border-line"}`}>{s === "" ? "All" : s}</a>)}
    </div>
    {returns.length === 0 ? (
      <div className="card p-8 mt-6 text-center"><p className="font-bold text-lg">No return requests</p><p className="text-muted mt-1">When a customer requests a return for a delivered order, it will appear here.</p></div>
    ) : returns.map((r) => (
      <div key={r.id} className="card p-5 mt-4">
        <div className="flex flex-wrap justify-between gap-3">
          <div>
            <p className="font-bold text-lg">{r.order.code} · {r.order.user.name}</p>
            <p className="text-muted text-sm">{formatDateTime(r.createdAt)} · Order total {formatCents(r.order.totalCents)}</p>
            <p className="text-sm mt-1"><span className="font-semibold">{RETURN_STATUS_LABELS[r.status] ?? r.status}</span>{r.refundCents !== null && r.refundCents !== undefined ? ` · Refunded ${formatCents(r.refundCents)}` : ""}</p>
            <p className="mt-2">Reason: {r.reason}</p>
            <ul className="mt-1 text-sm text-muted">{r.items.map((it) => { const oi = r.order.items.find((o) => o.id === it.orderItemId); return <li key={it.id}>{oi?.productName ?? "Item"} × {it.qty}</li>; })}</ul>
          </div>
        </div>
        <div className="mt-4"><AdminReturnActions returnId={r.id} status={r.status} maxRefundCents={r.order.totalCents} /></div>
      </div>))}
  </div>);
}
