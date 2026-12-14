// Guest bag: items added while signed out live in localStorage only
// (variantId + qty). Nothing here touches the server or the database.
// On sign-in the lines are POSTed to /api/cart/merge and cleared.
"use client";
import { toast } from "@/components/Toast";

export type GuestLine = { variantId: string; qty: number };
export const GUEST_CART_KEY = "nikey-guest-bag";
export const GUEST_CART_MERGED_KEY = "nikey-guest-bag-merged";

export function readGuestCart(): GuestLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((l: any) => l && typeof l.variantId === "string" && Number(l.qty) > 0)
      .map((l: any) => ({ variantId: l.variantId, qty: Math.floor(Number(l.qty)) }));
  } catch { return []; }
}

function writeGuestCart(lines: GuestLine[]) {
  if (typeof window === "undefined") return;
  if (lines.length === 0) window.localStorage.removeItem(GUEST_CART_KEY);
  else window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(lines));
}

export function guestCartCount(): number {
  return readGuestCart().reduce((a, l) => a + l.qty, 0);
}

/** Add a variant to the guest bag, capped at available stock (maxStock > 0). Returns the new count. */
export function addToGuestCart(variantId: string, qty: number, maxStock?: number): number {
  const lines = readGuestCart();
  const n = Math.max(1, Math.floor(Number(qty) || 1));
  const line = lines.find((l) => l.variantId === variantId);
  if (line) line.qty += n;
  else lines.push({ variantId, qty: n });
  if (maxStock && maxStock > 0 && line) line.qty = Math.min(line.qty, maxStock);
  if (maxStock && maxStock > 0 && !line) {
    const added = lines.find((l) => l.variantId === variantId);
    if (added) added.qty = Math.min(added.qty, maxStock);
  }
  writeGuestCart(lines);
  return lines.reduce((a, l) => a + l.qty, 0);
}

export function setGuestQty(variantId: string, qty: number, maxStock?: number) {
  const lines = readGuestCart().map((l) =>
    l.variantId === variantId ? { ...l, qty: maxStock && maxStock > 0 ? Math.min(Math.max(0, Math.floor(qty)), maxStock) : Math.max(0, Math.floor(qty)) } : l,
  ).filter((l) => l.qty > 0);
  writeGuestCart(lines);
}

export function removeGuestLine(variantId: string) {
  writeGuestCart(readGuestCart().filter((l) => l.variantId !== variantId));
}

export function clearGuestCart() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(GUEST_CART_KEY);
}

/**
 * Move the guest bag into the signed-in account bag. Called right after
 * a successful sign-in / registration (session cookie is already set by
 * then). Quantities combine with existing lines and are capped at stock
 * server-side; invalid variants are skipped. Returns true when at least
 * one line was merged. Safe to call when the guest bag is empty (no-op).
 */
export async function mergeGuestCart(locale?: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const lines = readGuestCart();
  if (lines.length === 0) return false;
  try {
    const res = await fetch("/api/cart/merge", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: lines }) });
    if (!res.ok) return false;
    const data = await res.json().catch(() => ({}));
    clearGuestCart();
    if (typeof window !== "undefined") window.sessionStorage.setItem(GUEST_CART_MERGED_KEY, String(Date.now()));
    if ((data?.merged ?? 0) > 0) {
      toast(locale === "KM"
        ? "ទំនិញដែលអ្នកបានបន្ថែមពេលមិនទាន់ចូលប្រើ ឥឡូវនេះនៅក្នុងកន្ត្រកគណនីរបស់អ្នកហើយ"
        : "Items you added while signed out are now in your bag");
    }
    window.dispatchEvent(new Event("cart:changed"));
    return (data?.merged ?? 0) > 0;
  } catch { return false; }
}
