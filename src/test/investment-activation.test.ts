import { describe, expect, it } from "vitest";
import { canActivateInvestmentPreview } from "@/data/demo";

describe("Demo bot activation", () => {
  it("rejects empty, zero, negative, and non-finite paper amounts", () => {
    for (const amount of [0, -1, NaN, Infinity]) {
      expect(canActivateInvestmentPreview(amount, 12_450)).toBe(false);
    }
  });

  it("rejects a paper amount above the available demo balance", () => {
    expect(canActivateInvestmentPreview(12_450.01, 12_450)).toBe(false);
  });

  it("accepts a positive paper amount within the available demo balance", () => {
    expect(canActivateInvestmentPreview(100, 12_450)).toBe(true);
    expect(canActivateInvestmentPreview(12_450, 12_450)).toBe(true);
  });
});
