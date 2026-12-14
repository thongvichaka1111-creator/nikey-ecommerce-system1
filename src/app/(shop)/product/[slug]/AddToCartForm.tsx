"use client";
import { useState } from "react";
import { toast } from "@/components/Toast";
export default function AddToCartForm({ variants }: { variants: any[] }) {
  const sizes = [...new Set(variants.map((v) => v.size).filter((s) => s != null && s !== ""))];
  const colors = [...new Set(variants.map((v) => v.color).filter((c) => c != null && c !== ""))];
  const hasChoice = sizes.length > 1 || colors.length > 1;
  // Size is required: only pre-select when there is a single variant.
  const [variantId, setVariantId] = useState(variants.length === 1 ? variants[0].id : "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const variant = variants.find((v) => v.id === variantId);
  const inStock = variants.some((v) => v.stock > 0);

  function pickSize(s: string) {
    setError("");
    const v = variants.find((x) => x.size === s && x.stock > 0) ?? variants.find((x) => x.size === s);
    if (v) setVariantId(v.id);
  }
  function pickColor(c: string) {
    setError("");
    const v = variants.find((x) => x.color === c && x.size === variant?.size && x.stock > 0) ?? variants.find((x) => x.color === c && x.size === variant?.size) ?? variants.find((x) => x.color === c);
    if (v) setVariantId(v.id);
  }
  async function add() {
    if (!variant) { setError(hasChoice ? "Please choose a size first." : "This product is unavailable."); return; }
    if (variant.stock < qty) { setError(`Only ${variant.stock} left in stock.`); return; }
    setBusy(true); setError("");
    const res = await fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ variantId, qty }) });
    setBusy(false);
    if (res.status === 401) {
      // Guest bag: no login redirect — keep the item in localStorage so it
      // shows in the bag drawer and merges into the account on sign-in.
      const { addToGuestCart } = await import("@/lib/guestCart");
      addToGuestCart(variantId, qty, variant.stock);
      toast("Added to your bag");
      window.dispatchEvent(new Event("cart:changed"));
      window.dispatchEvent(new Event("cart:open"));
      return;
    }
    if (!res.ok) { let m = "Could not add to bag."; try { m = (await res.json()).error || m; } catch { /* keep default */ } setError(m); toast(m); return; }
    toast("Added to your bag");
    window.dispatchEvent(new Event("cart:changed"));
    window.dispatchEvent(new Event("cart:open"));
  }
  if (!variants.length) return <p className="mt-6 text-muted">This product is not available right now.</p>;
  return (<div className="mt-6 space-y-4">
    {sizes.length > 0 && <div><label className="font-semibold text-sm">Size {hasChoice && <span className="text-accent">*</span>}</label><div className="flex flex-wrap gap-2 mt-2">{sizes.map((s) => {
      const anyStock = variants.some((v) => v.size === s && v.stock > 0);
      return <button key={String(s)} type="button" disabled={!anyStock} onClick={() => pickSize(String(s))} className={`h-11 min-w-11 px-3 rounded-full border ${variant?.size === s ? "bg-ink text-white" : "bg-white"} disabled:opacity-40 disabled:line-through`} aria-pressed={variant?.size === s}>{String(s)}</button>;
    })}</div></div>}
    {colors.length > 0 && <div><label className="font-semibold text-sm">Colour</label><div className="flex flex-wrap gap-2 mt-2">{colors.map((c) => {
      const anyStock = variants.some((v) => v.color === c && v.stock > 0);
      return <button key={String(c)} type="button" disabled={!anyStock} onClick={() => pickColor(String(c))} className={`h-11 px-4 rounded-full border ${variant?.color === c ? "bg-ink text-white" : "bg-white"} disabled:opacity-40 disabled:line-through`} aria-pressed={variant?.color === c}>{String(c)}</button>;
    })}</div></div>}
    <p className="text-sm text-muted">{variant ? `SKU ${variant.sku} · ${variant.stock > 0 ? `${variant.stock} in stock` : "Out of stock"}` : inStock ? "Choose your options above" : "Out of stock"}</p>
    <div className="flex gap-3 items-center">
      <div className="flex items-center border border-line rounded-full bg-white h-12 shrink-0">
        <button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="h-12 w-11 grid place-items-center font-bold">−</button>
        <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
        <button type="button" aria-label="Increase quantity" onClick={() => setQty(Math.min(variant?.stock ?? 1, qty + 1))} className="h-12 w-11 grid place-items-center font-bold">+</button>
      </div>
      <button onClick={add} disabled={!inStock || busy} className="btn btn-accent flex-1">{busy ? "Adding…" : variant ? `Add to cart — $${((variant.priceCents * qty) / 100).toFixed(2)}` : "Add to cart"}</button>
    </div>
    {error && <p role="alert" className="text-red-600 font-semibold">{error}</p>}
  </div>);
}
