"use client";
import { useState } from "react";

const ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER", "SALES", "CASHIER", "INVENTORY", "WAREHOUSE", "DELIVERY", "SUPPORT", "FINANCE", "CONTENT", "CUSTOMER"] as const;

// Role change control — SUPER_ADMIN only (enforced server-side in the API too).
// The current user can never change their own role (prevents self lock-out).
export default function AdminRoleSelect({ userId, role, disabled, disabledReason }: { userId: string; role: string; disabled?: boolean; disabledReason?: string }) {
  const [value, setValue] = useState(role);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function save() {
    if (value === role) return;
    if (!window.confirm(`Change this user's role to ${value}?`)) { setValue(role); return; }
    setBusy(true); setMsg("");
    const res = await fetch(`/api/admin/users/${userId}/role`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: value }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data.error || "Role change failed"); setBusy(false); setValue(role); return; }
    window.location.reload();
  }
  return (
    <span className="inline-flex items-center gap-2">
      <select value={value} disabled={disabled || busy} onChange={(e) => setValue(e.target.value)} className="input !h-11 !w-auto" aria-label="User role">
        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
      <button disabled={disabled || busy || value === role} onClick={save} className="h-11 px-4 rounded-full text-sm font-semibold bg-accent text-white disabled:opacity-50">Save · រក្សាទុក</button>
      {disabledReason && <span className="text-muted text-sm">{disabledReason}</span>}
      {msg && <span className="text-red-600 text-sm">{msg}</span>}
    </span>
  );
}
