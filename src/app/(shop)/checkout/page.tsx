import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import CheckoutForm from "./CheckoutForm";
export const dynamic = "force-dynamic";
export default async function CheckoutPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login?next=/checkout");
  const [items, addresses] = await Promise.all([
    db.cartItem.findMany({ where: { userId: user.id }, include: { variant: { include: { product: true } } } }),
    db.address.findMany({ where: { userId: user.id } }),
  ]);
  if (items.length === 0) return <div className="py-16"><h1 className="text-3xl font-black">Checkout</h1><p className="mt-4 text-muted">Your bag is empty.</p></div>;
  const lines = items.map((i) => ({ variantId: i.variantId, qty: i.qty, productName: i.variant.product.nameEn, size: i.variant.size, color: i.variant.color, unitPriceCents: i.variant.priceCents }));
  return (<div className="py-10"><h1 className="text-3xl font-black">Checkout</h1><CheckoutForm lines={lines} addresses={addresses} /></div>);
}
