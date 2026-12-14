import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { t, resolveLocale, LOCALE_COOKIE } from "@/lib/i18n";
import Price from "@/components/Price";
import RatingStars from "@/components/RatingStars";
import ProductCard from "@/components/ProductCard";
import AddToCartForm from "./AddToCartForm";
import Gallery from "./Gallery";
import ReviewForm from "./ReviewForm";
export const dynamic = "force-dynamic";
export default async function ProductDetail({ params }: { params: { slug: string } }) {
  const user = await getSessionUser().catch(() => null);
  const locale = resolveLocale(user?.locale, cookies().get(LOCALE_COOKIE)?.value);
  const s = t(locale);
  const product = await db.product.findUnique({ where: { slug: params.slug }, include: { variants: true, reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } }, category: true, images: true } });
  if (!product || !product.isActive) notFound();
  const avg = product.reviews.length ? product.reviews.reduce((a, r) => a + r.rating, 0) / product.reviews.length : 0;
  const totalStock = product.variants.reduce((a, v) => a + v.stock, 0);
  const minPrice = product.variants.length ? Math.min(...product.variants.map((v) => v.priceCents)) : 0;
  const gallery = [product.imageUrl, ...product.images.map((i) => i.url)].filter((u): u is string => !!u);
  const [related, wished, canReview, myReview] = await Promise.all([
    db.product.findMany({ where: { categoryId: product.categoryId, id: { not: product.id }, isActive: true }, take: 4, include: { variants: true, reviews: true } }),
    user ? db.wishlistItem.findMany({ where: { userId: user.id }, select: { productId: true } }) : Promise.resolve([] as { productId: string }[]),
    user ? db.order.findFirst({ where: { userId: user.id, status: "DELIVERED", items: { some: { variant: { productId: product.id } } } } }).then(Boolean) : Promise.resolve(false),
    user ? db.review.findUnique({ where: { userId_productId: { userId: user.id, productId: product.id } } }) : Promise.resolve(null),
  ]);
  const wishedIds = new Set(wished.map((w) => w.productId));
  return (<div className="py-10">
    <div className="grid md:grid-cols-2 gap-8">
      <Gallery images={gallery} alt={product.nameEn} />
      <div>
        <p className="text-accent font-bold text-sm">{locale === "KM" ? (product.category.nameKm || product.category.nameEn) : product.category.nameEn} · {locale === "KM" ? product.category.nameEn : product.category.nameKm}</p>
        <h1 className="text-4xl font-black mt-2 leading-tight">{locale === "KM" ? (product.nameKm || product.nameEn) : product.nameEn}</h1>
        <p className="text-muted">{locale === "KM" ? product.nameEn : product.nameKm}</p>
        <RatingStars rating={avg} count={product.reviews.length} locale={locale} />
        <div className="mt-4">{product.variants.length ? <Price cents={minPrice} compareAt={product.variants.find((v) => v.compareAtCents)?.compareAtCents ?? null} /> : <span className="text-muted">{s.priceUnavailable}</span>}</div>
        <p className="text-sm mt-2 font-semibold">{totalStock > 0 ? `${totalStock} in stock` : s.outOfStock}</p>
        {product.descriptionEn && <p className="mt-4 text-muted leading-relaxed">{product.descriptionEn}</p>}
        {product.descriptionKm && <p className="mt-2 text-muted leading-relaxed">{product.descriptionKm}</p>}
        <AddToCartForm variants={product.variants} />
      </div>
    </div>
    <section className="mt-14"><h2 className="text-2xl font-black">Reviews</h2>
      {product.reviews.length === 0 ? <p className="text-muted mt-2">{s.noRating} — be the first to review after delivery.</p> : product.reviews.map((r) => <div key={r.id} className="card p-4 mt-3"><RatingStars rating={r.rating} locale={locale} /><p className="font-semibold mt-1">{r.user.name}</p>{r.comment && <p className="mt-1 leading-relaxed">{r.comment}</p>}</div>)}
      {user && (canReview || myReview) ? <ReviewForm slug={product.slug} existing={myReview} /> : user ? <p className="text-muted mt-4">You can write a review once your order for this product is delivered.</p> : <p className="text-muted mt-4">Sign in and order this product to write a review after delivery.</p>}
    </section>
    <section className="mt-14"><h2 className="text-2xl font-black">You may also like</h2>{related.length === 0 ? <p className="text-muted mt-2">No related products yet.</p> : <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">{related.map((p) => <ProductCard key={p.id} product={p} wishlisted={wishedIds.has(p.id)} locale={locale} />)}</div>}</section>
  </div>);
}
