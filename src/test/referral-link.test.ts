import { describe, expect, it } from "vitest";
import { referralCode, referralLevels, referralLink, referralSponsor } from "@/data/demo";

describe("Referral sponsor and link", () => {
  it("names the supplied sponsor and their code", () => {
    expect(referralSponsor).toEqual({ name: "Lucas Bennett", code: "2PTCAT6B" });
  });

  it("builds the referral link from the referral code", () => {
    expect(referralCode).toBe("RDCU5EXI");
    expect(referralLink).toBe("https://sreltor.cc/register?ref=RDCU5EXI");
  });
});

describe("Referral commission tiers", () => {
  it("lists five levels with the supplied rates", () => {
    expect(referralLevels.map((level) => level.level)).toEqual([1, 2, 3, 4, 5]);
    expect(referralLevels.map((level) => level.rate)).toEqual([
      "4–7%",
      "1.5%",
      "1.5%",
      "1.5%",
      "0.5%",
    ]);
  });

  it("labels level 1 as direct invitations and every other level as team bonus", () => {
    expect(referralLevels[0]?.source).toBe("Direct invitations");
    referralLevels.slice(1).forEach((level) => expect(level.source).toBe("Team bonus"));
  });

  it("starts every level with no members and no earnings", () => {
    referralLevels.forEach((level) => {
      expect(level.members).toBe(0);
      expect(level.earned).toBe(0);
    });
  });
});
