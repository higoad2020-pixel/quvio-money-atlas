import { describe, expect, it } from "vitest";
import { adjustmentInputSchema } from "@/lib/admin-adjustments";

const input = {
  requestId: "00000000-0000-4000-8000-000000000001",
  userId: "00000000-0000-4000-8000-000000000002",
  action: "bonus",
  amount: "5.25",
  type: "Customer reward",
  paymentSystem: "USDT BEP20",
};
describe("User bonus and penalty inputs", () => {
  it.each(["bonus", "penalty"])(
    "accepts %s with amount, free-text type and payment system",
    (action) => {
      expect(adjustmentInputSchema.parse({ ...input, action }).type).toBe("Customer reward");
    },
  );
  it.each(["", "0", "-5", "NaN", "1e6", "1.123456789", "1000000000000"])(
    "rejects invalid amount %j",
    (amount) => {
      expect(adjustmentInputSchema.safeParse({ ...input, amount }).success).toBe(false);
    },
  );
  it("requires a type and supported payment system", () => {
    expect(adjustmentInputSchema.safeParse({ ...input, type: "   " }).success).toBe(false);
    expect(adjustmentInputSchema.safeParse({ ...input, paymentSystem: "" }).success).toBe(false);
  });
});
