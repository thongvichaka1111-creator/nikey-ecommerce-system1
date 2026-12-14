import { db } from "@/lib/db";
import { requireRole, audit, json, err } from "@/lib/api";
import { productSchema } from "@/lib/validations";
import { slugify } from "@/lib/format";
export async function GET() { await requireRole("product:view"); return json(await db.product.findMany({ orderBy: { createdAt: "desc" }, include: { variants: true, category: true } })); }
export async function POST(req: Request) {
  const user = await requireRole("product:edit");
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err(parsed.error.issues[0].message, 400);
  const slug = slugify(parsed.data.nameEn) + "-" + Date.now().toString(36);
  const product = await db.product.create({ data: { ...parsed.data, slug } });
  await audit(user.id, "PRODUCT_CREATED", "Product", product.id);
  return json(product, 201);
}
