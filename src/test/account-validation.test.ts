import { describe, expect, it } from "vitest";
import { accountSignupSchema, usernameSchema } from "@/lib/account-validation";
describe("Quvio account rules", () => {
  it("stores a username separately from the required email credential", () => {
    const account = accountSignupSchema.parse({ username: "  quvio_user  ", email: "user@example.com", password: "a-long-password" });
    expect(account.username).toBe("quvio_user");
    expect(accountSignupSchema.safeParse({ ...account, email: "quvio_user" }).success).toBe(false);
  });
  it("rejects usernames shorter than three characters", () => { expect(usernameSchema.safeParse("ab").success).toBe(false); });
  it("rejects unsafe username characters", () => { expect(usernameSchema.safeParse("<script>").success).toBe(false); });
  it("requires eight characters for new passwords", () => {
    expect(accountSignupSchema.safeParse({ username: "quvio", email: "user@example.com", password: "1234567" }).success).toBe(false);
  });
});
