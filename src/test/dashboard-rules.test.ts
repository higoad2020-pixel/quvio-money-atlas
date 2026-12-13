import { describe, it, expect } from "vitest";
import { withdrawalQuote, demoTransactions, filterTransactions } from "@/data/demo";
describe("Demo withdrawal preview", () => {
  it("deducts the illustrative fee from net amount", () => {
    expect(withdrawalQuote(100, 12450).net).toBe(97.5);
  });
  it("rejects amounts above available demo balance", () => {
    expect(withdrawalQuote(12451, 12450).valid).toBe(false);
  });
  it("rejects zero, negative, nonfinite and fee-only amounts", () => {
    for (const amount of [0, -1, NaN, Infinity, 2.5])
      expect(withdrawalQuote(amount, 12450).valid).toBe(false);
  });
});
describe("Transaction filtering", () => {
  it("shows only requested transaction type", () => {
    expect(filterTransactions(demoTransactions, "Withdrawal", "", "", "").map((r) => r.id)).toEqual(
      ["DEMO-007", "DEMO-004"],
    );
  });
  it("applies inclusive date boundaries", () => {
    expect(
      filterTransactions(demoTransactions, "All", "", "2026-12-10", "2026-12-11").map((r) => r.id),
    ).toEqual(["DEMO-007", "DEMO-006"]);
  });
  it("finds a transaction by case-insensitive identifier", () => {
    expect(
      filterTransactions(demoTransactions, "All", "demo-008", "", "").map((r) => r.id),
    ).toEqual(["DEMO-008"]);
  });
});
