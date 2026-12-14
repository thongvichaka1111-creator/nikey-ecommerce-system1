import { describe, it, expect } from "vitest";
import { totals, formatPrice } from "../src/lib/money";
describe("totals", () => {
  it("applies WELCOME10 (10%) and free delivery over $75", () => {
    expect(totals(14900, 10)).toEqual({ discountCents: 1490, deliveryCents: 0, totalCents: 13410 });
  });
  it("charges $2.50 delivery under $75", () => {
    expect(totals(4900, 0)).toEqual({ discountCents: 0, deliveryCents: 250, totalCents: 5150 });
  });
  it("formats prices", () => { expect(formatPrice(13410)).toBe("$134.10"); });
});
