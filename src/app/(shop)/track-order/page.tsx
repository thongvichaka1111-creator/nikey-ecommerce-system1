import { db } from "@/lib/db";
import TrackForm from "./TrackForm";
import ProofUpload from "./ProofUpload";
import { formatPrice } from "@/lib/money";
export const dynamic = "force-dynamic";
// Customer-facing labels for the schema statuses. The lifecycle shown is:
// Pending → Payment review → Confirmed → Processing → Shipped →
// Out for delivery → Delivered (plus Cancelled / Returned as terminal states).
const STEPS = [
  { key: "PENDING_PAYMENT", label: "Pending" },
  { key: "PAYMENT_REVIEW", label: "Payment review" },
  { key: "PAID", label: "Confirmed" },
  { key: "PROCESSING", label: "Processing" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { key: "DELIVERED", label: "Delivered" },
] as const;
const TERMINAL: Record<string, string> = { CANCELLED: "Cancelled", RETURNED: "Returned" };
export default async function TrackPage({ searchParams }: { searchParams: { code?: string; phone?: string } }) {
  const code = (searchParams.code ?? "").trim().toUpperCase();
  const phone = (searchParams.phone ?? "").trim();
  let order: any = null;
  let phoneMismatch = false;
  if (code) {
    const found = await db.order.findUnique({ where: { code }, include: { items: true, delivery: true, user: { select: { phone: true } }, address: true, history: { orderBy: { createdAt: "asc" } }, payment: true } });
    if (found) {
      // Guest tracking is protected by the phone number on the order.
      const phones = [found.user?.phone, found.address?.phone].filter(Boolean).map((p) => String(p).replace(/[\s-]/g, ""));
      const given = phone.replace(/[\s-]/g, "");
      if (!phone || !phones.includes(given)) phoneMismatch = true;
      else order = found;
    }
  }
  const currentIdx = order ? STEPS.findIndex((s) => s.key === order.status) : -1;
  const terminalLabel = order ? TERMINAL[order.status] : null;
  const reachedAt = (key: string) => order?.history?.find((h: any) => h.status === key)?.createdAt;
  return (<div className="py-10"><h1 className="text-3xl font-black">Track order</h1><p className="text-muted mt-2">Enter your order code and the phone number used for the order.</p><TrackForm initialCode={code} initialPhone={phone} />
    {code && !order && !phoneMismatch ? <p className="mt-6 text-red-600 font-semibold">No order found for code {code}.</p> : null}
    {code && phoneMismatch ? <p className="mt-6 text-red-600 font-semibold">That phone number does not match order {code}. Check the number you used when ordering.</p> : null}
    {order && <div className="card p-6 mt-6">
      <p className="font-bold text-lg">{order.code} · Total {formatPrice(order.totalCents)}</p>
      <p className="text-muted mt-1">Payment: {order.paymentMethod === "CASH" ? "Cash on delivery" : order.paymentMethod} — {order.paymentStatus === "UNPAID" ? "Unpaid" : order.paymentStatus === "PENDING_VERIFICATION" ? "Waiting for staff verification" : order.paymentStatus === "VERIFIED" ? "Verified" : order.paymentStatus}</p>
      {order.note && <p className="text-muted mt-1">Note: {order.note}</p>}
      {terminalLabel ? <p className="mt-4 font-bold text-red-600">This order was {terminalLabel.toLowerCase()}.</p> : <ol className="mt-6 space-y-3">{STEPS.map((s, i) => { const done = i <= currentIdx; const at = reachedAt(s.key); return (<li key={s.key} className="flex gap-3 items-start"><span className={`h-8 w-8 shrink-0 rounded-full grid place-items-center font-bold ${done ? "bg-accent text-white" : "bg-line/60 text-muted"}`}>{done ? "✓" : i + 1}</span><span><span className={done ? "font-bold" : "text-muted"}>{s.label}</span>{at && <span className="block text-sm text-muted">{new Date(at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>}</span></li>); })}</ol>}
      <p className="mt-4 text-sm text-muted">Delivery: {order.delivery?.status ? order.delivery.status.replace(/_/g, " ") : "Not assigned yet"}</p>
      <h2 className="font-bold mt-6">Items</h2>
      {order.items.map((it: any) => <p key={it.id} className="py-2 border-b border-line">{it.productName} · {[it.size, it.color].filter(Boolean).join(" ")} × {it.qty} — {formatPrice(it.unitPriceCents * it.qty)}</p>)}
      {order.paymentMethod !== "CASH" && order.paymentStatus !== "VERIFIED" && order.status !== "CANCELLED" && <div className="mt-6"><h2 className="font-bold">Upload payment proof</h2><p className="text-muted text-sm mt-1">Upload a screenshot of your transfer — our staff will verify it.</p><div className="mt-3"><ProofUpload code={order.code} phone={phone} /></div>{order.payment?.proofUrl && <p className="text-sm text-accent font-semibold mt-2">Proof uploaded — waiting for staff verification.</p>}</div>}
    </div>}
  </div>);
}
