import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { json, err } from "@/lib/api";
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await requireSession();
  const addr = await db.address.findUnique({ where: { id: params.id } });
  if (!addr || addr.userId !== user.id) return err("Address not found", 404);
  await db.address.delete({ where: { id: params.id } });
  return json({ ok: true });
}
