import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { cookies } from "next/headers";
import { resolveLocale, LOCALE_COOKIE } from "@/lib/i18n";
import CartClient from "./CartClient";
export const dynamic = "force-dynamic";
export default async function CartPage() {
  const user = await getSessionUser();
  const locale = resolveLocale(user?.locale, cookies().get(LOCALE_COOKIE)?.value);
  // Guests keep a bag too (localStorage) — show it instead of a sign-in wall.
  if (!user) return (<div className="py-10"><h1 className="text-3xl font-black">Your bag</h1><CartClient initial={[]} subtotal={0} guest locale={locale} /></div>);
  const items = await db.cartItem.findMany({ where: { userId: user.id }, include: { variant: { include: { product: true } } } });
  const lines = items.map((i) => ({ id: i.id, variantId: i.variantId, qty: i.qty, productName: i.variant.product.nameEn, size: i.variant.size, color: i.variant.color, unitPriceCents: i.variant.priceCents, stock: i.variant.stock, imageUrl: i.variant.product.imageUrl }));
  const subtotal = lines.reduce((a, l) => a + l.unitPriceCents * l.qty, 0);
  return (<div className="py-10"><h1 className="text-3xl font-black">Your bag</h1><CartClient initial={lines} subtotal={subtotal} locale={locale} /></div>);
}
