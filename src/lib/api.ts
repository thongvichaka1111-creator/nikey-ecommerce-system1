import { NextResponse } from "next/server";
import { getSessionUser, requireSession } from "./auth";
import { can } from "./rbac";
export const json = (data: any, status = 200) => NextResponse.json(data, { status });
export const err = (message: string, status = 400) => NextResponse.json({ error: message }, { status });
export async function requireRole(action: string) {
  const user = await requireSession();
  if (!can(user.role, action)) throw Object.assign(new Error("FORBIDDEN"), { status: 403 });
  return user;
}
export async function audit(userId: string | undefined, action: string, entity: string, entityId?: string, detail?: string) {
  const { db } = await import("./db");
  await db.auditLog.create({ data: { userId, action, entity, entityId, detail } }).catch(() => undefined);
}
export { getSessionUser };
