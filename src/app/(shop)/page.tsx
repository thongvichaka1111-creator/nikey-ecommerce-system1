import Link from "next/link";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { t, resolveLocale, LOCALE_COOKIE } from "@/lib/i18n";
import ProductCard from "@/components/ProductCard";
import HeroImage from "./HeroImage";
export const dynamic = "force-dynamic";
export default async function Home() {
  const user = await getSessionUser().catch(() => null);
  const locale = resolveLocale(user?.locale, cookies().get(LOCALE_COOKIE)?.value);
  const s = t(locale);
  const [featured, arrivals, categories, wished, allProducts] = await Promise.all([
    db.product.findMany({ where: { isActive: true, isFeatured: true }, take: 8, include: { variants: true, reviews: true } }),
    db.product.findMany({ where: { isActive: true, isFeatured: false }, orderBy: { createdAt: "desc" }, take: 8, include: { variants: true, reviews: true } }),
    db.category.findMany({ orderBy: { sort: "asc" }, include: { _count: { select: { products: true } } } }),
    user ? db.wishlistItem.findMany({ where: { userId: user.id }, select: { productId: true } }) : Promise.resolve([] as { productId: string }[]),
    db.product.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" }, include: { variants: true } }),
  ]);
  const wishedIds = new Set(wished.map((w) => w.productId));
  const hero = featured[0];
  const catMain = (c: any) => (locale === "KM" ? c.nameKm || c.nameEn : c.nameEn);
  const catSub = (c: any) => (locale === "KM" ? c.nameEn : c.nameKm);
  return (<div>
    <section className="grid md:grid-cols-2 gap-8 py-10 md:py-16 items-center">
      <div>
        <p className="text-accent font-bold tracking-widest text-sm">NIKEY · PHNOM PENH</p>
        <h1 className="font-black leading-[1.05] text-[clamp(2.75rem,6vw,5.5rem)] mt-3">{s.heroTitleA}<br />{s.heroTitleB}</h1>
        <p className="text-muted text-lg mt-4 max-w-lg">{s.heroSubtitle}</p>
        <div className="flex flex-wrap gap-3 mt-6"><Link href="/shop" className="btn btn-accent">{s.shopNow}</Link><Link href="/track-order" className="btn btn-outline">{s.trackOrder}</Link></div>
      </div>
      {/* Hero right panel: the animation lives HERE — every product runs
          across the panel in one 60-second loop, then repeats forever.
          Hover pauses the run; tapping a photo opens that product. */}
      <div className="nikey-hero-run rounded-[20px] overflow-hidden bg-ink aspect-[4/3] relative">
        {allProducts.length > 0 ? (
          <>
            <div className="nikey-hero-run-track flex h-full w-max">
              {[...allProducts, ...allProducts].map((p: any, i: number) => (
                <Link key={`${p.id}-${i}`} href={`/product/${p.slug}`} className="relative h-full aspect-square shrink-0" aria-label={locale === "KM" ? (p.nameKm || p.nameEn) : p.nameEn}>
                  {p.imageUrl ? <img src={p.imageUrl} alt={locale === "KM" ? (p.nameKm || p.nameEn) : p.nameEn} className="h-full w-full object-cover" loading={i < 4 ? "eager" : "lazy"} /> : <div className="h-full w-full grid place-items-center text-white">NIKEY</div>}
                </Link>
              ))}
            </div>
            <Link href="/shop" className="absolute bottom-4 left-4 h-11 px-5 rounded-full bg-white text-ink font-semibold text-sm grid place-items-center shadow-lg">{s.runningShowcaseTitle ?? "All products · running"}</Link>
          </>
        ) : hero?.imageUrl ? (
          <HeroImage src={hero.imageUrl} alt={locale === "KM" ? (hero.nameKm || hero.nameEn) : hero.nameEn} />
        ) : (
          <p className="text-2xl font-bold px-8 text-center text-white">{s.featured}: {locale === "KM" ? (hero?.nameKm ?? hero?.nameEn ?? "Nikey") : (hero?.nameEn ?? "Nikey")}</p>
        )}
      </div>
    </section>
    <section className="py-14"><h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-black">{s.featured}</h2>{featured.length === 0 ? <p className="text-muted mt-4">{s.noFeatured}</p> : <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">{featured.map((p) => <ProductCard key={p.id} product={p} wishlisted={wishedIds.has(p.id)} locale={locale} />)}</div>}</section>
    <section className="py-14"><h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-black">{s.shopByCategory}</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">{categories.map((c) => <Link key={c.id} href={`/shop?category=${encodeURIComponent(c.nameEn)}`} className="card p-5"><span className="font-bold block leading-snug">{catMain(c)}</span><span className="text-muted text-sm">{catSub(c)} · {c._count.products} {s.products}</span></Link>)}</div></section>
    <section className="py-14"><h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-black">{s.newArrivals}</h2>{arrivals.length === 0 ? <p className="text-muted mt-4">{s.noArrivals}</p> : <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">{arrivals.map((p) => <ProductCard key={p.id} product={p} wishlisted={wishedIds.has(p.id)} locale={locale} />)}</div>}</section>
    <section className="py-14 grid md:grid-cols-3 gap-4">
      <div className="card p-6"><h3 className="font-bold">{s.freeDeliveryTitle}</h3><p className="text-muted">{s.freeDeliveryText}</p></div>
      <div className="card p-6"><h3 className="font-bold">{s.payYourWayTitle}</h3><p className="text-muted">{s.payYourWayText}</p></div>
      <div className="card p-6"><h3 className="font-bold">{s.promoTitle}</h3><p className="text-muted">{s.promoText}</p></div>
    </section>
    <section className="py-14"><div className="card p-8 bg-ink text-white flex flex-wrap gap-4 items-center justify-between"><div><h2 className="text-2xl font-black">{s.trackCardTitle}</h2><p className="text-white/70">{s.trackCardText}</p></div><Link href="/track-order" className="btn bg-white text-ink">{s.trackOrder}</Link></div></section>
  </div>);
}
