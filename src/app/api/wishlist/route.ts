import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { json, err } from "@/lib/api";
async function sessionUser() {
  try { return await requireSession(); } catch { return null; }
}
// Wishlist (schema: WishlistItem, one row per user + product).
export async function GET() {
  const u = await sessionUser();
  if (!u) return err("Please sign in", 401);
  return json(await db.wishlistItem.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, include: { product: { include: { variants: true, reviews: { select: { rating: true } } } } } }));
}
export async function POST(req: Request) {
  const user = await sessionUser();
  if (!user) return err("Please sign in to save items", 401);
  const { productId } = await req.json().catch(() => ({}));
  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product) return err("Product not found", 404);
  const item = await db.wishlistItem.upsert({ where: { userId_productId: { userId: user.id, productId } }, update: {}, create: { userId: user.id, productId } });
  return json(item, 201);
}
export async function DELETE(req: Request) {
  const user = await sessionUser();
  if (!user) return err("Please sign in", 401);
  const productId = new URL(req.url).searchParams.get("productId");
  if (!productId) return err("productId is required", 400);
  await db.wishlistItem.delete({ where: { userId_productId: { userId: user.id, productId } } }).catch(() => null);
  return json({ ok: true });
}
