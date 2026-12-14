"use client";
import { useState } from "react";
export default function RegisterForm({ next }: { next?: string }) {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (!email.trim() && !phone.trim()) { setError("Please provide an email or a phone number."); return; }
    setBusy(true);
    const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name.trim(), email: email.trim() || undefined, phone: phone.trim() || undefined, password }) });
    setBusy(false);
    if (r.ok) {
      // Move anything added while signed out into the new account bag first.
      const { mergeGuestCart } = await import("@/lib/guestCart");
      await mergeGuestCart();
      const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/"; window.location.href = dest;
    }
    else { let m = "Registration failed"; try { m = (await r.json()).error || m; } catch { /* keep default */ } setError(m); }
  }
  return (<form onSubmit={submit} className="card p-6 mt-6 space-y-4">
    <div><label className="text-sm font-semibold" htmlFor="reg-name">Full name</label><input id="reg-name" value={name} onChange={(e) => setName(e.target.value)} className="input mt-1" required minLength={2} autoComplete="name" /></div>
    <div><label className="text-sm font-semibold" htmlFor="reg-email">Email</label><input id="reg-email" value={email} onChange={(e) => setEmail(e.target.value)} className="input mt-1" type="email" autoComplete="email" placeholder="Optional if you give a phone" /></div>
    <div><label className="text-sm font-semibold" htmlFor="reg-phone">Phone</label><input id="reg-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="input mt-1" inputMode="tel" autoComplete="tel" placeholder="Optional if you give an email" /></div>
    <div><label className="text-sm font-semibold" htmlFor="reg-password">Password (min 6 characters)</label><input id="reg-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input mt-1" type="password" required minLength={6} autoComplete="new-password" /></div>
    <p className="text-sm text-muted">At least one of email or phone is required.</p>
    {error && <p role="alert" className="text-red-600 font-semibold">{error}</p>}
    <button className="btn btn-accent w-full" disabled={busy}>{busy ? "Creating account…" : "Register"}</button>
  </form>);
}
