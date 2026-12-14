import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { referralListSchema, referralStatsSchema } from "./admin-referrals";

export const getAdminReferrals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      page: z.number().int().min(1).max(100000),
      q: z.string().max(100),
      status: z.enum(["all", "active", "inactive"]),
      commission: z.enum(["all", "none", "pending", "paid"]),
    }),
  )
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_referrals", {
      _page: data.page,
      _query: data.q,
      _status: data.status,
      _commission: data.commission,
    });
    if (error) throw new Error("Referral records could not be loaded or access was denied.");
    return referralListSchema.parse(result);
  });
export const getAdminReferralStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_referral_stats");
    if (error) throw new Error("Referral statistics could not be loaded or access was denied.");
    return referralStatsSchema.parse(result);
  });
