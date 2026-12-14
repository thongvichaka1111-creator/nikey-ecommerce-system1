import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { json, err } from "@/lib/api";
import { z } from "zod";
export async function POST(req: Request) {
  const user = await requireSession();
  // NOTE: safeParse returns { success, data } — the old code destructured
  // orderId/reason straight off the result object, so they were always
  // undefined and every return request failed with "orderId required".
  const parsed = z.object({ orderId: z.string(), reason: z.string().min(3), items: z.array(z.object({ orderItemId: z.string(), qty: z.number().int().min(1) })).optional() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err(parsed.error.issues[0].message, 400);
  const { orderId, reason, items } = parsed.data;
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true, returnRequest: true } });
  if (!order || order.userId !== user.id) return err("Order not found", 404);
  if (order.status !== "DELIVERED") return err("Returns are only available after delivery", 400);
  if (order.returnRequest) return err("A return has already been requested for this order", 400);
  const validItemIds = new Set(order.items.map((i) => i.id));
  const returnItems = (items ?? []).filter((i: any) => validItemIds.has(i.orderItemId));
  for (const i of returnItems) {
    const line = order.items.find((x) => x.id === i.orderItemId)!;
    if (i.qty > line.qty) return err(`Cannot return more than ${line.qty} × ${line.productName}`, 400);
  }
  const ret = await db.returnRequest.create({ data: { orderId, reason, items: { create: returnItems.map((i: any) => ({ orderItemId: i.orderItemId, qty: i.qty })) } } });
  await db.order.update({ where: { id: orderId }, data: { status: "RETURNED" } });
  await db.orderStatusHistory.create({ data: { orderId, status: "RETURNED", note: "Return requested" } });
  return json(ret, 201);
}
