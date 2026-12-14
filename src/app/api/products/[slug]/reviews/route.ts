import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { reviewSchema } from "@/lib/validations";
import { json, err } from "@/lib/api";
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const user = await requireSession();
  const parsed = reviewSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err(parsed.error.issues[0].message, 400);
  const product = await db.product.findFirst({ where: { OR: [{ slug: params.slug }, { id: params.slug }] } });
  if (!product) return err("Product not found", 404);
  const productId = product.id;
  const delivered = await db.order.findFirst({ where: { userId: user.id, status: "DELIVERED", items: { some: { variant: { productId } } } } });
  if (!delivered) return err("You can review after your order is delivered", 403);
  const review = await db.review.upsert({ where: { userId_productId: { userId: user.id, productId } }, update: { rating: parsed.data.rating, comment: parsed.data.comment }, create: { userId: user.id, productId, rating: parsed.data.rating, comment: parsed.data.comment } });
  return json(review, 201);
}
