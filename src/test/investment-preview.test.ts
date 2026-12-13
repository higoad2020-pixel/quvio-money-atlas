import { describe, it, expect } from "vitest";
import { investmentPreview, isInvestmentTerm, isInvestmentDuration, investmentDailyRate } from "@/data/demo";

describe("Investment plan previews", () => {
  it("accepts custom positive whole days but rejects invalid durations", () => {
    for (const days of ["1", "15", "33", "90"]) expect(isInvestmentDuration(days)).toBe(true);
    for (const days of ["", "0", "-1", "1.5", "NaN"]) expect(isInvestmentDuration(days)).toBe(false);
  });
  it("calculates custom-day profit with an interpolated daily rate", () => {
    const preview = investmentPreview(100, "15", new Date(2026, 11, 13));
    expect(preview.endDate).toEqual(new Date(2026, 11, 28));
    expect(preview.valid).toBe(true);
    expect(preview.dailyProfit).toBeCloseTo(2.7916666667, 8);
    expect(preview.totalProfit).toBe(41.875);
  });
  it.each([["12", 2.6666666667], ["20", 3], ["28", 3.3333333333]])("interpolates the daily rate for %s days", (days, rate) => {
    expect(investmentDailyRate(days)).toBeCloseTo(rate, 8);
  });
  it("increases by the same amount each day across the full range", () => {
    for (let days = 8; days < 32; days += 1) {
      expect(investmentDailyRate(String(days + 1))! - investmentDailyRate(String(days))!).toBeCloseTo(1 / 24, 10);
    }
  });
  it("does not extrapolate rates beyond the supplied 8–32 day range", () => {
    for (const term of ["1", "7", "33", "90", "0", "1.5", ""]) {
      expect(investmentDailyRate(term)).toBeNull();
      expect(investmentPreview(100, term, new Date(2026, 11, 13)).valid).toBe(false);
    }
  });
  it("only accepts durations with a supplied daily rate", () => {
    for (const days of ["8", "16", "24", "32"]) expect(isInvestmentTerm(days)).toBe(true);
    for (const days of ["", "15", "0", "40", "NaN"]) expect(isInvestmentTerm(days)).toBe(false);
  });
  it.each([
    ["8", 2.5, 20],
    ["16", 2.8333333333, 45.3333333333],
    ["24", 3.1666666667, 76],
    ["32", 3.5, 112],
  ])("calculates daily and full-term profit for %s days", (term, daily, total) => {
    const preview = investmentPreview(100, term, new Date(2026, 11, 13));
    expect(preview.dailyProfit).toBeCloseTo(daily, 8);
    expect(preview.totalProfit).toBeCloseTo(total, 8);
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
    expect(preview.dailyProfit).toBeCloseTo(5.6666666667, 8);
    expect(preview.totalProfit).toBeCloseTo(90.6666666667, 8);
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
