import { db } from "@/lib/db";
import { requireRole } from "@/lib/api";
import { saveUpload, deleteUpload } from "@/lib/upload";
import { json, err } from "@/lib/api";
export async function POST(req: Request, { params }: { params: { id: string } }) {
  await requireRole("product:edit");
  const product = await db.product.findUnique({ where: { id: params.id } });
  if (!product) return err("Product not found", 404);
  const form = await req.formData(); const file = form.get("file") as File | null;
  if (!file) return err("No file uploaded", 400);
  try { const url = await saveUpload(file, "products"); if (product.imageUrl) await deleteUpload(product.imageUrl); const updated = await db.product.update({ where: { id: product.id }, data: { imageUrl: url } }); await db.productImage.create({ data: { productId: product.id, url } }); return json({ url: updated.imageUrl }); } catch (e: any) { return err(e.message, 400); }
}
