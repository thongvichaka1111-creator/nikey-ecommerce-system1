import { db } from "@/lib/db";
import { json } from "@/lib/api";

// Public read-only resolver for the guest bag: turn variantIds stored in
// localStorage into display lines (photo, names, size/color, price, stock).
// Only safe, public product fields are returned — never user data.
export async function GET(req: Request) {
  const ids = new URL(req.url).searchParams.get("ids")?.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 50) ?? [];
  if (ids.length === 0) return json([]);
  const variants = await db.productVariant.findMany({ where: { id: { in: ids } }, include: { product: { select: { id: true, nameEn: true, nameKm: true, imageUrl: true, slug: true } } } });
  return json(variants.map((v) => ({
    id: `guest:${v.id}`,
    variantId: v.id,
    productName: v.product.nameEn,
    productNameKm: v.product.nameKm,
    size: v.size,
    color: v.color,
    unitPriceCents: v.priceCents,
    stock: v.stock,
    imageUrl: v.product.imageUrl,
    guest: true,
  })));
}
