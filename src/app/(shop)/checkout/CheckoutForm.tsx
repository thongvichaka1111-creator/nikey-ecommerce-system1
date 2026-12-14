"use client";
import { useState } from "react";
import Link from "next/link";
import { formatPrice, totals } from "@/lib/money";
import { toast } from "@/components/Toast";
import AddressForm from "../AddressForm";
const METHODS = ["CASH", "ABA", "KHQR", "ACLEDA", "CARD"] as const;
const METHOD_HELP: Record<string, string> = {
  CASH: "Pay when you receive the goods.",
  ABA: "Transfer to our ABA account, then upload a screenshot of the transfer — staff will verify it.",
  KHQR: "Scan our KHQR code at delivery or transfer now, then upload a screenshot — staff will verify it.",
  ACLEDA: "Transfer to our ACLEDA account, then upload a screenshot of the transfer — staff will verify it.",
  CARD: "Pay by card on delivery, or upload your transfer proof — staff will verify it.",
};
export default function CheckoutForm({ lines, addresses }: { lines: any[]; addresses: any[] }) {
  const [step, setStep] = useState(1);
  const [addrList, setAddrList] = useState(addresses);
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? "");
  const [method, setMethod] = useState<(typeof METHODS)[number]>("CASH");
  const [promo, setPromo] = useState(""); const [percent, setPercent] = useState(0); const [promoMsg, setPromoMsg] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [proofMsg, setProofMsg] = useState("");
  const [note, setNote] = useState("");
  const [result, setResult] = useState<any>(null); const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const subtotal = lines.reduce((a, l) => a + l.unitPriceCents * l.qty, 0);
  const t = totals(subtotal, percent);
  async function applyPromo() {
    setPromoMsg("");
    if (!promo.trim()) { setPromoMsg("Enter a promo code first."); return; }
    const r = await fetch("/api/promo/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: promo }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) { setPercent(d.percentOff); setPromoMsg(`Applied — ${d.percentOff}% off`); }
    else { setPercent(0); setPromoMsg(d.error || "Invalid promo code"); }
  }
  async function submit() {
    setError(""); setBusy(true);
    const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ addressId: addressId || undefined, paymentMethod: method, promoCode: promo || undefined, note: note.trim() || undefined }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setBusy(false); setError(data.error || "Checkout failed"); return; }
    if (proof && data.orderId) {
      const fd = new FormData(); fd.append("file", proof);
      const pr = await fetch(`/api/orders/${data.orderId}/payment-proof`, { method: "POST", body: fd });
      if (!pr.ok) setProofMsg("Order placed, but the payment proof did not upload — you can upload it later from Track order.");
    }
    setBusy(false);
    toast("Order placed!");
    window.dispatchEvent(new Event("cart:changed"));
    setResult(data);
  }
  if (result) return (<div className="card p-8 mt-6 text-center"><h2 className="text-2xl font-black">Order placed!</h2><p className="mt-2">Order code: <strong>{result.code}</strong></p><p>Total: {formatPrice(result.totalCents)}</p><p className="text-muted mt-2">{result.status === "PAYMENT_REVIEW" ? "Your payment is waiting for staff verification." : "Pay cash on delivery."}</p>{proofMsg && <p className="text-red-600 mt-2">{proofMsg}</p>}<div className="flex flex-wrap justify-center gap-3 mt-6"><a href={`/track-order?code=${result.code}`} className="btn btn-accent">Track order</a><Link href="/account/orders" className="btn btn-outline">My orders</Link><Link href="/shop" className="btn btn-outline">Continue shopping</Link></div></div>);
  const selectedAddr = addrList.find((a) => a.id === addressId);
  return (<div className="mt-6 space-y-6">
    <ol className="flex gap-2" aria-label="Checkout steps">{["Delivery", "Payment", "Review"].map((label, i) => <li key={label} className={`flex-1 text-center text-sm font-semibold py-2 rounded-full border ${step === i + 1 ? "bg-ink text-white border-ink" : step > i + 1 ? "bg-accent text-white border-accent" : "bg-white border-line text-muted"}`}>{i + 1}. {label}</li>)}</ol>
    {step === 1 && <div>
      <h2 className="font-bold text-lg">Where should we deliver?</h2>
      {addrList.length === 0 ? <p className="text-muted mt-2">No address saved yet — add one below to continue.</p> : addrList.map((a) => <label key={a.id} className={`card p-4 flex gap-3 mb-2 cursor-pointer ${addressId === a.id ? "ring-2 ring-accent" : ""}`}><input type="radio" name="addr" checked={addressId === a.id} onChange={() => setAddressId(a.id)} className="mt-1" /><span><span className="font-semibold block">{a.receiver} · {a.phone}</span><span className="text-muted text-sm">{a.detail}, {a.district ? `${a.district}, ` : ""}{a.province}</span></span></label>)}
      <AddressForm onAdded={(a) => { setAddrList([...addrList, a]); setAddressId(a.id); }} />
      <button className="btn btn-accent mt-4" disabled={addrList.length === 0} onClick={() => setStep(2)}>Continue to payment</button>
      {addrList.length === 0 && <p className="text-sm text-muted mt-2">Add a delivery address above to continue.</p>}
    </div>}
    {step === 2 && <div>
      <h2 className="font-bold text-lg">How will you pay?</h2>
      <p className="text-muted text-sm mt-1">Online payments are verified by our staff — no live payment gateway is used.</p>
      <div className="grid gap-2 mt-4">{METHODS.map((m) => <label key={m} className={`card p-4 flex gap-3 cursor-pointer ${method === m ? "ring-2 ring-accent" : ""}`}><input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} className="mt-1" /><span><span className="font-semibold block">{m === "CASH" ? "Cash on delivery" : m}</span><span className="text-muted text-sm">{METHOD_HELP[m]}</span></span></label>)}</div>
      {method !== "CASH" && <div className="mt-4"><label className="font-semibold text-sm" htmlFor="proof">Payment proof screenshot (optional now — you can upload it later from Track order)</label><input id="proof" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setProof(e.target.files?.[0] ?? null)} className="input mt-2" />{proof && <p className="text-sm text-accent font-semibold mt-1">Selected: {proof.name}</p>}</div>}
      <div className="flex gap-2 mt-4"><input value={promo} onChange={(e) => { setPromo(e.target.value.toUpperCase()); setPromoMsg(""); }} placeholder="Promo code (WELCOME10)" className="input max-w-xs" aria-label="Promo code" /><button onClick={applyPromo} className="btn">Apply</button></div>
      {promoMsg && <p role="status" className={`text-sm mt-2 font-semibold ${percent > 0 ? "text-accent" : "text-red-600"}`}>{promoMsg}</p>}
      <div className="flex gap-3 mt-4"><button className="btn btn-outline" onClick={() => setStep(1)}>Back</button><button className="btn btn-accent" onClick={() => setStep(3)}>Review order</button></div>
    </div>}
    {step === 3 && <div>
      <h2 className="font-bold text-lg">Review your order</h2>
      {selectedAddr && <p className="text-muted mt-2">Deliver to: <span className="text-ink font-semibold">{selectedAddr.receiver} · {selectedAddr.phone} · {selectedAddr.detail}, {selectedAddr.province}</span></p>}
      <p className="text-muted">Payment: <span className="text-ink font-semibold">{method === "CASH" ? "Cash on delivery" : method}</span>{proof ? ` · proof attached (${proof.name})` : ""}</p>
      <div className="mt-4">{lines.map((l) => <p key={l.variantId} className="py-2 border-b border-line">{l.productName} · {[l.size, l.color].filter(Boolean).join(" ")} × {l.qty} — {formatPrice(l.unitPriceCents * l.qty)}</p>)}</div>
      <dl className="mt-4 space-y-1">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
        {percent > 0 && <div className="flex justify-between text-accent"><dt>Discount ({percent}%)</dt><dd>−{formatPrice(t.discountCents)}</dd></div>}
        <div className="flex justify-between"><dt>Delivery</dt><dd>{t.deliveryCents === 0 ? "Free" : formatPrice(t.deliveryCents)}</dd></div>
        <div className="flex justify-between font-bold text-lg border-t border-line pt-2"><dt>Total</dt><dd>{formatPrice(t.totalCents)}</dd></div>
      </dl>
      <label className="block mt-4 text-sm font-semibold" htmlFor="order-note">Note for the shop (optional)</label>
      <textarea id="order-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="e.g. Call before delivery" className="input mt-1" />
      <div className="flex gap-3 mt-4"><button className="btn btn-outline" onClick={() => setStep(2)}>Back</button><button className="btn btn-accent" onClick={submit} disabled={busy}>{busy ? "Placing order…" : `Confirm order — ${formatPrice(t.totalCents)}`}</button></div>
      {error && <p role="alert" className="text-red-600 font-semibold mt-3">{error}</p>}
    </div>}
  </div>);
}
