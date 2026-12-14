import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  depositListSchema,
  transactionListSchema,
  transactionCsv,
  withdrawalListSchema,
} from "./admin-finance";

const listInput = z.object({
  page: z.number().int().min(1).max(100000),
  q: z.string().max(100),
  status: z.string().max(20),
});
const transactionInputSchema = listInput.extend({
  kind: z.enum(["all", "deposit", "withdrawal", "bonus", "penalty"]),
  status: z.enum(["all", "pending", "completed", "rejected"]),
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .or(z.literal("")),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .or(z.literal("")),
  minimum: z.number().nonnegative().optional(),
  maximum: z.number().nonnegative().optional(),
});
function transactionArgs(data: z.infer<typeof transactionInputSchema>, limit: number) {
  return {
    _page: data.page,
    _query: data.q,
    _kind: data.kind,
    _status: data.status,
    _from: data.from,
    _to: data.to,
    _limit: limit,
    ...(data.minimum === undefined ? {} : { _minimum: data.minimum }),
    ...(data.maximum === undefined ? {} : { _maximum: data.maximum }),
  };
}
export const getAdminDeposits = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(listInput)
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_deposits", {
      _page: data.page,
      _query: data.q,
      _status: data.status,
    });
    if (error) throw new Error("Deposits could not be loaded or access was denied.");
    return depositListSchema.parse(result);
  });
export const getAdminWithdrawals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(listInput)
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_withdrawals", {
      _page: data.page,
      _query: data.q,
      _status: data.status,
    });
    if (error) throw new Error("Withdrawals could not be loaded or access was denied.");
    return withdrawalListSchema.parse(result);
  });
export const getAdminTransactions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(transactionInputSchema)
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc(
      "admin_transactions",
      transactionArgs(data, 10),
    );
    if (error) throw new Error("Transactions could not be loaded or access was denied.");
    return transactionListSchema.parse(result);
  });
export const exportAdminTransactions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(transactionInputSchema)
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc(
      "admin_transactions",
      transactionArgs(data, 10000),
    );
    if (error) throw new Error("Transactions could not be exported or access was denied.");
    const parsed = transactionListSchema.parse(result);
    return { csv: transactionCsv(parsed.rows), exported: parsed.rows.length, total: parsed.total };
  });
const reviewInput = z.object({
  id: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  reason: z.string().max(1000).default(""),
});
export const reviewAdminDeposit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(reviewInput)
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("admin_review_deposit", {
      _deposit_id: data.id,
      _decision: data.decision,
      _reason: data.reason,
    });
    if (error) throw new Error(error.message || "The deposit review could not be saved.");
    return { saved: true };
  });
export const reviewAdminWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(reviewInput)
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("admin_review_withdrawal", {
      _withdrawal_id: data.id,
      _decision: data.decision,
      _reason: data.reason,
    });
    if (error) throw new Error(error.message || "The withdrawal review could not be saved.");
    return { saved: true };
  });
export const processAdminWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("admin_process_withdrawal", {
      _withdrawal_id: data.id,
    });
    if (error) throw new Error(error.message || "The withdrawal could not enter processing.");
    return { saved: true };
  });
export const completeAdminWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      reference: z.string().trim().min(3).max(255),
      confirmed: z.literal(true),
    }),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("admin_complete_withdrawal", {
      _withdrawal_id: data.id,
      _payment_reference: data.reference,
    });
    if (error) throw new Error(error.message || "The withdrawal completion could not be saved.");
    return { saved: true };
  });
