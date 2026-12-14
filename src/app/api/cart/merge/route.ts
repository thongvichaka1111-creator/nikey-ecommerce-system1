import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { json, err } from "@/lib/api";

// Merge a guest bag (localStorage lines) into the signed-in account bag.
// Quantities combine with existing lines and are capped at available
// stock — never oversell. Invalid or out-of-stock variants are skipped
// and reported, not fatal.
export async function POST(req: Request) {
  let user;
  try { user = await requireSession(); } catch { return err("Please sign in", 401); }
  const { items } = await req.json().catch(() => ({}));
  if (!Array.isArray(items) || items.length === 0) return json({ merged: 0, skipped: 0, capped: 0 });
  let merged = 0, skipped = 0, capped = 0;
  for (const raw of items.slice(0, 50)) {
    const variantId = String(raw?.variantId ?? "");
    const qty = Math.max(1, Math.floor(Number(raw?.qty) || 1));
    if (!variantId) { skipped += 1; continue; }
    const variant = await db.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) { skipped += 1; continue; }
    const existing = await db.cartItem.findUnique({ where: { userId_variantId: { userId: user.id, variantId } } });
    const already = existing?.qty ?? 0;
    const room = variant.stock - already;
    if (room <= 0) { skipped += 1; continue; }
    const add = Math.min(qty, room);
    if (add < qty) capped += 1;
    await db.cartItem.upsert({
      where: { userId_variantId: { userId: user.id, variantId } },
      update: { qty: { increment: add } },
      create: { userId: user.id, variantId, qty: add },
    });
    merged += 1;
  }
  return json({ merged, skipped, capped });
}
