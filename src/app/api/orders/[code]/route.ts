import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { json, err } from "@/lib/api";
import { restoreStock } from "@/lib/stock";
export async function GET(_: Request, { params }: { params: { code: string } }) {
  const order = await db.order.findUnique({ where: { code: params.code }, include: { items: true, payment: true, delivery: true, history: { orderBy: { createdAt: "asc" } }, invoice: true } });
  if (!order) return err("Order not found", 404);
  // Order details are private: only the owner (or staff) may read them.
  // Guests track orders through the /track-order page, which checks the
  // phone number instead of a session.
  const user = await getSessionUser().catch(() => null);
  if (user?.role === "CUSTOMER" && order.userId !== user.id) return err("Order not found", 404);
  if (!user && order) return err("Please sign in", 401);
  return json(order);
}
// Customer cancel: only the owner, only before the order is processed.
// Stock is restored inside the same transaction.
export async function PATCH(req: Request, { params }: { params: { code: string } }) {
  const user = await getSessionUser().catch(() => null);
  if (!user) return err("Please sign in", 401);
  const { action } = await req.json().catch(() => ({}));
  if (action !== "cancel") return err("Unknown action", 400);
  const order = await db.order.findUnique({ where: { code: params.code }, include: { items: true } });
  if (!order || (user.role === "CUSTOMER" && order.userId !== user.id)) return err("Order not found", 404);
  if (!["PENDING_PAYMENT", "PAYMENT_REVIEW"].includes(order.status)) return err("This order can no longer be cancelled", 400);
  const updated = await db.$transaction(async (tx) => {
    for (const item of order.items) await restoreStock(tx, item.variantId, item.qty, order.code);
    const o = await tx.order.update({ where: { id: order.id }, data: { status: "CANCELLED", paymentStatus: "REFUNDED" } });
    await tx.orderStatusHistory.create({ data: { orderId: order.id, status: "CANCELLED", note: "Cancelled by customer" } });
    return o;
  });
  return json({ code: updated.code, status: updated.status });
}
