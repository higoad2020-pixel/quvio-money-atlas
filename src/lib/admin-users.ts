import { z } from "zod";
import { adminRoles } from "./admin";

export const accountStatusSchema = z.enum(["active", "suspended"]);
// HTML patterns use Unicode sets, where a literal hyphen must be escaped.
export const adminUsernamePattern = String.raw`[A-Za-z0-9_\-]{3,30}`;
export const adminUsernameMessage = "Use 3–30 letters, numbers, underscores or hyphens.";
export const adminUsernameSchema = z.string().regex(/^[A-Za-z0-9_-]{3,30}$/, adminUsernameMessage);
export const balanceSchema = z.object({
  currency: z.string(),
  available: z.number(),
  locked: z.number(),
  updated_at: z.string().optional(),
});
export const depositHistorySchema = z.object({
  id: z.string(),
  amount: z.number(),
  currency: z.string(),
  status: z.string(),
  submitted_at: z.string(),
});
export const withdrawalHistorySchema = z.object({
  id: z.string(),
  amount: z.number(),
  currency: z.string(),
  status: z.string(),
  submitted_at: z.string(),
});
export const transactionHistorySchema = z.object({
  id: z.string(),
  kind: z.string(),
  amount: z.number(),
  currency: z.string(),
  status: z.string(),
  created_at: z.string(),
});
export const referralHistorySchema = z.object({
  id: z.string(),
  referrer_id: z.string(),
  referred_user_id: z.string(),
  referrer_username: z.string(),
  referred_username: z.string(),
  status: z.string(),
  commission_amount: z.number(),
  commission_status: z.string(),
  registered_at: z.string(),
});
export const adminUserRowSchema = z.object({
  id: z.string(),
  email: z.string().nullable(),
  username: z.string(),
  status: accountStatusSchema,
  created_at: z.string(),
  last_sign_in_at: z.string().nullable(),
  roles: z.array(z.enum(adminRoles)),
  balances: z.array(balanceSchema),
});
export const adminUserDirectorySchema = z.object({
  total: z.number(),
  rows: z.array(adminUserRowSchema),
});
export const adminUserDetailsSchema = adminUserRowSchema.extend({
  deposits: z.array(depositHistorySchema),
  withdrawals: z.array(withdrawalHistorySchema),
  transactions: z.array(transactionHistorySchema),
  referrals: z.array(referralHistorySchema),
  investmentRecordsAvailable: z.boolean(),
});
export const adminUserSearchSchema = z.object({
  q: z.string().optional(),
  page: z.number().optional(),
  sort: z.string().optional(),
  status: z.string().optional(),
});
export function userDirectoryInput(search: {
  q?: string | undefined;
  page?: number | undefined;
  sort?: string | undefined;
  status?: string | undefined;
}) {
  return {
    q: (search.q ?? "").slice(0, 100),
    page: Math.max(1, Math.min(100000, Math.trunc(search.page ?? 1) || 1)),
    sort: search.sort === "oldest" || search.sort === "name" ? search.sort : "newest",
    status: search.status === "active" || search.status === "suspended" ? search.status : "all",
  } as const;
}
export function formatBalance(amount: number, currency: string) {
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 }).format(amount)} ${currency}`;
}
