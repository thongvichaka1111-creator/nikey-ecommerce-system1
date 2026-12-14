import { db } from "@/lib/db";
import { requireRole, json, err } from "@/lib/api";
import { variantSchema } from "@/lib/validations";
export async function POST(req: Request, { params }: { params: { id: string } }) {
  await requireRole("product:edit");
  const body = await req.json().catch(() => null);
  const parsed = variantSchema.safeParse(body);
  if (!parsed.success) return err(parsed.error.issues[0].message, 400);
  // costCents is not in the shared variantSchema (validations.ts is outside
  // admin scope), so read it from the raw body — it drives COGS / gross profit.
  const costCents = Number.isInteger(body?.costCents) && body.costCents >= 0 ? body.costCents : 0;
  const variant = await db.productVariant.create({ data: { ...parsed.data, costCents, productId: params.id } });
  return json(variant, 201);
}
