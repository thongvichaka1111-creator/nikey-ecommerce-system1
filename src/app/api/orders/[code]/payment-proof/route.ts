import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { saveUpload } from "@/lib/upload";
import { json, err } from "@/lib/api";
export async function POST(req: Request, { params }: { params: { code: string } }) {
  const order = await db.order.findFirst({ where: { OR: [{ id: params.code }, { code: params.code }] }, include: { payment: true, user: { select: { phone: true } }, address: true } });
  if (!order) return err("Order not found", 404);
  const form = await req.formData();
  // Signed-in owner (or staff) may upload. Guests tracking by code must
  // prove ownership with the phone number used for the order.
  const user = await getSessionUser().catch(() => null);
  const isOwner = !!user && (user.role !== "CUSTOMER" || order.userId === user.id);
  if (!isOwner) {
    const phone = String(form.get("phone") ?? "").replace(/[\s-]/g, "");
    const phones = [order.user?.phone, order.address?.phone].filter(Boolean).map((p) => String(p).replace(/[\s-]/g, ""));
    if (!phone || !phones.includes(phone)) return err("Please sign in, or provide the phone number used for this order", 401);
  }
  const file = form.get("file") as File | null;
  if (!file) return err("No file uploaded", 400);
  try { const url = await saveUpload(file, "proofs"); if (order.payment) await db.payment.update({ where: { id: order.payment.id }, data: { proofUrl: url, status: "PENDING_VERIFICATION" } }); return json({ url }); } catch (e: any) { return err(e.message, 400); }
}
