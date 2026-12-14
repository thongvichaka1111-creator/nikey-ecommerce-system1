import Link from "next/link";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { t, resolveLocale, LOCALE_COOKIE } from "@/lib/i18n";
import ProductCard from "@/components/ProductCard";
export const dynamic = "force-dynamic";
export default async function Shop({ searchParams }: { searchParams: { q?: string; category?: string; sort?: string } }) {
  const user = await getSessionUser().catch(() => null);
  const locale = resolveLocale(user?.locale, cookies().get(LOCALE_COOKIE)?.value);
  const s = t(locale);
  const [categories, wished] = await Promise.all([
    db.category.findMany({ orderBy: { sort: "asc" } }),
    user ? db.wishlistItem.findMany({ where: { userId: user.id }, select: { productId: true } }) : Promise.resolve([] as { productId: string }[]),
  ]);
  const wishedIds = new Set(wished.map((w) => w.productId));
  const where: any = { isActive: true };
  if (searchParams.q) where.OR = [{ nameEn: { contains: searchParams.q, mode: "insensitive" } }, { nameKm: { contains: searchParams.q } }];
  if (searchParams.category && searchParams.category !== "All products") { const cat = categories.find((c) => c.nameEn === searchParams.category || c.slug === searchParams.category); if (cat) where.categoryId = cat.id; }
  const products = await db.product.findMany({ where, include: { variants: true, reviews: true }, orderBy: { createdAt: "desc" }, take: 100 });
  const sorted = searchParams.sort === "price-asc" ? [...products].sort((a, b) => Math.min(...a.variants.map((v) => v.priceCents)) - Math.min(...b.variants.map((v) => v.priceCents))) : searchParams.sort === "price-desc" ? [...products].sort((a, b) => Math.max(...b.variants.map((v) => v.priceCents)) - Math.max(...a.variants.map((v) => v.priceCents))) : products;
  return (<div className="py-10">
    <h1 className="text-3xl font-black">{s.shopTitle} — {sorted.length} {s.products}</h1>
    <form className="flex flex-wrap gap-2 mt-6" method="get">
      <input name="q" defaultValue={searchParams.q} placeholder={s.searchPlaceholder} className="input max-w-xs" aria-label={s.searchProducts} />
      <select name="category" defaultValue={searchParams.category ?? ""} className="input max-w-xs" aria-label={s.shopByCategory}><option value="">{s.allCategories}</option>{categories.map((c) => <option key={c.id} value={c.nameEn}>{locale === "KM" ? (c.nameKm || c.nameEn) : c.nameEn}</option>)}</select>
      <select name="sort" defaultValue={searchParams.sort ?? ""} className="input max-w-xs" aria-label={s.filter}><option value="">{s.newest}</option><option value="price-asc">{s.priceLowHigh}</option><option value="price-desc">{s.priceHighLow}</option></select>
      <button className="btn">{s.filter}</button>
    </form>
    {sorted.length === 0 ? <div className="card p-8 mt-8 text-center"><p className="font-bold text-lg">{s.noProducts}</p><p className="text-muted mt-1">{s.noProductsHint}</p><Link href="/shop" className="btn btn-accent mt-4">{s.clearFilters}</Link></div> : <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">{sorted.map((p) => <ProductCard key={p.id} product={p} wishlisted={wishedIds.has(p.id)} locale={locale} />)}</div>}
  </div>);
}
