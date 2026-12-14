import { db } from "@/lib/db";
import { requireRole, json } from "@/lib/api";
export async function GET() { await requireRole("user:manage"); return json(await db.user.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, phone: true, role: true, isActive: true, createdAt: true } })); }
