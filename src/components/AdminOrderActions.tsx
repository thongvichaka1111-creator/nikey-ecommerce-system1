"use client";
import { useState } from "react";
import { NEXT_ORDER_STATUS, ORDER_STATUS_LABELS } from "./AdminLabels";

// Order lifecycle buttons: posts to /api/admin/orders/[id]/status
export function AdminOrderStatus({ orderId, status }: { orderId: string; status: string }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const next = NEXT_ORDER_STATUS[status] ?? [];
  if (next.length === 0) return <span className="text-muted text-sm">—</span>;
  async function move(to: string) {
    if (!window.confirm(`Move order to ${ORDER_STATUS_LABELS[to] ?? to}?`)) return;
    setBusy(true); setMsg("");
    const res = await fetch(`/api/admin/orders/${orderId}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: to }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data.error || "Update failed"); setBusy(false); return; }
    window.location.reload();
  }
  return (
    <span className="inline-flex flex-wrap gap-2 items-center">
      {next.map((to) => (
        <button key={to} disabled={busy} onClick={() => move(to)} className={`h-11 px-4 rounded-full text-sm font-semibold text-white ${to === "CANCELLED" ? "bg-red-600" : "bg-accent"} disabled:opacity-50`}>
          {to === "CANCELLED" ? "Cancel · លុបចោល" : `→ ${ORDER_STATUS_LABELS[to]?.split(" · ")[0] ?? to}`}
        </button>
      ))}
      {msg && <span className="text-red-600 text-sm">{msg}</span>}
    </span>
  );
}

// Staff payment verification: posts to /api/admin/payments/[id]/verify.
// Staff-verified only — no live payment gateway is ever called.
export function AdminPaymentVerify({ paymentId, orderCode }: { paymentId: string; orderCode: string }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function act(action: "verify" | "reject") {
    const ok = window.confirm(action === "verify" ? `Verify payment for order ${orderCode}? The order will become PAID.` : `Reject payment for order ${orderCode}? The customer will need to pay again.`);
    if (!ok) return;
    setBusy(true); setMsg("");
    const res = await fetch(`/api/admin/payments/${paymentId}/verify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data.error || "Verification failed"); setBusy(false); return; }
    window.location.reload();
  }
  return (
    <span className="inline-flex flex-wrap gap-2 items-center">
      <button disabled={busy} onClick={() => act("verify")} className="h-11 px-4 rounded-full text-sm font-semibold bg-accent text-white disabled:opacity-50">Verify · ផ្ទៀងផ្ទាត់</button>
      <button disabled={busy} onClick={() => act("reject")} className="h-11 px-4 rounded-full text-sm font-semibold bg-white border border-line disabled:opacity-50">Reject · បដិសេធ</button>
      {msg && <span className="text-red-600 text-sm">{msg}</span>}
    </span>
  );
}
