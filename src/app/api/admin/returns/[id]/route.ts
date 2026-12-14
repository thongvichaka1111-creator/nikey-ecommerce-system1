import { db } from "@/lib/db";
import { requireRole, json, err } from "@/lib/api";
import { z } from "zod";
import { restoreStock } from "@/lib/stock";
const ALLOWED: Record<string, string[]> = { REQUESTED: ["approve", "reject"], APPROVED: ["receive"], RECEIVED: ["refund"], REJECTED: [], REFUNDED: [] };
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await requireRole("return:manage");
  const { action, refundCents } = z.object({ action: z.enum(["approve", "reject", "receive", "refund"]), refundCents: z.number().int().optional() }).safeParse(await req.json().catch(() => null)).data ?? {};
  const ret = await db.returnRequest.findUnique({ where: { id: params.id }, include: { items: true, order: { include: { items: true } } } });
  if (!ret) return err("Return not found", 404);
  if (!ALLOWED[ret.status]?.includes(action)) return err(`Cannot ${action} a return in status ${ret.status}`, 400);
  if (action === "refund") {
    if (refundCents === undefined || refundCents <= 0) return err("A refund amount greater than $0 is required", 400);
    if (refundCents > ret.order.totalCents) return err("Refund cannot exceed the order total", 400);
  }
  const map: Record<string, string> = { approve: "APPROVED", reject: "REJECTED", receive: "RECEIVED", refund: "REFUNDED" };
  const updated = await db.$transaction(async (tx) => {
    if (action === "receive") for (const item of ret.items) { const oi = ret.order.items.find((o) => o.id === item.orderItemId); if (oi) await restoreStock(tx, oi.variantId, item.qty, ret.id); }
    if (action === "refund") {
      const payment = await tx.payment.findUnique({ where: { orderId: ret.orderId } });
      if (!payment) throw Object.assign(new Error("This order has no payment to refund against"), { status: 400 });
      await tx.refund.create({ data: { paymentId: payment.id, amountCents: refundCents!, reason: ret.reason } });
      await tx.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED" } });
    }
    return tx.returnRequest.update({ where: { id: ret.id }, data: { status: map[action] as any, refundCents: action === "refund" ? refundCents : ret.refundCents } });
  });
  return json(updated);
}
