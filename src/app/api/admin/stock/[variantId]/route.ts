import { db } from "@/lib/db";
import { requireRole, audit, json, err } from "@/lib/api";
import { adjustStock } from "@/lib/stock";
import { z } from "zod";
export async function PATCH(req: Request, { params }: { params: { variantId: string } }) {
  const user = await requireRole("stock:adjust");
  const { change, reason, note } = z.object({ change: z.number().int(), reason: z.enum(["PURCHASE", "ADJUSTMENT", "TRANSFER"]), note: z.string().optional() }).safeParse(await req.json().catch(() => null)).data ?? {};
  if (change === undefined) return err("change is required", 400);
  if (change === 0) return err("change cannot be zero", 400);
  // Never let stock go below zero (adjustStock itself has no guard).
  const variant = await db.productVariant.findUnique({ where: { id: params.variantId }, select: { stock: true } });
  if (!variant) return err("Variant not found", 404);
  if (variant.stock + change < 0) return err(`Cannot remove ${-change} — only ${variant.stock} in stock`, 400);
  const move = await adjustStock(params.variantId, change, reason, note);
  await audit(user.id, "STOCK_ADJUSTED", "ProductVariant", params.variantId, `${change} (${reason})`);
  return json(move);
}
