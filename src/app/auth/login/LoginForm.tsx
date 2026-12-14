"use client";
import { useState } from "react";
export default function LoginForm({ next }: { next?: string }) {
  const [login, setLogin] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    const body = login.includes("@") ? { email: login.trim(), password } : { phone: login.trim(), password };
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false);
    if (r.ok) {
      // Move anything added while signed out into the account bag first.
      const { mergeGuestCart } = await import("@/lib/guestCart");
      await mergeGuestCart();
      const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/"; window.location.href = dest;
    }
    else { let m = "Login failed"; try { m = (await r.json()).error || m; } catch { /* keep default */ } setError(m); }
  }
  return (<form onSubmit={submit} className="card p-6 mt-6 space-y-4">
    <div><label className="text-sm font-semibold" htmlFor="login-id">Email or phone</label><input id="login-id" value={login} onChange={(e) => setLogin(e.target.value)} className="input mt-1" type="text" required autoComplete="username" placeholder="you@example.com or 096 000 0000" /></div>
    <div><label className="text-sm font-semibold" htmlFor="login-password">Password</label><input id="login-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input mt-1" type="password" required autoComplete="current-password" /></div>
    {error && <p role="alert" className="text-red-600 font-semibold">{error}</p>}
    <button className="btn btn-accent w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
  </form>);
}
