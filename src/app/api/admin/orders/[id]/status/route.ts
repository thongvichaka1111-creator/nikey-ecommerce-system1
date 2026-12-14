import { db } from "@/lib/db";
import { requireRole, audit, json, err } from "@/lib/api";
import { restoreStock } from "@/lib/stock";
import { z } from "zod";
const NEXT: Record<string, string[]> = { PENDING_PAYMENT: ["PAYMENT_REVIEW", "CANCELLED"], PAYMENT_REVIEW: ["PAID", "CANCELLED"], PAID: ["PROCESSING", "CANCELLED"], PROCESSING: ["SHIPPED"], SHIPPED: ["OUT_FOR_DELIVERY"], OUT_FOR_DELIVERY: ["DELIVERED", "RETURNED"], DELIVERED: ["RETURNED"] };
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await requireRole("order:manage");
  const { status, note } = z.object({ status: z.string(), note: z.string().optional() }).safeParse(await req.json().catch(() => null)).data ?? {};
  const order = await db.order.findUnique({ where: { id: params.id }, include: { items: true, delivery: true } });
  if (!order) return err("Order not found", 404);
  if (!NEXT[order.status]?.includes(status)) return err(`Cannot move order from ${order.status} to ${status}`, 400);
  const updated = await db.$transaction(async (tx) => {
    const o = await tx.order.update({ where: { id: order.id }, data: { status: status as any } });
    await tx.orderStatusHistory.create({ data: { orderId: order.id, status: status as any, note } });
    // Stock was deducted at checkout, so cancelling returns it to the shelf.
    if (status === "CANCELLED") for (const item of order.items) await restoreStock(tx, item.variantId, item.qty, order.code);
    // A paid order needs a delivery row (created once, only if none exists).
    if (status === "PAID" && !order.delivery) await tx.delivery.create({ data: { orderId: order.id, feeCents: order.deliveryCents } });
    return o;
  });
  await audit(user.id, "ORDER_STATUS", "Order", order.id, `${order.status} -> ${status}`);
  return json(updated);
}
