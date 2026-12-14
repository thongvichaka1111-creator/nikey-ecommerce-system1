"use client";
import { useState } from "react";

// Stock adjustment for one variant. Posts to /api/admin/stock/[variantId].
// Negative adjustments can never take stock below zero (enforced server-side too).
export default function AdminStockAdjust({ variantId, stock }: { variantId: string; stock: number }) {
  const [change, setChange] = useState("");
  const [reason, setReason] = useState("PURCHASE");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    const n = parseInt(change, 10);
    if (!Number.isFinite(n) || n === 0) { setMsg("Enter a non-zero quantity (e.g. 10 to add, -3 to remove)."); return; }
    if (stock + n < 0) { setMsg(`Cannot remove ${-n} — only ${stock} in stock.`); return; }
    setBusy(true); setMsg("");
    const res = await fetch(`/api/admin/stock/${variantId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ change: n, reason, note: note || undefined }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data.error || "Stock update failed"); setBusy(false); return; }
    window.location.reload();
  }
  return (
    <span className="inline-flex flex-wrap gap-2 items-center">
      <input type="number" value={change} onChange={(e) => setChange(e.target.value)} placeholder="+10 / -3" className="input !h-11 !w-28" aria-label="Stock change" />
      <select value={reason} onChange={(e) => setReason(e.target.value)} className="input !h-11 !w-auto" aria-label="Stock reason">
        <option value="PURCHASE">Purchase · ទិញចូល</option>
        <option value="ADJUSTMENT">Adjustment · កែតម្រូវ</option>
        <option value="TRANSFER">Transfer · ផ្ទេរ</option>
      </select>
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" className="input !h-11 !w-40" aria-label="Stock note" />
      <button disabled={busy} onClick={submit} className="h-11 px-4 rounded-full text-sm font-semibold bg-accent text-white disabled:opacity-50">Update stock · កែស្តុក</button>
      {msg && <span className="text-red-600 text-sm">{msg}</span>}
    </span>
  );
}
