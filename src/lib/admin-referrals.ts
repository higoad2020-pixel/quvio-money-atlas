import { z } from "zod";

export const referralRowSchema = z.object({
  id: z.string(),
  referrer_id: z.string(),
  referred_user_id: z.string(),
  status: z.enum(["active", "inactive"]),
  registered_at: z.string(),
  commission_amount: z.number(),
  commission_status: z.enum(["none", "pending", "paid"]),
  referrer_username: z.string(),
  referrer_email: z.string().nullable(),
  referrer_code: z.string().nullable(),
  referred_username: z.string(),
  referred_email: z.string().nullable(),
  referred_code: z.string().nullable(),
});
export const referralListSchema = z.object({ total: z.number(), rows: z.array(referralRowSchema) });
export const referralStatsSchema = z.object({
  totalReferrals: z.number(),
  referralRegistrations: z.number(),
  activeReferrals: z.number(),
  commissionTracked: z.boolean(),
  commissionTotal: z.number(),
  pendingCommissionTotal: z.number(),
});
export const referralSearchSchema = z.object({
  q: z.string().optional(),
  page: z.number().optional(),
  status: z.string().optional(),
  commission: z.string().optional(),
});
export function referralInput(search: {
  q?: string | undefined;
  page?: number | undefined;
  status?: string | undefined;
  commission?: string | undefined;
}) {
  const status: "all" | "active" | "inactive" =
    search.status === "active" || search.status === "inactive" ? search.status : "all";
  const commission: "all" | "none" | "pending" | "paid" =
    search.commission === "none" || search.commission === "pending" || search.commission === "paid"
      ? search.commission
      : "all";
  return {
    q: (search.q ?? "").slice(0, 100),
    page: Math.max(1, Math.min(100000, Math.trunc(search.page ?? 1) || 1)),
    status,
    commission,
  };
}
