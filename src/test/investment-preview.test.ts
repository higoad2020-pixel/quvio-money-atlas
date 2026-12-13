import { describe, it, expect } from "vitest";
import { investmentPreview, isInvestmentTerm, isInvestmentDuration } from "@/data/demo";

describe("Investment plan previews", () => {
  it("accepts custom positive whole days but rejects invalid durations", () => {
    for (const days of ["1", "15", "33", "90"]) expect(isInvestmentDuration(days)).toBe(true);
    for (const days of ["", "0", "-1", "1.5", "NaN"]) expect(isInvestmentDuration(days)).toBe(false);
  });
  it("shows a custom end date without inventing a custom profit rate", () => {
    const preview = investmentPreview(100, "15", new Date(2026, 11, 13));
    expect(preview.endDate).toEqual(new Date(2026, 11, 28));
    expect(preview.valid).toBe(false);
    expect(preview.totalProfit).toBe(0);
  });
  it("only accepts durations with a supplied daily rate", () => {
    for (const days of ["8", "16", "24", "32"]) expect(isInvestmentTerm(days)).toBe(true);
    for (const days of ["", "15", "0", "40", "NaN"]) expect(isInvestmentTerm(days)).toBe(false);
  });
  it.each([
    ["8", 2.5, 20],
    ["16", 2.75, 44],
    ["24", 3, 72],
    ["32", 3.5, 112],
  ])("calculates daily and full-term profit for %s days", (term, daily, total) => {
    const preview = investmentPreview(100, term, new Date(2026, 11, 13));
    expect(preview.dailyProfit).toBe(daily);
    expect(preview.totalProfit).toBe(total);
  });

  it("keeps the full principal separate from profit until term end", () => {
    const preview = investmentPreview(100, "8", new Date(2026, 11, 13));
    expect(preview.principal).toBe(100);
    expect(preview.endDate).toEqual(new Date(2026, 11, 21));
  });

  it("calculates plan end dates across the year boundary", () => {
    expect(investmentPreview(100, "32", new Date(2026, 11, 13)).endDate).toEqual(
      new Date(2027, 0, 14),
    );
  });

  it("scales profit with the entered principal without compounding", () => {
    const preview = investmentPreview(200, "16", new Date(2026, 11, 13));
    expect(preview.dailyProfit).toBe(5.5);
    expect(preview.totalProfit).toBe(88);
  });

  it("does not quote profits for invalid amounts", () => {
    for (const amount of [0, -1, NaN, Infinity]) {
      const preview = investmentPreview(amount, "8", new Date(2026, 11, 13));
      expect(preview.valid).toBe(false);
      expect(preview.dailyProfit).toBe(0);
      expect(preview.totalProfit).toBe(0);
    }
  });
});
