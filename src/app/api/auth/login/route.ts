import { db } from "@/lib/db";
import { verifyPassword, createSession } from "@/lib/auth";
import { json, err } from "@/lib/api";
export async function POST(req: Request) {
  const { email, phone, password } = await req.json().catch(() => ({}));
  if (!password || (!email && !phone)) return err("Email/phone and password are required", 400);
  const user = email ? await db.user.findUnique({ where: { email } }) : await db.user.findUnique({ where: { phone } });
  if (!user || !user.isActive || !(await verifyPassword(password, user.passwordHash))) return err("Invalid credentials", 401);
  await createSession(user.id);
  return json({ id: user.id, name: user.name, email: user.email, role: user.role });
}
