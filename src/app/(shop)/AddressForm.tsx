"use client";
import { useState } from "react";
import { toast } from "@/components/Toast";
// Shared "add a delivery address" form — used by checkout (step 1) and by
// Account → Profile. Posts to POST /api/account/addresses.
export default function AddressForm({ onAdded }: { onAdded?: (addr: any) => void }) {
  const [open, setOpen] = useState(false);
  const [receiver, setReceiver] = useState("");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [detail, setDetail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    const res = await fetch("/api/account/addresses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ receiver: receiver.trim(), phone: phone.trim(), province: province.trim(), district: district.trim() || undefined, detail: detail.trim() }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError(data.error || "Could not save address"); return; }
    toast("Address saved");
    setReceiver(""); setPhone(""); setProvince(""); setDistrict(""); setDetail(""); setOpen(false);
    onAdded?.(data);
  }
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="btn btn-outline mt-2">+ Add a new address</button>;
  return (<form onSubmit={submit} className="card p-5 mt-3 space-y-3">
    <h3 className="font-bold">New delivery address</h3>
    <div className="grid sm:grid-cols-2 gap-3">
      <div><label className="text-sm font-semibold" htmlFor="addr-receiver">Receiver name</label><input id="addr-receiver" value={receiver} onChange={(e) => setReceiver(e.target.value)} className="input mt-1" required minLength={2} /></div>
      <div><label className="text-sm font-semibold" htmlFor="addr-phone">Phone</label><input id="addr-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="input mt-1" required minLength={8} inputMode="tel" /></div>
      <div><label className="text-sm font-semibold" htmlFor="addr-province">Province / City</label><input id="addr-province" value={province} onChange={(e) => setProvince(e.target.value)} className="input mt-1" required minLength={2} placeholder="Phnom Penh" /></div>
      <div><label className="text-sm font-semibold" htmlFor="addr-district">District (optional)</label><input id="addr-district" value={district} onChange={(e) => setDistrict(e.target.value)} className="input mt-1" /></div>
    </div>
    <div><label className="text-sm font-semibold" htmlFor="addr-detail">Street / house / detail</label><input id="addr-detail" value={detail} onChange={(e) => setDetail(e.target.value)} className="input mt-1" required minLength={2} placeholder="House 12, Street 51" /></div>
    {error && <p role="alert" className="text-red-600 font-semibold">{error}</p>}
    <div className="flex gap-2"><button type="submit" disabled={busy} className="btn btn-accent">{busy ? "Saving…" : "Save address"}</button><button type="button" onClick={() => setOpen(false)} className="btn btn-outline">Cancel</button></div>
  </form>);
}
