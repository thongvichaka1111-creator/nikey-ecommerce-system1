"use client";
import { useState } from "react";

// Activate / deactivate a user account. Posts to /api/admin/users/[id].
export default function AdminUserActions({ userId, isActive, userName }: { userId: string; isActive: boolean; userName: string }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function toggle() {
    if (!window.confirm(isActive ? `Deactivate ${userName}? They will not be able to sign in.` : `Reactivate ${userName}?`)) return;
    setBusy(true); setMsg("");
    const res = await fetch(`/api/admin/users/${userId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !isActive }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data.error || "Update failed"); setBusy(false); return; }
    window.location.reload();
  }
  return (
    <span className="inline-flex items-center gap-2">
      <button disabled={busy} onClick={toggle} className="h-11 px-4 rounded-full text-sm font-semibold bg-white border border-line disabled:opacity-50">
        {isActive ? "Deactivate · បិទ" : "Reactivate · បើកវិញ"}
      </button>
      {msg && <span className="text-red-600 text-sm">{msg}</span>}
    </span>
  );
}
