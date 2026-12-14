import { describe, expect, it } from "vitest";
import { adminUserDetailsSchema, formatBalance, userDirectoryInput } from "@/lib/admin-users";

describe("All Users administration", () => {
  it("supports only real account statuses and bounded directory inputs", () => {
    expect(
      userDirectoryInput({ page: -1, q: "x".repeat(101), status: "deleted", sort: "unsafe" }),
    ).toEqual({
      page: 1,
      q: "x".repeat(100),
      status: "all",
      sort: "newest",
    });
    expect(userDirectoryInput({ status: "suspended", page: 100001 }).status).toBe("suspended");
    expect(userDirectoryInput({ status: "active" }).status).toBe("active");
  });
  it("does not infer a balance when no stored balance exists", () => {
    const parsed = adminUserDetailsSchema.parse({
      id: "5e4124de-26f6-4b09-b0fa-8a2d9f0a124a",
      email: "customer@example.com",
      username: "customer",
      status: "active",
      created_at: "2026-12-14T00:00:00Z",
      last_sign_in_at: null,
      roles: [],
      balances: [],
      deposits: [],
      withdrawals: [],
      transactions: [],
      referrals: [],
      investmentRecordsAvailable: false,
    });
    expect(parsed.balances).toEqual([]);
    expect(parsed.investmentRecordsAvailable).toBe(false);
  });
  it("formats actual stored balances without changing their currency", () => {
    expect(formatBalance(20, "USDT")).toBe("20 USDT");
    expect(formatBalance(0, "USDT")).toBe("0 USDT");
  });
});
