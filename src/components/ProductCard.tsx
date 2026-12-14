"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Price from "./Price";
import RatingStars from "./RatingStars";
import { toast } from "./Toast";
import { t, type Locale } from "@/lib/i18n";

export default function ProductCard({ product, wishlisted = false, locale = "EN" }: { product: any; wishlisted?: boolean; locale?: Locale | string }) {
  const router = useRouter();
  const s = t((locale === "KM" ? "KM" : "EN") as Locale);
  // In Khmer the Khmer name is the main name and the English name is the subtitle, and vice versa.
  const mainName = locale === "KM" ? (product.nameKm || product.nameEn) : product.nameEn;
  const subName = locale === "KM" ? product.nameEn : product.nameKm;
  const [busy, setBusy] = useState(false);
  const [wished, setWished] = useState(wishlisted);
  const [imgBroken, setImgBroken] = useState(false);
  const variants: any[] = product.variants ?? [];
  const min = variants.length ? Math.min(...variants.map((v: any) => v.priceCents)) : 0;
  const compareAt = variants.find((v: any) => v.compareAtCents)?.compareAtCents ?? null;
  const avg = product.reviews?.length ? product.reviews.reduce((a: number, r: any) => a + r.rating, 0) / product.reviews.length : 0;
  const inStockVariant = variants.find((v: any) => v.stock > 0);
  const outOfStock = variants.length > 0 && !inStockVariant;

  async function quickAdd() {
    if (!inStockVariant || busy) return;
    setBusy(true);
    const res = await fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ variantId: inStockVariant.id, qty: 1 }) });
    setBusy(false);
    if (res.status === 401) {
      // Guest bag: no login redirect — keep the item in localStorage so it
      // shows in the bag drawer and merges into the account on sign-in.
      const { addToGuestCart } = await import("@/lib/guestCart");
      addToGuestCart(inStockVariant.id, 1, inStockVariant.stock);
      toast(`${s.addedToBag}: ${mainName}`);
      window.dispatchEvent(new Event("cart:changed"));
      window.dispatchEvent(new Event("cart:open"));
      return;
    }
    if (!res.ok) { let m = "Could not add to bag."; try { m = (await res.json()).error || m; } catch { /* keep default */ } toast(m); return; }
    const sizeNote = inStockVariant.size ? ` (${inStockVariant.size})` : "";
    toast(`${s.addedToBag}: ${mainName}${sizeNote}`);
    window.dispatchEvent(new Event("cart:changed"));
    window.dispatchEvent(new Event("cart:open"));
  }

  async function toggleWishlist() {
    if (busy) return;
    setBusy(true);
    const res = await fetch(wished ? `/api/wishlist?productId=${product.id}` : "/api/wishlist", { method: wished ? "DELETE" : "POST", headers: { "Content-Type": "application/json" }, body: wished ? undefined : JSON.stringify({ productId: product.id }) });
    setBusy(false);
    if (res.status === 401) { toast("Please sign in to save items"); router.push("/auth/login"); return; }
    if (!res.ok) { toast("Could not update wishlist"); return; }
    setWished(!wished);
    toast(wished ? "Removed from wishlist" : "Saved to wishlist");
  }

  return (<article className="card group flex flex-col">
    <div className="block aspect-[4/5] bg-line/40 overflow-hidden relative">
      <Link href={`/product/${product.slug}`} className="block h-full w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgBroken || !product.imageUrl ? "/images/placeholder.svg" : product.imageUrl} alt={mainName} loading="lazy" onError={() => setImgBroken(true)} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]" />
      </Link>
      <button onClick={toggleWishlist} aria-label={wished ? "Remove from wishlist" : "Save to wishlist"} className="absolute top-2 right-2 h-11 w-11 rounded-full bg-white/90 border border-line grid place-items-center text-lg shadow-sm">{wished ? "♥" : "♡"}</button>
      {outOfStock && <span className="absolute bottom-2 left-2 bg-ink text-white text-xs font-semibold px-3 py-1 rounded-full">{s.outOfStock}</span>}
    </div>
    <div className="p-4 flex flex-col flex-1">
      <Link href={`/product/${product.slug}`} className="font-semibold leading-snug block">{mainName}</Link>
      <p className="text-muted text-sm leading-snug">{subName}</p>
      <RatingStars rating={avg} count={product.reviews?.length ?? 0} locale={locale} />
      <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
        {variants.length ? <Price cents={min} compareAt={compareAt} /> : <span className="text-muted text-sm">{s.priceUnavailable}</span>}
      </div>
      {/* Quick Add is always visible (not hover-only) and really adds the
          first in-stock variant to the bag. */}
      <button onClick={quickAdd} disabled={outOfStock || variants.length === 0 || busy} className="btn btn-accent btn-sm w-full mt-3">{busy ? s.adding : outOfStock ? s.outOfStock : s.quickAdd}</button>
    </div>
  </article>);
}
