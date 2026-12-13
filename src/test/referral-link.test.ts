import { describe, expect, it } from "vitest";
import { referralCode, referralLink, referralSponsor } from "@/data/demo";

describe("Referral sponsor and link", () => {
  it("names the supplied sponsor and their code", () => {
    expect(referralSponsor).toEqual({ name: "Lucas Bennett", code: "2PTCAT6B" });
  });

  it("builds the referral link from the referral code", () => {
    expect(referralCode).toBe("RDCU5EXI");
    expect(referralLink).toBe("https://sreltor.cc/register?ref=RDCU5EXI");
  });
});
