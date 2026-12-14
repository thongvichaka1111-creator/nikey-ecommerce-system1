import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { json, err } from "@/lib/api";

// requireSession throws a plain Error (no middleware converts it), which
// Next.js would surface as a 500. Catch it here so guests get a clean 401
// JSON response the shop UI can act on (redirect to sign-in).
async function sessionUser() {
  try { return await requireSession(); } catch { return null; }
}
export async function GET() {
  const u = await sessionUser();
  if (!u) return err("Please sign in to see your bag", 401);
  return json(await db.cartItem.findMany({ where: { userId: u.id }, include: { variant: { include: { product: true } } } }));
}
export async function POST(req: Request) {
  const user = await sessionUser();
  if (!user) return err("Please sign in to add to your bag", 401);
  const { variantId, qty = 1 } = await req.json().catch(() => ({}));
  const n = Math.max(1, Math.floor(Number(qty) || 1));
  const variant = await db.productVariant.findUnique({ where: { id: variantId } });
  if (!variant) return err("Variant not found", 404);
  // Never oversell: the quantity already in the bag counts against stock.
  const existing = await db.cartItem.findUnique({ where: { userId_variantId: { userId: user.id, variantId } } });
  const already = existing?.qty ?? 0;
  if (variant.stock < already + n) return err(`Only ${variant.stock - already} left in stock`, 400);
  const item = await db.cartItem.upsert({ where: { userId_variantId: { userId: user.id, variantId } }, update: { qty: { increment: n } }, create: { userId: user.id, variantId, qty: n } });
  return json(item, 201);
}
