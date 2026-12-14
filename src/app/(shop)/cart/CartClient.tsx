"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { formatPrice, totals } from "@/lib/money";
import { toast } from "@/components/Toast";
import { t, type Locale } from "@/lib/i18n";
import { readGuestCart, setGuestQty, removeGuestLine } from "@/lib/guestCart";
export default function CartClient({ initial, subtotal, guest = false, locale = "EN" }: { initial: any[]; subtotal: number; guest?: boolean; locale?: string }) {
  const s = t((locale === "KM" ? "KM" : "EN") as Locale);
  const [items, setItems] = useState(initial);
  // Guests: load the localStorage bag (resolved to display lines) on mount.
  useEffect(() => {
    if (!guest) return;
    const lines = readGuestCart();
    if (lines.length === 0) { setItems([]); return; }
    fetch(`/api/cart/guest?ids=${lines.map((l) => encodeURIComponent(l.variantId)).join(",")}`).then((r) => r.json()).then((variants: any[]) => {
      const byId = new Map(variants.map((v: any) => [v.variantId, v]));
      setItems(lines.map((l) => { const v = byId.get(l.variantId); return v ? { id: v.id, variantId: v.variantId, qty: l.qty, productName: locale === "KM" ? (v.productNameKm ?? v.productName) : v.productName, size: v.size, color: v.color, unitPriceCents: v.unitPriceCents, stock: v.stock, imageUrl: v.imageUrl, guest: true } : null; }).filter(Boolean));
    }).catch(() => setItems([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guest]);
  const [promo, setPromo] = useState(""); const [discount, setDiscount] = useState(0); const [promoMsg, setPromoMsg] = useState("");
  const [busyId, setBusyId] = useState("");
  async function update(id: string, qty: number) {
    if (qty < 0) return;
    setBusyId(id);
    const prev = items;
    setItems(items.map((i) => (i.id === id ? { ...i, qty } : i)).filter((i) => i.qty > 0));
    if (guest) {
      const item = items.find((i) => i.id === id);
      if (item) setGuestQty(item.variantId, qty, item.stock);
      setBusyId("");
      window.dispatchEvent(new Event("cart:changed"));
      return;
    }
    const res = await fetch(`/api/cart/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ qty }) });
    setBusyId("");
    if (!res.ok) { setItems(prev); let m = s.couldNotUpdateQty; try { m = (await res.json()).error || m; } catch { /* keep default */ } toast(m); }
  }
  async function remove(id: string, name: string) {
    const prev = items;
    setItems(items.filter((i) => i.id !== id));
    if (guest) {
      const item = items.find((i) => i.id === id);
      if (item) removeGuestLine(item.variantId);
      toast(`${s.removedFromBag}: ${name}`);
      window.dispatchEvent(new Event("cart:changed"));
      return;
    }
    const res = await fetch(`/api/cart/${id}`, { method: "DELETE" });
    if (!res.ok) { setItems(prev); toast("Could not remove that item"); return; }
    toast(`Removed ${name}`);
    window.dispatchEvent(new Event("cart:changed"));
  }
  async function applyPromo() {
    setPromoMsg("");
    if (!promo.trim()) { setPromoMsg("Enter a promo code first."); return; }
    const r = await fetch("/api/promo/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: promo }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) { setDiscount(d.percentOff); setPromoMsg(`Applied — ${d.percentOff}% off`); toast(`Promo ${d.code} applied: ${d.percentOff}% off`); }
    else { setDiscount(0); setPromoMsg(d.error || "Invalid promo code"); }
  }
  const total = items.reduce((a, i) => a + i.unitPriceCents * i.qty, 0);
  const invoice = totals(total, discount);
  if (items.length === 0) return (<div className="card p-8 mt-8 text-center"><p className="font-bold text-lg">{s.yourBagEmpty}</p><p className="text-muted mt-1">{s.yourBagEmptyHint}</p><Link href="/shop" className="btn btn-accent mt-4">{s.continueShopping}</Link></div>);
  return (<div className="mt-6 grid lg:grid-cols-[1fr_320px] gap-6 items-start">
    <div className="space-y-3">
      {items.map((i) => <div key={i.id} className="card p-4 flex gap-4 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={i.imageUrl || "/images/placeholder.svg"} alt={i.productName} onError={(e) => { const t = e.currentTarget; t.onerror = null; t.src = "/images/placeholder.svg"; }} className="h-20 w-20 rounded-lg object-cover shrink-0 bg-line/40" />
        <div className="flex-1 min-w-0"><p className="font-semibold leading-snug">{i.productName}</p><p className="text-muted text-sm">{[i.size, i.color].filter(Boolean).join(" · ")} · {formatPrice(i.unitPriceCents)} each</p>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center border border-line rounded-full bg-white h-11 shrink-0">
              <button type="button" aria-label={`Decrease quantity of ${i.productName}`} disabled={busyId === i.id} onClick={() => update(i.id, i.qty - 1)} className="h-11 w-10 grid place-items-center font-bold disabled:opacity-40">−</button>
              <span className="w-8 text-center font-semibold" aria-live="polite">{i.qty}</span>
              <button type="button" aria-label={`Increase quantity of ${i.productName}`} disabled={busyId === i.id} onClick={() => update(i.id, i.qty + 1)} className="h-11 w-10 grid place-items-center font-bold disabled:opacity-40">+</button>
            </div>
            <button onClick={() => remove(i.id, i.productName)} className="text-red-600 text-sm h-11 px-2">Remove</button>
          </div>
        </div>
        <span className="font-bold shrink-0">{formatPrice(i.unitPriceCents * i.qty)}</span>
      </div>)}
    </div>
    <aside className="card p-6 lg:sticky lg:top-24">
      <h2 className="font-bold text-lg">Order summary</h2>
      <div className="flex gap-2 mt-4"><input value={promo} onChange={(e) => { setPromo(e.target.value.toUpperCase()); setPromoMsg(""); }} placeholder="Promo code (WELCOME10)" className="input" aria-label="Promo code" /><button onClick={applyPromo} className="btn shrink-0">Apply</button></div>
      {promoMsg && <p role="status" className={`text-sm mt-2 font-semibold ${discount > 0 ? "text-accent" : "text-red-600"}`}>{promoMsg}</p>}
      {discount > 0 && <button onClick={() => { setDiscount(0); setPromo(""); setPromoMsg(""); }} className="text-sm text-muted underline mt-2">Remove promo</button>}
      <dl className="mt-4 space-y-2 text-[15px]">
        <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{formatPrice(total)}</dd></div>
        {discount > 0 && <div className="flex justify-between text-accent"><dt>Discount ({discount}%)</dt><dd className="font-semibold">−{formatPrice(invoice.discountCents)}</dd></div>}
        <div className="flex justify-between"><dt>Delivery</dt><dd className="font-semibold">{invoice.deliveryCents === 0 ? "Free" : formatPrice(invoice.deliveryCents)}</dd></div>
        {invoice.deliveryCents > 0 && <p className="text-sm text-muted">Add {formatPrice(7500 - (total - invoice.discountCents))} more for free standard delivery.</p>}
        <div className="flex justify-between font-bold text-lg border-t border-line pt-2"><dt>Total</dt><dd>{formatPrice(invoice.totalCents)}</dd></div>
      </dl>
      <Link href={guest ? "/auth/login?next=/checkout" : "/checkout"} className="btn btn-accent w-full mt-4">{guest ? s.signInToCheckout : "Proceed to checkout"}</Link>
      <Link href="/shop" className="btn btn-outline w-full mt-2">Continue shopping</Link>
    </aside>
  </div>);
}
