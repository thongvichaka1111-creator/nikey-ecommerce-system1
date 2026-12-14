import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import crypto from "crypto";
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export function validateImage(file: File) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) throw new Error("Only JPEG, PNG or WebP images are allowed");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Image must be 5 MB or smaller");
}
export async function saveUpload(file: File, folder: string): Promise<string> {
  validateImage(file);
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const name = `${crypto.randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${folder}/${name}`;
}
export async function deleteUpload(url: string) {
  if (!url.startsWith("/uploads/")) return;
  await unlink(path.join(process.cwd(), "public", url)).catch(() => undefined);
}
