import { describe, it, expect } from "vitest";
import {
  withdrawalQuote,
  demoTransactions,
  filterTransactions,
  depositMethods,
  isDepositAmountValid,
} from "@/data/demo";
describe("Deposit options", () => {
  it("offers only the four requested payment methods", () => {
    expect(depositMethods.map((method) => [method.name, method.symbol])).toEqual([
      ["USDT BEP20", "USDT"],
      ["USDT TRC20", "USDT"],
      ["BNB", "BNB"],
      ["TRON TRX", "TRX"],
    ]);
  });
  it("requires a positive finite deposit amount", () => {
    expect(isDepositAmountValid("100")).toBe(true);
    for (const amount of ["", "0", "-1", "abc", "Infinity"])
      expect(isDepositAmountValid(amount)).toBe(false);
  });
});
describe("Demo withdrawal preview", () => {
  it("charges zero fee and preserves the full withdrawal amount", () => {
    expect(withdrawalQuote(100, 12450)).toEqual({ fee: 0, net: 100, valid: true });
  });
  it("accepts the 1 USDT minimum and rejects amounts below it", () => {
    expect(withdrawalQuote(1, 12450).valid).toBe(true);
    expect(withdrawalQuote(0.99, 12450).valid).toBe(false);
  });
  it("rejects amounts above available demo balance", () => {
    expect(withdrawalQuote(12451, 12450).valid).toBe(false);
  });
  it("rejects zero, negative and nonfinite amounts", () => {
    for (const amount of [0, -1, NaN, Infinity])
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
