import { describe, expect, it } from "vitest";
import {
  adminRoles,
  canReadAudit,
  canReadDirectory,
  directoryInput,
  accessSchema,
} from "@/lib/admin";
describe("Administration access rules", () => {
  it("never gives customers directory access", () => {
    expect(canReadDirectory([])).toBe(false);
    expect(canReadAudit([])).toBe(false);
  });
  it.each(["super_admin", "admin"] as const)(
    "allows %s to read staff and audit records",
    (role) => {
      expect(canReadDirectory([role], true)).toBe(true);
      expect(canReadAudit([role])).toBe(true);
    },
  );
  it("allows support staff to read customers, not staff or audit records", () => {
    expect(canReadDirectory(["support_manager"])).toBe(true);
    expect(canReadDirectory(["support_manager"], true)).toBe(false);
    expect(canReadAudit(["support_manager"])).toBe(false);
  });
  it.each(["finance_manager", "viewer"] as const)("keeps %s out of private directories", (role) => {
    expect(canReadDirectory([role])).toBe(false);
    expect(canReadDirectory([role], true)).toBe(false);
    expect(canReadAudit([role])).toBe(false);
  });
  it("accepts only the five supported server-returned roles", () => {
    for (const role of adminRoles)
      expect(accessSchema.parse({ authorized: true, roles: [role] }).roles).toEqual([role]);
    expect(accessSchema.safeParse({ authorized: true, roles: ["customer"] }).success).toBe(false);
  });
  it("bounds directory queries and accepts only supported sorting", () => {
    expect(directoryInput({ page: -3, q: "x".repeat(101), sort: "unsafe" })).toEqual({
      page: 1,
      q: "x".repeat(100),
      sort: "newest",
    });
    expect(directoryInput({ page: 100001, sort: "oldest" }).page).toBe(100000);
  });
});
