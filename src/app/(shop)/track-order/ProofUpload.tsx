"use client";
import { useState } from "react";
import { toast } from "@/components/Toast";
// Guests track by code + phone, so the proof upload must send the phone too
// (the API verifies it when there is no session).
export default function ProofUpload({ code, phone }: { code: string; phone: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Only JPEG, PNG or WebP"); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Image must be 5 MB or smaller"); return; }
    setBusy(true); setError("");
    const fd = new FormData(); fd.append("file", file); fd.append("phone", phone);
    const res = await fetch(`/api/orders/${code}/payment-proof`, { method: "POST", body: fd });
    setBusy(false);
    if (!res.ok) { let m = "Upload failed"; try { m = (await res.json()).error || m; } catch { /* keep default */ } setError(m); return; }
    setDone(true);
    toast("Payment proof uploaded");
    window.location.reload();
  }
  if (done) return <p className="text-sm text-accent font-semibold mt-2">Proof uploaded — waiting for staff verification.</p>;
  return (<div><label className="btn cursor-pointer">{busy ? "Uploading…" : "Upload proof"}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onChange} /></label>{error && <p className="text-red-600 text-sm mt-2">{error}</p>}</div>);
}
