import { db } from "@/lib/db";
import { requireRole, audit, json, err } from "@/lib/api";
import { z } from "zod";

// Activate / deactivate a user account (staff only; customers are never
// deactivated from here — they simply cannot sign in while inactive).
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await requireRole("user:manage");
  const { isActive } = z.object({ isActive: z.boolean() }).safeParse(await req.json().catch(() => null)).data ?? {};
  if (isActive === undefined) return err("isActive is required", 400);
  if (params.id === user.id && !isActive) return err("You cannot deactivate your own account", 403);
  const target = await db.user.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!target) return err("User not found", 404);
  const updated = await db.user.update({ where: { id: params.id }, data: { isActive } });
  await audit(user.id, isActive ? "USER_ACTIVATED" : "USER_DEACTIVATED", "User", updated.id);
  return json({ id: updated.id, isActive: updated.isActive });
}
