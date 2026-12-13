import { describe, expect, it } from "vitest";
import {
  filterTeamMembers,
  teamLevels,
  teamMemberCount,
  teamMembers,
} from "@/data/demo";

describe("Referral team roster", () => {
  it("runs a five-level referral system", () => {
    expect(teamLevels).toEqual([1, 2, 3, 4, 5]);
  });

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

  it("shows every member under the All tab", () => {
    expect(teamMemberCount("all")).toBe(4);
    expect(filterTeamMembers("all", "")).toHaveLength(4);
  });

  it("keeps levels 2 to 5 empty", () => {
    [2, 3, 4, 5].forEach((level) => {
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
    expect(filterTeamMembers("all", "raymond").map((member) => member.id)).toEqual(["TM-003"]);
    expect(filterTeamMembers("all", "gmail").map((member) => member.id)).toEqual(["TM-004"]);
    expect(filterTeamMembers("all", "   ")).toHaveLength(4);
    expect(filterTeamMembers("all", "nobody")).toEqual([]);
  });
});
