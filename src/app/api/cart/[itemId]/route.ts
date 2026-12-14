import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { json, err } from "@/lib/api";
async function sessionUser() {
  try { return await requireSession(); } catch { return null; }
}
export async function PATCH(req: Request, { params }: { params: { itemId: string } }) {
  const user = await sessionUser();
  if (!user) return err("Please sign in", 401);
  const { qty } = await req.json().catch(() => ({}));
  const item = await db.cartItem.findUnique({ where: { id: params.itemId }, include: { variant: true } });
  if (!item || item.userId !== user.id) return err("Not found", 404);
  const n = Math.floor(Number(qty) || 0);
  if (n <= 0) { await db.cartItem.delete({ where: { id: item.id } }); return json({ ok: true }); }
  // Never oversell: clamp the requested quantity to available stock.
  if (n > item.variant.stock) return err(`Only ${item.variant.stock} left in stock`, 400);
  return json(await db.cartItem.update({ where: { id: item.id }, data: { qty: n } }));
}
export async function DELETE(_: Request, { params }: { params: { itemId: string } }) {
  const user = await sessionUser();
  if (!user) return err("Please sign in", 401);
  const item = await db.cartItem.findUnique({ where: { id: params.itemId } });
  if (!item || item.userId !== user.id) return err("Not found", 404);
  await db.cartItem.delete({ where: { id: item.id } }); return json({ ok: true });
}
