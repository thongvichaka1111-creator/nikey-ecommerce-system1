"use client";
import { useState } from "react";

// Record a business expense. Posts to /api/admin/expenses.
export default function AdminExpenseForm() {
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    if (!label.trim()) { setMsg("Expense label is required."); return; }
    const amountCents = Math.round(parseFloat(amount || "0") * 100);
    if (!Number.isFinite(amountCents) || amountCents <= 0) { setMsg("Enter an amount greater than $0."); return; }
    setBusy(true); setMsg("");
    const res = await fetch("/api/admin/expenses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ label: label.trim(), amountCents, category: category || undefined }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data.error || "Could not save expense"); setBusy(false); return; }
    window.location.reload();
  }
  return (
    <div className="card p-5 mt-4">
      <h3 className="font-bold">Add expense · បន្ថែមចំណាយ</h3>
      <div className="grid sm:grid-cols-3 gap-3 mt-4">
        <label className="text-sm font-semibold">Label*<input value={label} onChange={(e) => setLabel(e.target.value)} className="input mt-1" placeholder="e.g. Delivery fuel" /></label>
        <label className="text-sm font-semibold">Amount ($) *<input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="input mt-1" placeholder="15.00" /></label>
        <label className="text-sm font-semibold">Category<input value={category} onChange={(e) => setCategory(e.target.value)} className="input mt-1" placeholder="Logistics" /></label>
      </div>
      <button disabled={busy} onClick={submit} className="btn btn-accent mt-4 disabled:opacity-50">Add expense · បន្ថែម</button>
      {msg && <p role="status" className="text-red-600 text-sm mt-2">{msg}</p>}
    </div>
  );
}
