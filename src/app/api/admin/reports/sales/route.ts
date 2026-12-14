import { db } from "@/lib/db";
import { requireRole, json } from "@/lib/api";
const PAID = ["PAID", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
export async function GET(req: Request) {
  await requireRole("report:view");
  const days = Math.min(90, Math.max(1, Number(new URL(req.url).searchParams.get("days") ?? 30) || 30));
  const since = new Date(); since.setDate(since.getDate() - days);
  const [orders, byStatus, top, items] = await Promise.all([
    db.order.findMany({ where: { createdAt: { gte: since }, status: { in: PAID as any } }, select: { createdAt: true, totalCents: true } }),
    db.order.groupBy({ by: ["status"], _count: { _all: true }, _sum: { totalCents: true }, where: { createdAt: { gte: since } } }),
    db.orderItem.groupBy({ by: ["productName"], _sum: { qty: true }, orderBy: { _sum: { qty: "desc" } }, take: 10, where: { order: { createdAt: { gte: since }, status: { in: PAID as any } } } }),
    db.orderItem.findMany({ where: { order: { createdAt: { gte: since }, status: { in: PAID as any } } }, include: { variant: { include: { product: { include: { category: true } } } } } }),
  ]);
  const byDay: Record<string, { orders: number; revenueCents: number }> = {};
  for (const o of orders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    byDay[key] = byDay[key] ?? { orders: 0, revenueCents: 0 };
    byDay[key].orders += 1; byDay[key].revenueCents += o.totalCents;
  }
  const byCategory: Record<string, { qty: number; revenueCents: number }> = {};
  for (const i of items) {
    const name = i.variant.product.category.nameEn;
    byCategory[name] = byCategory[name] ?? { qty: 0, revenueCents: 0 };
    byCategory[name].qty += i.qty; byCategory[name].revenueCents += i.qty * i.unitPriceCents;
  }
  return json({ days, byStatus, topSellers: top, byDay, byCategory });
}
