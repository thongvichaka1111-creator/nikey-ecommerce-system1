import { db } from "@/lib/db";
import { requireRole, json } from "@/lib/api";
const PAID = ["PAID", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
export async function GET() {
  await requireRole("finance:view");
  const [orders, items, refunds, expenses] = await Promise.all([
    db.order.findMany({ where: { status: { in: PAID as any } }, select: { totalCents: true, subtotalCents: true, deliveryCents: true, paymentMethod: true } }),
    db.orderItem.findMany({ where: { order: { status: { in: PAID as any } } }, include: { variant: { select: { costCents: true } } } }),
    db.refund.aggregate({ _sum: { amountCents: true } }),
    db.expense.aggregate({ _sum: { amountCents: true } }),
  ]);
  const revenueCents = orders.reduce((a, o) => a + o.totalCents, 0);
  const productRevenueCents = orders.reduce((a, o) => a + o.subtotalCents, 0);
  const cogsCents = items.reduce((a, i) => a + i.variant.costCents * i.qty, 0);
  const byMethod: Record<string, number> = {};
  for (const o of orders) byMethod[o.paymentMethod] = (byMethod[o.paymentMethod] ?? 0) + o.totalCents;
  return json({
    revenueCents,
    productRevenueCents,
    deliveryRevenueCents: orders.reduce((a, o) => a + o.deliveryCents, 0),
    cogsCents,
    grossProfitCents: productRevenueCents - cogsCents,
    refundsCents: refunds._sum.amountCents ?? 0,
    expensesCents: expenses._sum.amountCents ?? 0,
    byMethod,
  });
}
