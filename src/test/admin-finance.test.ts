import { describe, expect, it } from "vitest";
import {
  canManageFinance,
  financialInput,
  transactionCsv,
  transactionInput,
} from "@/lib/admin-finance";

describe("Financial administration rules", () => {
  it("allows only finance roles to manage financial records", () => {
    expect(canManageFinance(["super_admin"])).toBe(true);
    expect(canManageFinance(["admin"])).toBe(true);
    expect(canManageFinance(["finance_manager"])).toBe(true);
    expect(canManageFinance(["support_manager"])).toBe(false);
    expect(canManageFinance(["viewer"])).toBe(false);
    expect(canManageFinance([])).toBe(false);
  });
  it("bounds financial search and transaction filters", () => {
    expect(financialInput({ page: -5, q: "x".repeat(101) })).toEqual({
      page: 1,
      q: "x".repeat(100),
      status: "all",
    });
    expect(
      transactionInput({ kind: "other", status: "paid", from: "yesterday", min: "-4" }),
    ).toMatchObject({ kind: "all", status: "all", from: "", to: "" });
    expect(transactionInput({ min: "20", max: "100", kind: "deposit" })).toMatchObject({
      minimum: 20,
      maximum: 100,
      kind: "deposit",
    });
  });
  it("exports actual transaction values as escaped CSV", () => {
    const csv = transactionCsv([
      {
        id: "tx-1",
        user_id: "user-1",
        username: "A, User",
        email: "a@example.com",
        kind: "deposit",
        direction: "credit",
        amount: 20,
        currency: "USDT",
        status: "completed",
        reference_id: "dep-1",
        reference_label: 'hash"123',
        created_at: "2026-12-14T00:00:00Z",
      },
    ]);
    expect(csv).toContain('"A, User"');
    expect(csv).toContain('"hash""123"');
    expect(csv).toContain('"20","USDT","completed"');
  });
});
