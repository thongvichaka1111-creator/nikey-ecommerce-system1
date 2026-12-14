"use client";
import { useState } from "react";

// Deactivate / reactivate a product (soft delete). Posts to /api/admin/products/[id].
export default function AdminProductActions({ productId, isActive }: { productId: string; isActive: boolean }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function toggle() {
    if (!window.confirm(isActive ? "Deactivate this product? It will disappear from the shop." : "Reactivate this product?")) return;
    setBusy(true); setMsg("");
    const res = await fetch(`/api/admin/products/${productId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !isActive }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data.error || "Update failed"); setBusy(false); return; }
    window.location.reload();
  }
  return (
    <span className="inline-flex items-center gap-2">
      <button disabled={busy} onClick={toggle} className={`h-11 px-4 rounded-full text-sm font-semibold disabled:opacity-50 ${isActive ? "bg-white border border-line" : "bg-accent text-white"}`}>
        {isActive ? "Deactivate · បិទ" : "Reactivate · បើកវិញ"}
      </button>
      {msg && <span className="text-red-600 text-sm">{msg}</span>}
    </span>
  );
}
