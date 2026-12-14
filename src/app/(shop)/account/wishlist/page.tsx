import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { t, type Locale } from "@/lib/i18n";
import ProductCard from "@/components/ProductCard";
export const dynamic = "force-dynamic";
export default async function WishlistPage() {
  const user = await getSessionUser(); if (!user) redirect("/auth/login?next=/account/wishlist");
  const locale = (user.locale === "KM" ? "KM" : "EN") as Locale;
  const s = t(locale);
  const items = await db.wishlistItem.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { product: { include: { variants: true, reviews: true } } } });
  return (<div className="py-10"><h1 className="text-3xl font-black">{s.myWishlist}</h1>
    {items.length === 0 ? <div className="card p-8 mt-8 text-center"><p className="font-bold text-lg">Your wishlist is empty</p><p className="text-muted mt-1">Tap the ♡ on any product to save it here.</p><Link href="/shop" className="btn btn-accent mt-4">{s.browseShop}</Link></div> : <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">{items.map((i) => <ProductCard key={i.id} product={i.product} wishlisted locale={locale} />)}</div>}
  </div>);
}
