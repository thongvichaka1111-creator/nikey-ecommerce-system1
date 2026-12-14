import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { saveUpload, deleteUpload } from "@/lib/upload";
import { json, err } from "@/lib/api";
export async function POST(req: Request) {
  const user = await requireSession();
  const form = await req.formData(); const file = form.get("file") as File | null;
  if (!file) return err("No file uploaded", 400);
  try { const url = await saveUpload(file, "avatars"); if (user.photoUrl) await deleteUpload(user.photoUrl); const updated = await db.user.update({ where: { id: user.id }, data: { photoUrl: url } }); return json({ url: updated.photoUrl }); } catch (e: any) { return err(e.message, 400); }
}
export async function DELETE() { const user = await requireSession(); if (user.photoUrl) await deleteUpload(user.photoUrl); await db.user.update({ where: { id: user.id }, data: { photoUrl: null } }); return json({ ok: true }); }
