import { describe, expect, it } from "vitest";
import { canManageSupport, supportInput } from "@/lib/support";

describe("Support administration", () => {
  it("allows only administrators and support staff to manage conversations", () => {
    expect(canManageSupport(["super_admin"])).toBe(true);
    expect(canManageSupport(["admin"])).toBe(true);
    expect(canManageSupport(["support_manager"])).toBe(true);
    expect(canManageSupport(["finance_manager"])).toBe(false);
    expect(canManageSupport(["viewer"])).toBe(false);
    expect(canManageSupport([])).toBe(false);
  });
  it("accepts only open, pending, answered and closed filters", () => {
    expect(supportInput({ status: "deleted", page: -1 })).toEqual({
      q: "",
      page: 1,
      status: "all",
    });
    for (const status of ["open", "pending", "answered", "closed"])
      expect(supportInput({ status }).status).toBe(status);
  });
});
