import { describe, expect, it } from "vitest";
import { filterTeamMembers, teamMemberCount, teamMembers } from "@/data/demo";

describe("Referral team roster", () => {
  it("lists the four supplied members under level 1", () => {
    expect(teamMembers).toHaveLength(4);
    expect(teamMembers.map((member) => member.name)).toEqual([
      "Rolf Schneider",
      "Maerka Fasesca",
      "Raymond Wong",
      "Vasyl Kovalyk",
    ]);
    expect(teamMemberCount(1)).toBe(4);
  });

  it("keeps every other level empty", () => {
    [2, 3, 4, 5, 6, 7, 8, 9, 10].forEach((level) => {
      expect(teamMemberCount(level)).toBe(0);
      expect(filterTeamMembers(level, "")).toEqual([]);
    });
  });

  it("shows the invested amount and earnings only for the member that has them", () => {
    const raymond = teamMembers.find((member) => member.name === "Raymond Wong");
    expect(raymond?.invested).toBe(1056);
    expect(raymond?.earnings).toBe(90.4);
    expect(raymond?.contract).toBe("Active");
    expect(teamMembers.filter((member) => member.invested === null)).toHaveLength(3);
  });

  it("filters the visible level by name or email", () => {
    expect(filterTeamMembers(1, "raymond").map((member) => member.id)).toEqual(["TM-003"]);
    expect(filterTeamMembers(1, "gmail").map((member) => member.id)).toEqual(["TM-004"]);
    expect(filterTeamMembers(1, "   ")).toHaveLength(4);
    expect(filterTeamMembers(1, "nobody")).toEqual([]);
  });
});
