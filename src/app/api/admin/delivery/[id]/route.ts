import { db } from "@/lib/db";
import { requireRole, audit, json, err } from "@/lib/api";
import { z } from "zod";
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await requireRole("delivery:manage");
  const { status, staffId, note } = z.object({ status: z.enum(["ASSIGNED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED"]).optional(), staffId: z.string().nullable().optional(), note: z.string().optional() }).safeParse(await req.json().catch(() => null)).data ?? {};
  const delivery = await db.delivery.findUnique({ where: { id: params.id } });
  if (!delivery) return err("Delivery not found", 404);
  if (user.role === "DELIVERY" && delivery.staffId && delivery.staffId !== user.id) return err("You can only update your assigned deliveries", 403);
  if (user.role === "DELIVERY" && staffId !== undefined && staffId !== user.id) return err("You cannot reassign a delivery to someone else", 403);
  const updated = await db.$transaction(async (tx) => {
    const d = await tx.delivery.update({ where: { id: delivery.id }, data: { status: status as any, staffId: staffId === null ? null : staffId, note, deliveredAt: status === "DELIVERED" ? new Date() : undefined } });
    if (status) {
      await tx.deliveryStatusHistory.create({ data: { deliveryId: delivery.id, status: status as any, note } });
      if (status === "DELIVERED") {
        await tx.order.update({ where: { id: delivery.orderId }, data: { status: "DELIVERED" } });
        await tx.orderStatusHistory.create({ data: { orderId: delivery.orderId, status: "DELIVERED", note: "Delivery confirmed" } });
      }
    }
    return d;
  });
  return json(updated);
}
