import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validations";
import { totals } from "@/lib/money";
import { orderCode } from "@/lib/format";
import { json, err } from "@/lib/api";
import { deductStock } from "@/lib/stock";
export async function GET() {
  const user = await requireSession();
  const where = user.role === "CUSTOMER" ? { userId: user.id } : {};
  return json(await db.order.findMany({ where, orderBy: { createdAt: "desc" }, include: { items: true, payment: true } }));
}
export async function POST(req: Request) {
  const user = await requireSession();
  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err(parsed.error.issues[0].message, 400);
  const { addressId, paymentMethod, promoCode, note } = parsed.data;
  const cart = await db.cartItem.findMany({ where: { userId: user.id }, include: { variant: { include: { product: true } } } });
  if (cart.length === 0) return err("Cart is empty", 400);
  let promoPercent = 0;
  if (promoCode) { const promo = await db.promoCode.findUnique({ where: { code: promoCode.toUpperCase() } }); if (promo?.isActive) promoPercent = promo.percentOff; }
  const subtotal = cart.reduce((a, i) => a + i.variant.priceCents * i.qty, 0);
  const t = totals(subtotal, promoPercent);
  const code = orderCode();
  const order = await db.$transaction(async (tx) => {
    for (const item of cart) await deductStock(tx, item.variantId, item.qty, code);
    const created = await tx.order.create({ data: {
      code, userId: user.id, addressId: addressId || undefined,
      status: paymentMethod === "CASH" ? "PENDING_PAYMENT" : "PAYMENT_REVIEW",
      paymentMethod, paymentStatus: paymentMethod === "CASH" ? "UNPAID" : "PENDING_VERIFICATION",
      subtotalCents: subtotal, discountCents: t.discountCents, deliveryCents: t.deliveryCents, totalCents: t.totalCents,
      promoCode: promoCode || undefined, note: note || undefined,
      items: { create: cart.map((i) => ({ variantId: i.variantId, productName: i.variant.product.nameEn, size: i.variant.size, color: i.variant.color, unitPriceCents: i.variant.priceCents, qty: i.qty })) },
      payment: { create: { method: paymentMethod, status: paymentMethod === "CASH" ? "UNPAID" : "PENDING_VERIFICATION", amountCents: t.totalCents } },
      history: { create: { status: paymentMethod === "CASH" ? "PENDING_PAYMENT" : "PAYMENT_REVIEW" } },
    } });
    await tx.invoice.create({ data: { orderId: created.id, number: `INV-${code}`, totalCents: t.totalCents } });
    await tx.cartItem.deleteMany({ where: { userId: user.id } });
    return created;
  });
  return json({ orderId: order.id, code: order.code, status: order.status, subtotalCents: order.subtotalCents, discountCents: order.discountCents, deliveryCents: order.deliveryCents, totalCents: order.totalCents }, 201);
}
