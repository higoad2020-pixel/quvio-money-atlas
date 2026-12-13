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
