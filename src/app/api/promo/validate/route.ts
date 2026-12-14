import { db } from "@/lib/db";
import { json, err } from "@/lib/api";
export async function POST(req: Request) {
  const { code } = await req.json().catch(() => ({}));
  const promo = await db.promoCode.findUnique({ where: { code: String(code || "").toUpperCase() } });
  if (!promo || !promo.isActive || (promo.expiresAt && promo.expiresAt < new Date())) return err("Invalid or expired promo code", 400);
  return json({ code: promo.code, percentOff: promo.percentOff });
}
