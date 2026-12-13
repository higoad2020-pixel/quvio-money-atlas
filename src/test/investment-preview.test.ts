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
    expect(preview.dailyProfit).toBe(2.9375);
    expect(preview.totalProfit).toBe(44.0625);
  });
  it.each([["12", 2.75], ["20", 3.25], ["28", 3.75]])("interpolates the daily rate for %s days", (days, rate) => {
    expect(investmentDailyRate(days)).toBeCloseTo(rate, 8);
  });
  it("increases by the same amount each day across the full range", () => {
    for (let days = 8; days < 32; days += 1) {
      expect(investmentDailyRate(String(days + 1))! - investmentDailyRate(String(days))!).toBeCloseTo(1.5 / 24, 10);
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
    ["16", 3, 48],
    ["24", 3.5, 84],
    ["32", 4, 128],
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
    expect(preview.dailyProfit).toBe(6);
    expect(preview.totalProfit).toBe(96);
  });

  it("reports the confirmed 8-day $100 preview figures", () => {
    const preview = investmentPreview(100, "8", new Date(2026, 11, 13));
    expect(preview.dailyProfit).toBe(2.5);
    expect(preview.totalProfit).toBe(20);
    expect(preview.principal + preview.totalProfit).toBe(120);
  });

  it("does not quote profits for invalid amounts", () => {
    for (const amount of [0, -1, NaN, Infinity]) {
      const preview = investmentPreview(amount, "8", new Date(2026, 11, 13));
      expect(preview.valid).toBe(false);
      expect(preview.dailyProfit).toBe(0);
      expect(preview.totalProfit).toBe(0);
    }
  });

  it("keeps the confirmed simple-interest figures when nothing is reinvested", () => {
    expect(investmentPreview(100, "8", new Date(2026, 11, 13), 0).totalProfit).toBeCloseTo(20, 8);
    expect(investmentPreview(100, "15", new Date(2026, 11, 13), 0).totalProfit).toBeCloseTo(44.0625, 8);
  });

  it("grows total profit as more of each day's profit is reinvested", () => {
    const start = new Date(2026, 11, 13);
    const half = investmentPreview(100, "8", start, 0.5);
    const full = investmentPreview(100, "8", start, 1);
    expect(half.totalProfit).toBeGreaterThan(20);
    expect(full.totalProfit).toBeCloseTo(100 * (1.025 ** 8 - 1), 8);
    expect(full.totalProfit).toBeGreaterThan(half.totalProfit);
  });

  it("clamps the reinvest share to the 0–100% range", () => {
    const start = new Date(2026, 11, 13);
    expect(investmentPreview(100, "8", start, -1).totalProfit).toBeCloseTo(20, 8);
    expect(investmentPreview(100, "8", start, 2).totalProfit).toBeCloseTo(100 * (1.025 ** 8 - 1), 8);
  });

  it("reports the first day's accrual from the principal regardless of reinvestment", () => {
    const start = new Date(2026, 11, 13);
    expect(investmentPreview(100, "8", start, 0).dailyProfit).toBe(2.5);
    expect(investmentPreview(100, "8", start, 1).dailyProfit).toBe(2.5);
  });
});
