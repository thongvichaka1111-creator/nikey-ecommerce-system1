"use client";
import { useState } from "react";
import { NEXT_DELIVERY_STATUS, DELIVERY_STATUS_LABELS } from "./AdminLabels";

// Assign a delivery rider + advance delivery status. Posts to /api/admin/delivery/[id].
export default function AdminDeliveryActions({ deliveryId, status, staffId, couriers }: { deliveryId: string; status: string; staffId: string | null; couriers: { id: string; name: string }[] }) {
  const [assignTo, setAssignTo] = useState(staffId ?? "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const next = NEXT_DELIVERY_STATUS[status] ?? [];
  async function patch(body: Record<string, unknown>) {
    setBusy(true); setMsg("");
    const res = await fetch(`/api/admin/delivery/${deliveryId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data.error || "Update failed"); setBusy(false); return; }
    window.location.reload();
  }
  return (
    <span className="inline-flex flex-wrap gap-2 items-center">
      <select value={assignTo} onChange={(e) => setAssignTo(e.target.value)} className="input !h-11 !w-auto" aria-label="Assign delivery staff">
        <option value="">Unassigned · មិនទាន់ចាត់តាំង</option>
        {couriers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <button disabled={busy || assignTo === (staffId ?? "")} onClick={() => patch({ staffId: assignTo || null })} className="h-11 px-4 rounded-full text-sm font-semibold bg-ink text-white disabled:opacity-50">Assign · ចាត់តាំង</button>
      {next.map((to) => (
        <button key={to} disabled={busy} onClick={() => patch({ status: to })} className={`h-11 px-4 rounded-full text-sm font-semibold text-white ${to === "FAILED" ? "bg-red-600" : "bg-accent"} disabled:opacity-50`}>
          {DELIVERY_STATUS_LABELS[to]?.split(" · ")[0] ?? to}
        </button>
      ))}
      {msg && <span className="text-red-600 text-sm">{msg}</span>}
    </span>
  );
}
