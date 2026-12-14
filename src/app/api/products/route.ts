import { db } from "@/lib/db";
import { json } from "@/lib/api";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const where: any = { isActive: true };
  if (q.get("q")) where.OR = [{ nameEn: { contains: q.get("q")!, mode: "insensitive" } }, { nameKm: { contains: q.get("q")! } }];
  if (q.get("category")) { const cat = await db.category.findFirst({ where: { OR: [{ slug: q.get("category")! }, { nameEn: q.get("category")! }] } }); if (cat) where.categoryId = cat.id; }
  if (q.get("maxPrice")) where.variants = { some: { priceCents: { lte: Number(q.get("maxPrice")) * 100 } } };
  const products = await db.product.findMany({ where, include: { variants: true, reviews: { select: { rating: true } }, category: true }, orderBy: { createdAt: "desc" }, take: 100 });
  return json(products);
}
