import { db } from "@/lib/db";
import { json, err } from "@/lib/api";
export async function GET(_: Request, { params }: { params: { slug: string } }) {
  const p = await db.product.findUnique({ where: { slug: params.slug }, include: { variants: true, reviews: { include: { user: { select: { name: true } } } }, category: true, images: true } });
  if (!p) return err("Product not found", 404);
  return json(p);
}
