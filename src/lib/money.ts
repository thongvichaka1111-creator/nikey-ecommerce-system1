// All amounts in integer cents. WELCOME10 = 10% off; free delivery over $75.
export const STANDARD_FEE_CENTS = 250;
export const FREE_DELIVERY_THRESHOLD_CENTS = 7500;
export const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;
export function totals(subtotalCents: number, promoPercent = 0) {
  const discountCents = Math.round((subtotalCents * promoPercent) / 100);
  const afterDiscount = subtotalCents - discountCents;
  const deliveryCents = afterDiscount > FREE_DELIVERY_THRESHOLD_CENTS || afterDiscount === 0 ? 0 : STANDARD_FEE_CENTS;
  return { discountCents, deliveryCents, totalCents: afterDiscount + deliveryCents };
}
