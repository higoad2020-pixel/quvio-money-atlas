import { describe, expect, it } from "vitest";
import { canActivateVault, vaultPlans, vaultPosition, vaultPreview } from "@/data/demo";

describe("User-supplied vault rules", () => {
  it.each([
    ["starter", 100, 0.65, 9.75, 109.75],
    ["pro", 2500, 28.75, 862.5, 3362.5],
    ["institutional", 25000, 412.5, 24750, 49750],
  ])("quotes the supplied %s plan at zero compounding", (id, amount, daily, profit, total) => {
    const plan = vaultPlans.find((item) => item.id === id)!;
    const preview = vaultPreview(plan, amount, 0);
    expect(preview.daily).toBeCloseTo(daily, 8);
    expect(preview.profit).toBeCloseTo(profit, 8);
    expect(preview.total).toBeCloseTo(total, 8);
  });
  it.each(vaultPlans)("validates the $minimum minimum for $name", (plan) => {
    expect(canActivateVault(plan, plan.minimum - 0.01)).toBe(false);
    expect(canActivateVault(plan, plan.minimum)).toBe(true);
    for (const amount of [NaN, Infinity, 0, -1]) expect(canActivateVault(plan, amount)).toBe(false);
  });
  it.each(vaultPlans)("reinvests the chosen daily share for $name", (plan) => {
    const amount = plan.minimum;
    for (const share of [0.5, 1]) {
      const profit = amount * ((1 + plan.rate / 100 * share) ** plan.days - 1) / share;
      expect(vaultPreview(plan, amount, share * 100).profit).toBeCloseTo(profit, 7);
    }
  });
  it("stops accrual at maturity and uses the selected tier instead of the legacy duration formula", () => {
    const plan = vaultPlans[2];
    const start = new Date("2026-12-14T00:00:00Z");
    const position = vaultPosition(plan, 25000, start, 0, new Date("2027-03-01T00:00:00Z"));
    expect(position.earned).toBeCloseTo(24750, 8);
    expect(position.projected).toBeCloseTo(49750, 8);
    expect(position.progress).toBe(100);
    expect(position.nextAccrual).toBe(0);
  });
});
