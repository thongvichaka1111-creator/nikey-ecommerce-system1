"use client";
import { useState } from "react";
import Link from "next/link";
import { formatPrice, totals } from "@/lib/money";
import { toast } from "./Toast";
import { t, type Locale } from "@/lib/i18n";
import { setGuestQty, removeGuestLine } from "@/lib/guestCart";

// One drawer for both bags: signed-in lines come from /api/cart (server
// ids), guest lines come from localStorage (id "guest:<variantId>").
// Guest qty/remove update localStorage directly; server lines use the API.
// Layout follows the shop's bag design: wide 576px panel, each item in its
// own bordered card with a large photo, qty controls and line price, then
// a coupon row, Subtotal / Discount / Total ("Shipping calculated at
// checkout" — delivery is added at checkout), a big full-width Checkout
// button, Continue shopping, and a "Sign in · Guest checkout" link for
// guests. The Header opens it first (drawerOpen) with an explicit loading
// state, so it can never render blank or stale while the lines are still
// being fetched.
export default function CartDrawer({ items, loading = false, signedIn = false, onClose, onChanged, locale = "EN" }: { items: any[]; loading?: boolean; signedIn?: boolean; onClose: () => void; onChanged?: () => void; locale?: string }) {
  const s = t((locale === "KM" ? "KM" : "EN") as Locale);
  const subtotal = items.reduce((a, i) => a + i.unitPriceCents * i.qty, 0);
  const [promo, setPromo] = useState("");
  const [discount, setDiscount] = useState(0);
  const [promoMsg, setPromoMsg] = useState("");
  const [promoBusy, setPromoBusy] = useState(false);
  const inv = totals(subtotal, discount);
  const total = subtotal - inv.discountCents;
  const displayName = (i: any) => (locale === "KM" ? (i.productNameKm ?? i.productName) : i.productName);
  async function remove(item: any) {
    if (item.guest) {
      removeGuestLine(item.variantId);
      toast(s.removedFromBag);
      onChanged?.();
      window.dispatchEvent(new Event("cart:changed"));
      return;
    }
    const res = await fetch(`/api/cart/${item.id}`, { method: "DELETE" });
    if (!res.ok) { toast(s.couldNotRemove); return; }
    toast(s.removedFromBag);
    onChanged?.();
    window.dispatchEvent(new Event("cart:changed"));
  }
  async function changeQty(item: any, qty: number) {
    if (qty < 0) return;
    if (item.guest) {
      setGuestQty(item.variantId, qty, item.stock);
      onChanged?.();
      window.dispatchEvent(new Event("cart:changed"));
      return;
    }
    if (qty === 0) { await remove(item); return; }
    const res = await fetch(`/api/cart/${item.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ qty }) });
    if (!res.ok) { let m = s.couldNotUpdateQty; try { m = (await res.json()).error || m; } catch { /* keep default */ } toast(m); return; }
    onChanged?.();
    window.dispatchEvent(new Event("cart:changed"));
  }
  async function applyPromo() {
    setPromoMsg("");
    if (!promo.trim()) { setPromoMsg(s.enterPromoFirst); return; }
    setPromoBusy(true);
    const r = await fetch("/api/promo/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: promo }) });
    const d = await r.json().catch(() => ({}));
    setPromoBusy(false);
    if (r.ok) { setDiscount(d.percentOff); setPromoMsg(`${s.promoApplied} ${d.percentOff}%`); toast(`${s.promoApplied} ${d.percentOff}%`); }
    else { setDiscount(0); setPromoMsg(s.invalidPromo); }
  }
  return (<div className="fixed inset-0 z-50 bg-black/40" onClick={onClose}><aside className="absolute right-0 top-0 h-full w-full max-w-xl portrait:max-w-none bg-white p-6 overflow-auto" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={s.yourBag}>
    <div className="flex justify-between items-center"><h2 className="text-2xl font-bold">{s.yourBag}{items.length > 0 ? ` (${items.reduce((a, i) => a + i.qty, 0)})` : ""}</h2><button onClick={onClose} className="h-11 w-11 rounded-full border border-line" aria-label={s.close}>✕</button></div>
    {loading ? <p className="mt-6 text-muted" role="status">{s.loadingBag}</p>
    : items.length === 0 ? <div className="mt-6"><p className="text-muted">{s.yourBagEmpty} — {s.yourBagEmptyHint}</p><button onClick={onClose} className="btn btn-accent mt-4">{s.continueShopping}</button></div>
    : <>
      <div className="mt-6 space-y-4">
        {items.map((i) => <div key={i.id ?? i.variantId} className="border border-line rounded-2xl p-4 flex gap-4 items-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={i.imageUrl || "/images/placeholder.svg"} alt={displayName(i)} onError={(e) => { const t = e.currentTarget; t.onerror = null; t.src = "/images/placeholder.svg"; }} className="h-28 w-24 rounded-xl object-cover shrink-0 bg-line/40" />
          <div className="flex-1 min-w-0">
            <div className="flex justify-between gap-2 items-start"><p className="font-bold text-lg leading-snug">{displayName(i)}</p><button onClick={() => remove(i)} className="text-muted hover:text-red-600 text-xl leading-none shrink-0 h-9 w-9 grid place-items-center" aria-label={`${s.remove} ${displayName(i)}`}>✕</button></div>
            <p className="text-muted text-base mt-1">{[i.size, i.color].filter(Boolean).join(" · ")}</p>
            <div className="flex items-center justify-between gap-2 mt-3">
              <div className="flex items-center border border-line rounded-full bg-white h-11 shrink-0">
                <button type="button" aria-label={`Decrease quantity of ${displayName(i)}`} onClick={() => changeQty(i, i.qty - 1)} className="h-11 w-11 grid place-items-center font-bold text-lg">−</button>
                <span className="w-9 text-center font-bold text-base" aria-live="polite">{i.qty}</span>
                <button type="button" aria-label={`Increase quantity of ${displayName(i)}`} disabled={i.stock != null && i.qty >= i.stock} onClick={() => changeQty(i, i.qty + 1)} className="h-11 w-11 grid place-items-center font-bold text-lg disabled:opacity-40">+</button>
              </div>
              <span className="font-bold text-lg shrink-0">{formatPrice(i.unitPriceCents * i.qty)}</span>
            </div>
          </div>
        </div>)}
      </div>
      <div className="mt-6">
        <div className="flex gap-2"><input value={promo} onChange={(e) => { setPromo(e.target.value.toUpperCase()); setPromoMsg(""); }} placeholder={s.promoPlaceholder} className="input flex-1" aria-label={s.promoCode} /><button onClick={applyPromo} disabled={promoBusy} className="btn btn-outline shrink-0 h-12 px-6">{promoBusy ? "…" : s.apply}</button></div>
        {promoMsg && <p role="status" className={`text-sm mt-2 font-semibold ${discount > 0 ? "text-accent" : "text-red-600"}`}>{promoMsg}</p>}
        {discount > 0 && <button onClick={() => { setDiscount(0); setPromo(""); setPromoMsg(""); }} className="text-sm text-muted underline mt-2">{s.removePromo}</button>}
        <dl className="mt-5 space-y-2 text-base">
          <div className="flex justify-between"><dt className="text-muted">{s.subtotal}</dt><dd className="font-semibold">{formatPrice(subtotal)}</dd></div>
          {discount > 0 && <div className="flex justify-between text-accent"><dt>{s.discount} ({discount}%)</dt><dd className="font-semibold">−{formatPrice(inv.discountCents)}</dd></div>}
          <div className="flex justify-between font-bold text-xl border-t border-line pt-3"><dt>{s.total}</dt><dd>{formatPrice(total)}</dd></div>
        </dl>
        <p className="text-sm text-muted mt-1">{locale === "KM" ? "ថ្លៃដឹកជញ្ជូនគណនានៅពេលទូទាត់" : "Shipping calculated at checkout"}</p>
        {signedIn
          ? <Link href="/checkout" onClick={onClose} className="btn btn-accent w-full h-14 text-lg mt-5">{s.proceedToCheckout}</Link>
          : <Link href="/auth/login?next=/checkout" onClick={onClose} className="btn btn-accent w-full h-14 text-lg mt-5">{s.checkout}</Link>}
        <button onClick={onClose} className="btn btn-outline w-full h-14 text-lg mt-3">{s.continueShopping}</button>
        {!signedIn && <p className="text-center mt-4"><Link href="/auth/login?next=/checkout" onClick={onClose} className="text-muted underline text-sm">{locale === "KM" ? "ចូលប្រើ · ទូទាត់ជាភ្ញៀវ" : "Sign in · Guest checkout"}</Link></p>}
        <p className="text-sm text-muted mt-4">{s.paymentNote}</p>
      </div>
    </>}
  </aside></div>);
}
