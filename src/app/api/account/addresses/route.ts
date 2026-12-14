import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { json, err } from "@/lib/api";
import { z } from "zod";
const schema = z.object({ receiver: z.string().min(2), phone: z.string().min(8), province: z.string().min(2), district: z.string().optional(), detail: z.string().min(2), label: z.string().optional(), isDefault: z.boolean().optional() });
export async function GET() { const u = await requireSession(); return json(await db.address.findMany({ where: { userId: u.id } })); }
export async function POST(req: Request) {
  const user = await requireSession(); const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err(parsed.error.issues[0].message, 400);
  const addr = await db.address.create({ data: { ...parsed.data, userId: user.id } });
  return json(addr, 201);
}
