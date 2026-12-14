import { db } from "@/lib/db";
import { requireRole, audit, json, err } from "@/lib/api";
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await requireRole("product:edit");
  const body = await req.json().catch(() => ({}));
  const product = await db.product.update({ where: { id: params.id }, data: { nameEn: body.nameEn, nameKm: body.nameKm, categoryId: body.categoryId, brandId: body.brandId ?? undefined, descriptionEn: body.descriptionEn, descriptionKm: body.descriptionKm, imageUrl: body.imageUrl, isFeatured: body.isFeatured, isActive: body.isActive } });
  await audit(user.id, "PRODUCT_UPDATED", "Product", product.id);
  return json(product);
}
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await requireRole("product:edit");
  await db.product.update({ where: { id: params.id }, data: { isActive: false } });
  await audit(user.id, "PRODUCT_DEACTIVATED", "Product", params.id);
  return json({ ok: true });
}
