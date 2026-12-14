import { db } from "./db";
export async function deductStock(tx: any, variantId: string, qty: number, refId: string) {
  const v = await tx.productVariant.findUniqueOrThrow({ where: { id: variantId } });
  if (v.stock < qty) throw Object.assign(new Error("OUT_OF_STOCK"), { status: 400 });
  await tx.productVariant.update({ where: { id: variantId }, data: { stock: { decrement: qty } } });
  await tx.stockMovement.create({ data: { variantId, change: -qty, reason: "SALE", refId } });
}
export async function restoreStock(tx: any, variantId: string, qty: number, refId: string) {
  await tx.productVariant.update({ where: { id: variantId }, data: { stock: { increment: qty } } });
  await tx.stockMovement.create({ data: { variantId, change: qty, reason: "RETURN", refId } });
}
export async function adjustStock(variantId: string, change: number, reason: "PURCHASE" | "ADJUSTMENT" | "TRANSFER", note?: string) {
  return db.$transaction(async (tx) => {
    await tx.productVariant.update({ where: { id: variantId }, data: { stock: { increment: change } } });
    return tx.stockMovement.create({ data: { variantId, change, reason, note } });
  });
}
