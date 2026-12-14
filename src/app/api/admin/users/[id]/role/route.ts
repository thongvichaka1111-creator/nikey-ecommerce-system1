import { db } from "@/lib/db";
import { requireRole, audit, json, err } from "@/lib/api";
import { z } from "zod";
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await requireRole("role:change"); // SUPER_ADMIN only
  const { role } = z.object({ role: z.enum(["SUPER_ADMIN", "ADMIN", "MANAGER", "SALES", "CASHIER", "INVENTORY", "WAREHOUSE", "DELIVERY", "SUPPORT", "FINANCE", "CONTENT", "CUSTOMER"]) }).safeParse(await req.json().catch(() => null)).data ?? {};
  if (!role) return err("Valid role is required", 400);
  // Nobody may change their own role — prevents a Super Admin locking themselves out.
  if (params.id === user.id) return err("You cannot change your own role", 403);
  const target = await db.user.findUnique({ where: { id: params.id }, select: { id: true, role: true } });
  if (!target) return err("User not found", 404);
  const updated = await db.user.update({ where: { id: params.id }, data: { role: role as any } });
  await audit(user.id, "ROLE_CHANGED", "User", updated.id, `${target.role} -> ${role}`);
  return json({ id: updated.id, role: updated.role });
}
