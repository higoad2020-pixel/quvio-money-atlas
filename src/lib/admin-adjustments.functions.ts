import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  adjustmentInputSchema,
  adjustmentResultSchema,
  adjustmentHistorySchema,
} from "./admin-adjustments";

export const applyAdminAdjustment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(adjustmentInputSchema)
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_apply_balance_adjustment", {
      _request_id: data.requestId,
      _user_id: data.userId,
      _action: data.action,
      _amount: data.amount,
      _type: data.type,
      _payment_system: data.paymentSystem,
    });
    if (error) throw new Error(error.message || "The adjustment could not be saved.");
    return adjustmentResultSchema.parse(result);
  });

export const getAdminAdjustments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { error: accessError } = await context.supabase.rpc("admin_user_details", {
      _user_id: data.userId,
    });
    if (accessError)
      throw new Error("Adjustment history could not be loaded or access was denied.");
    const { data: rows, error } = await context.supabase
      .from("admin_balance_adjustments")
      .select("id,action,amount,adjustment_type,payment_system,currency,balance_after,created_at")
      .eq("user_id", data.userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error("Adjustment history could not be loaded.");
    return adjustmentHistorySchema.parse(rows);
  });
