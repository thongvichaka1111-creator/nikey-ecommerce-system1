"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "@/components/Toast";
import ReturnForm from "./ReturnForm";
const STATUS_LABEL: Record<string, string> = { PENDING_PAYMENT: "Pending", PAYMENT_REVIEW: "Payment review", PAID: "Confirmed", PROCESSING: "Processing", SHIPPED: "Shipped", OUT_FOR_DELIVERY: "Out for delivery", DELIVERED: "Delivered", CANCELLED: "Cancelled", RETURNED: "Returned" };
export default function OrdersClient({ orders }: { orders: any[] }) {
  const router = useRouter();
  const [cancelling, setCancelling] = useState("");
  async function cancel(code: string) {
    if (!window.confirm(`Cancel order ${code}? Your items will be restocked.`)) return;
    setCancelling(code);
    const res = await fetch(`/api/orders/${code}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "cancel" }) });
    const data = await res.json().catch(() => ({}));
    setCancelling("");
    if (!res.ok) { toast(data.error || "Could not cancel this order"); return; }
    toast(`Order ${code} cancelled`);
    router.refresh();
  }
  if (orders.length === 0) return (<div className="card p-8 mt-8 text-center"><p className="font-bold text-lg">No orders yet</p><p className="text-muted mt-1">Your orders will show up here after checkout.</p><Link href="/shop" className="btn btn-accent mt-4">Start shopping</Link></div>);
  return (<div>{orders.map((o) => <div key={o.id} className="card p-5 mt-4">
    <div className="flex flex-wrap gap-2 justify-between items-start">
      <div><Link href={`/track-order?code=${o.code}`} className="font-bold text-accent">{o.code}</Link><p className="text-muted text-sm">{new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · {o.paymentMethod === "CASH" ? "Cash on delivery" : o.paymentMethod} · {o.paymentStatus === "UNPAID" ? "Unpaid" : o.paymentStatus === "PENDING_VERIFICATION" ? "Payment pending verification" : o.paymentStatus === "VERIFIED" ? "Payment verified" : o.paymentStatus}</p></div>
      <span className={`chip ${o.status === "DELIVERED" ? "chip-accent" : ""}`}>{STATUS_LABEL[o.status] ?? o.status}</span>
    </div>
    <div className="mt-3">{o.items.map((it: any) => <p key={it.id} className="py-1 border-b border-line text-[15px]">{it.productName} · {[it.size, it.color].filter(Boolean).join(" ")} × {it.qty} — ${(it.unitPriceCents * it.qty / 100).toFixed(2)}{o.status === "DELIVERED" && it.variant?.product?.slug ? <> · <Link href={`/product/${it.variant.product.slug}`} className="text-accent font-semibold">Write a review</Link></> : null}</p>)}</div>
    <p className="font-bold mt-3">Total: ${(o.totalCents / 100).toFixed(2)}</p>
    {o.returnRequest && <p className="text-sm mt-2">Return: {o.returnRequest.status} — {o.returnRequest.reason}</p>}
    <div className="flex flex-wrap gap-2 mt-4">
      <Link href={`/track-order?code=${o.code}`} className="btn btn-outline btn-sm">Track order</Link>
      {["PENDING_PAYMENT", "PAYMENT_REVIEW"].includes(o.status) && <button onClick={() => cancel(o.code)} disabled={cancelling === o.code} className="btn btn-outline btn-sm text-red-600">{cancelling === o.code ? "Cancelling…" : "Cancel order"}</button>}
      {o.status === "DELIVERED" && !o.returnRequest && <ReturnForm orderId={o.id} />}
    </div>
  </div>)}</div>);
}
