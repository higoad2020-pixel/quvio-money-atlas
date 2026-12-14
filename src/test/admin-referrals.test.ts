import { describe, expect, it } from "vitest";
import { referralInput, referralStatsSchema } from "@/lib/admin-referrals";

describe("Referral administration", () => {
  it("accepts only stored relationship and commission statuses", () => {
    expect(referralInput({ status: "fake", commission: "invented", page: -2 })).toEqual({
      q: "",
      page: 1,
      status: "all",
      commission: "all",
    });
    expect(referralInput({ status: "active", commission: "pending" })).toMatchObject({
      status: "active",
      commission: "pending",
    });
  });
  it("keeps commission statistics unavailable when no commission records exist", () => {
    const stats = referralStatsSchema.parse({
      totalReferrals: 0,
      referralRegistrations: 0,
      activeReferrals: 0,
      commissionTracked: false,
      commissionTotal: 0,
      pendingCommissionTotal: 0,
    });
    expect(stats.commissionTracked).toBe(false);
    expect(stats.totalReferrals).toBe(0);
  });
});
