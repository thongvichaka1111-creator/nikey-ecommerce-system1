import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db } from "./db";
export const SESSION_COOKIE = "nikey_session";
const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET || "dev-secret-change-me");
export const hashPassword = (pw: string) => bcrypt.hash(pw, 10);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);
export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret);
  cookies().set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return token;
}
export async function getSessionUser() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return await db.user.findUnique({ where: { id: String(payload.sub) } });
  } catch { return null; }
}
export async function requireSession() {
  const user = await getSessionUser();
  if (!user) throw Object.assign(new Error("UNAUTHORIZED"), { status: 401 });
  return user;
}
export async function destroySession() { cookies().delete(SESSION_COOKIE); }
