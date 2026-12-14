import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { profileSchema } from "@/lib/validations";
import { json, err } from "@/lib/api";
export async function GET() { const u = await requireSession(); return json({ id: u.id, name: u.name, email: u.email, phone: u.phone, locale: u.locale, photoUrl: u.photoUrl, role: u.role }); }
export async function PATCH(req: Request) {
  const user = await requireSession();
  const parsed = profileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err(parsed.error.issues[0].message, 400);
  // Only update fields actually sent — untouched fields never overwrite saved data.
  const data: any = {};
  if (parsed.data.name !== undefined) data.name = parsed.data.name.trim();
  if (parsed.data.phone !== undefined) data.phone = parsed.data.phone.trim();
  if (parsed.data.locale !== undefined) data.locale = parsed.data.locale;
  const updated = await db.user.update({ where: { id: user.id }, data });
  return json({ id: updated.id, name: updated.name, phone: updated.phone, locale: updated.locale });
}
