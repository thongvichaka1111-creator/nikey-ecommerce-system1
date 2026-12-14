import { describe, it, expect } from "vitest";
import { can } from "../src/lib/rbac";
describe("rbac", () => {
  it("only Super Admin can change roles", () => { expect(can("SUPER_ADMIN", "role:change")).toBe(true); expect(can("ADMIN", "role:change")).toBe(false); });
  it("cashier/finance can verify payments, sales cannot", () => { expect(can("CASHIER", "payment:verify")).toBe(true); expect(can("SALES", "payment:verify")).toBe(false); });
  it("customers cannot adjust stock", () => { expect(can("CUSTOMER", "stock:adjust")).toBe(false); });
});
