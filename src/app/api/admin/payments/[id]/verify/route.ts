import { db } from "@/lib/db";
import { requireRole, audit, json, err } from "@/lib/api";
import { z } from "zod";
// Staff verification only — no live gateway is called here.
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await requireRole("payment:verify");
  const { action, note } = z.object({ action: z.enum(["verify", "reject"]), note: z.string().optional() }).safeParse(await req.json().catch(() => null)).data ?? {};
  const payment = await db.payment.findUnique({ where: { id: params.id }, include: { order: { include: { delivery: true } } } });
  if (!payment) return err("Payment not found", 404);
  if (payment.status !== "PENDING_VERIFICATION") return err("Payment is not awaiting verification", 400);
  const verified = action === "verify";
  const updated = await db.$transaction(async (tx) => {
    const p = await tx.payment.update({ where: { id: payment.id }, data: { status: verified ? "VERIFIED" : "REJECTED", verifiedById: user.id, verifiedAt: new Date(), note } });
    await tx.order.update({ where: { id: payment.orderId }, data: { status: verified ? "PAID" : "PENDING_PAYMENT", paymentStatus: verified ? "VERIFIED" : "REJECTED" } });
    await tx.orderStatusHistory.create({ data: { orderId: payment.orderId, status: verified ? "PAID" : "PENDING_PAYMENT", note: verified ? "Payment verified by staff" : "Payment rejected — customer to pay again" } });
    // A verified (paid) order needs a delivery row so the delivery team can act.
    if (verified && !payment.order.delivery) await tx.delivery.create({ data: { orderId: payment.orderId, feeCents: payment.order.deliveryCents } });
    return p;
  });
  await audit(user.id, verified ? "PAYMENT_VERIFIED" : "PAYMENT_REJECTED", "Payment", payment.id, payment.order.code);
  return json(updated);
}
