import { db } from "@/lib/db";
import { hashPassword, createSession } from "@/lib/auth";
import { registerSchema } from "@/lib/validations";
import { json, err } from "@/lib/api";
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return err(parsed.error.issues[0].message, 400);
  const { name, email, phone, password } = parsed.data;
  if (email && (await db.user.findUnique({ where: { email } }))) return err("Email already registered", 409);
  if (phone && (await db.user.findUnique({ where: { phone } }))) return err("Phone already registered", 409);
  const user = await db.user.create({ data: { name, email, phone, passwordHash: await hashPassword(password), role: "CUSTOMER" } });
  await createSession(user.id);
  return json({ id: user.id, name: user.name, email: user.email, role: user.role }, 201);
}
