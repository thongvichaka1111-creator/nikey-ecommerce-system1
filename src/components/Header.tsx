"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CartDrawer from "./CartDrawer";
import { toast } from "./Toast";
import { readGuestCart, guestCartCount, mergeGuestCart } from "@/lib/guestCart";
import { t, LOCALE_COOKIE, type Locale } from "@/lib/i18n";
type Cat = { en: string; km: string };
const FALLBACK_CATS: Cat[] = [
  { en: "All products", km: "ផលិតផលទាំងអស់" },
  { en: "Men", km: "បុរស" },
  { en: "Women", km: "ស្ត្រី" },
  { en: "Kids", km: "កុមារ" },
  { en: "Sneakers", km: "ស្បែកជើងកីឡា" },
  { en: "Boots", km: "ស្បែកជើងកវែង" },
  { en: "Bags & Backpacks", km: "កាបូប" },
  { en: "Watches", km: "នាឡិកា" },
];
export default function Header({ user, cartCount = 0, locale = "EN" }: { user?: { name: string; photoUrl?: string | null; role?: string } | null; cartCount?: number; locale?: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [cats, setCats] = useState<Cat[]>(FALLBACK_CATS);
  const [count, setCount] = useState(cartCount);
  const [bag, setBag] = useState<any[] | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bagLoading, setBagLoading] = useState(false);
  const [avatarBroken, setAvatarBroken] = useState(false);
  const router = useRouter();
  const s = t((locale === "KM" ? "KM" : "EN") as Locale);
  const catName = (c: Cat) => (locale === "KM" ? c.km || c.en : c.en);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 8); window.addEventListener("scroll", f); return () => window.removeEventListener("scroll", f); }, []);
  // Real categories from the database (all 12), not a hard-coded subset.
  // The API returns nameEn + nameKm, so the menu can switch language too.
  useEffect(() => { fetch("/api/categories").then((r) => r.ok ? r.json() : []).then((list: any[]) => { if (Array.isArray(list) && list.length) setCats([{ en: "All products", km: "ផលិតផលទាំងអស់" }, ...list.map((c) => ({ en: c.nameEn, km: c.nameKm ?? c.nameEn }))]); }).catch(() => undefined); }, []);
  async function refreshCart() {
    // Signed-in users: the server bag. Guests: the localStorage bag.
    if (!user) { setCount(guestCartCount()); return; }
    try { const r = await fetch("/api/cart"); if (!r.ok) { setCount(0); return; } const items = await r.json(); setCount(Array.isArray(items) ? items.reduce((a: number, i: any) => a + i.qty, 0) : 0); } catch { setCount(0); }
  }
  async function loadBag() {
   try {
    const nameFor = (p: any) => (locale === "KM" ? (p?.nameKm ?? p?.nameEn ?? "") : (p?.nameEn ?? ""));
    if (!user) {
      // Guest bag: resolve the stored variantIds to display lines.
      const lines = readGuestCart();
      if (lines.length === 0) { setBag([]); return; }
      try {
        const r = await fetch(`/api/cart/guest?ids=${lines.map((l) => encodeURIComponent(l.variantId)).join(",")}`);
        if (!r.ok) throw new Error("guest bag failed");
        const variants = await r.json();
        const byId = new Map(variants.map((v: any) => [v.variantId, v]));
        setBag(lines.map((l) => { const v = byId.get(l.variantId); return v ? { ...v, qty: l.qty, productName: nameFor({ nameEn: v.productName, nameKm: v.productNameKm }) } : null; }).filter(Boolean));
      } catch { toast(s.bagLoadFailed); setBag([]); }
      return;
    }
    try {
      const r = await fetch("/api/cart");
      if (!r.ok) throw new Error("bag failed");
      const items = await r.json();
      setBag(items.map((i: any) => ({ id: i.id, variantId: i.variantId, qty: i.qty, productName: nameFor(i.variant?.product), productNameKm: i.variant?.product?.nameKm, size: i.variant?.size, color: i.variant?.color, unitPriceCents: i.variant?.priceCents ?? 0, stock: i.variant?.stock, imageUrl: i.variant?.product?.imageUrl })));
    } catch { toast(s.bagLoadFailed); setBag([]); }
  } finally { setBagLoading(false); }
  }
  // Open the drawer first (with a loading state) so it never renders blank
  // or stale while the bag lines are still being fetched.
  function openBag() { setDrawerOpen(true); setBagLoading(true); loadBag(); }
  useEffect(() => {
    refreshCart();
    // Merge a guest bag into the account bag right after sign-in, once.
    if (user && readGuestCart().length > 0) {
      mergeGuestCart(locale).then((merged) => { if (merged) refreshCart(); });
    }
    const onChange = () => refreshCart();
    const onOpen = () => { openBag(); };
    window.addEventListener("cart:changed", onChange);
    window.addEventListener("cart:open", onOpen);
    return () => { window.removeEventListener("cart:changed", onChange); window.removeEventListener("cart:open", onOpen); };
    // Re-register when the signed-in user or locale changes: the listeners
    // must call loadBag/refreshCart for the CURRENT user. With empty deps
    // they kept the first render's user (null after a client-side sign-in),
    // so the drawer kept reading the cleared guest bag and showed blank.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, locale]);
  async function toggleLocale() {
    const next = locale === "KM" ? "EN" : "KM";
    // Guests too: the cookie is the locale source when nobody is signed in.
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; sameSite=lax`;
    if (user) {
      try { await fetch("/api/account/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ locale: next }) }); } catch { /* cookie already saved; reload anyway */ }
      toast(next === "KM" ? "ភាសា ខ្មែរ" : "Language: English");
    }
    // Full reload so every server component re-renders in the new locale.
    window.location.reload();
  }
  const catHref = (c: Cat) => c.en === "All products" ? "/shop" : `/shop?category=${encodeURIComponent(c.en)}`;
  // NOTE: the drawers render OUTSIDE the <header> on purpose. The header uses
  // backdrop-blur, which makes fixed-position children position relative to the
  // header instead of the viewport — that made the bag drawer scroll with the
  // page and get cut off at the top. As siblings of the header, both drawers
  // are truly fixed to the screen (full height, vertical).
  return (<><header className={`sticky top-0 z-40 bg-paper/90 backdrop-blur transition-all ${scrolled ? "h-[60px]" : "h-[72px]"}`}>
    <div className="mx-auto max-w-[1280px] px-4 md:px-6 lg:px-10 h-full flex items-center gap-3">
      <button className="lg:hidden h-11 w-11 rounded-full border border-line shrink-0" onClick={() => setDrawer(true)} aria-label="Open menu">☰</button>
      <Link href="/" className="text-2xl font-black tracking-tight shrink-0">NIKEY<span className="text-accent">.</span></Link>
      <nav className="hidden lg:flex gap-4 mx-auto overflow-x-auto flex-nowrap min-w-0" style={{ scrollbarWidth: "none" }}>{cats.map((c) => <Link key={c.en} href={catHref(c)} className="text-sm font-medium hover:text-accent whitespace-nowrap shrink-0">{catName(c)}</Link>)}</nav>
      <div className="ml-auto flex items-center gap-2">
        <Link href="/shop" className="h-11 w-11 rounded-full border border-line grid place-items-center shrink-0" aria-label={s.searchProducts}>🔍</Link>
        {/* Label shows the TARGET language: "ខ្មែរ" while in English, "EN" while in Khmer. */}
        <button onClick={toggleLocale} className="h-11 px-4 rounded-full border border-line grid place-items-center text-sm font-semibold shrink-0" aria-label={s.switchLanguage}>{locale === "KM" ? "EN" : "ខ្មែរ"}</button>
        <Link href="/account/wishlist" className="h-11 w-11 rounded-full border border-line grid place-items-center shrink-0" aria-label={s.wishlist}>♡</Link>
        <button onClick={() => { const freshCount = !user ? guestCartCount() : count; if (freshCount > 0) openBag(); else router.push("/cart"); }} className="relative h-11 w-11 rounded-full border border-line grid place-items-center shrink-0" aria-label={s.bag}>🛒{count > 0 && <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-accent text-white text-xs grid place-items-center">{count}</span>}</button>
        {user ? <Link href="/account/profile" className="relative h-11 w-11 rounded-full bg-ink text-white grid place-items-center font-bold overflow-hidden shrink-0" aria-label={s.myAccount}><span>{user.name.charAt(0)}</span>{user.photoUrl && !avatarBroken && <img src={user.photoUrl} alt={user.name} onError={() => setAvatarBroken(true)} className="absolute inset-0 h-full w-full object-cover" />}</Link> : <Link href="/auth/login" className="btn h-11">{s.signIn}</Link>}
        {user && user.role && user.role !== "CUSTOMER" && <Link href="/admin" className="btn btn-accent h-11 shrink-0">{s.dashboard}</Link>}
      </div>
    </div>
  </header>
    {drawer && <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setDrawer(false)}><aside className="bg-white w-72 max-w-[85vw] h-full p-6 overflow-auto" onClick={(e) => e.stopPropagation()}><button onClick={() => setDrawer(false)} className="mb-4 h-11 px-4 rounded-full border border-line">✕ {s.close}</button>{cats.map((c) => <Link key={c.en} href={catHref(c)} onClick={() => setDrawer(false)} className="block py-3 border-b border-line">{catName(c)}</Link>)}<Link href="/track-order" onClick={() => setDrawer(false)} className="block py-3 border-b border-line">{s.trackOrder}</Link><Link href="/account/orders" onClick={() => setDrawer(false)} className="block py-3 border-b border-line">{s.myOrders}</Link></aside></div>}
    {drawerOpen && <CartDrawer items={bag ?? []} loading={bagLoading} signedIn={!!user} locale={locale} onClose={() => setDrawerOpen(false)} onChanged={() => { refreshCart(); loadBag(); }} />}
  </>);
}
