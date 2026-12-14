"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/Toast";
// Return request form for a delivered order. Posts to POST /api/returns.
export default function ReturnForm({ orderId, onDone }: { orderId: string; onDone?: () => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    if (reason.trim().length < 3) { setError("Please tell us why you want to return this order."); return; }
    setBusy(true); setError("");
    const res = await fetch("/api/returns", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId, reason: reason.trim() }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError(data.error || "Could not submit the return request."); return; }
    toast("Return requested — our staff will review it");
    setOpen(false);
    onDone?.();
    router.refresh();
  }
  if (!open) return <button onClick={() => setOpen(true)} className="btn btn-outline btn-sm">Request return</button>;
  return (<div className="mt-3 card p-4 bg-paper">
    <label className="text-sm font-semibold" htmlFor={`return-${orderId}`}>Why are you returning this order?</label>
    <textarea id={`return-${orderId}`} value={reason} onChange={(e) => setReason(e.target.value)} className="input mt-1" placeholder="e.g. Wrong size, damaged item…" />
    {error && <p role="alert" className="text-red-600 text-sm font-semibold mt-2">{error}</p>}
    <div className="flex gap-2 mt-3"><button onClick={submit} disabled={busy} className="btn btn-accent btn-sm">{busy ? "Submitting…" : "Submit return request"}</button><button onClick={() => setOpen(false)} className="btn btn-outline btn-sm">Cancel</button></div>
  </div>);
}
