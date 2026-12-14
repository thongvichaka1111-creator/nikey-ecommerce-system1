"use client";
import { useState } from "react";

// Return handling: approve / reject / receive (restores stock) / refund.
// Posts to /api/admin/returns/[id].
export default function AdminReturnActions({ returnId, status, maxRefundCents }: { returnId: string; status: string; maxRefundCents: number }) {
  const [refund, setRefund] = useState((maxRefundCents / 100).toFixed(2));
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function act(action: "approve" | "reject" | "receive" | "refund") {
    const labels: Record<string, string> = { approve: "Approve this return?", reject: "Reject this return?", receive: "Mark the returned items as received? Stock will be restored.", refund: `Refund $${refund} to the customer?` };
    if (!window.confirm(labels[action])) return;
    setBusy(true); setMsg("");
    const body: Record<string, unknown> = { action };
    if (action === "refund") body.refundCents = Math.round(parseFloat(refund || "0") * 100);
    const res = await fetch(`/api/admin/returns/${returnId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data.error || "Update failed"); setBusy(false); return; }
    window.location.reload();
  }
  return (
    <span className="inline-flex flex-wrap gap-2 items-center">
      {status === "REQUESTED" && <>
        <button disabled={busy} onClick={() => act("approve")} className="h-11 px-4 rounded-full text-sm font-semibold bg-accent text-white disabled:opacity-50">Approve · អនុម័ត</button>
        <button disabled={busy} onClick={() => act("reject")} className="h-11 px-4 rounded-full text-sm font-semibold bg-white border border-line disabled:opacity-50">Reject · បដិសេធ</button>
      </>}
      {status === "APPROVED" && <button disabled={busy} onClick={() => act("receive")} className="h-11 px-4 rounded-full text-sm font-semibold bg-accent text-white disabled:opacity-50">Mark received · ទទួលទំនិញ</button>}
      {status === "RECEIVED" && <>
        <label className="text-sm font-medium">Refund $ <input type="number" min="0" step="0.01" value={refund} onChange={(e) => setRefund(e.target.value)} className="input !h-11 !w-28 inline-flex" /></label>
        <button disabled={busy} onClick={() => act("refund")} className="h-11 px-4 rounded-full text-sm font-semibold bg-accent text-white disabled:opacity-50">Refund · សងប្រាក់</button>
      </>}
      {msg && <span className="text-red-600 text-sm">{msg}</span>}
    </span>
  );
}
