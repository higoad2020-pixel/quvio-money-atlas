import { z } from "zod";

export const adjustmentPaymentSystems = ["USDT BEP20", "USDT TRC20", "BNB", "TRON TRX"] as const;
export const adjustmentAmountSchema = z
  .string()
  .regex(
    /^(?:0|[1-9]\d{0,11})(?:\.\d{1,8})?$/,
    "Enter a positive amount with up to 8 decimal places.",
  )
  .refine((value) => Number(value) > 0, "Amount must be greater than zero.");
export const adjustmentInputSchema = z.object({
  requestId: z.string().uuid(),
  userId: z.string().uuid(),
  action: z.enum(["bonus", "penalty"]),
  amount: adjustmentAmountSchema,
  type: z.string().trim().min(1, "Enter an adjustment type.").max(100),
  paymentSystem: z.enum(adjustmentPaymentSystems),
});
export type AdjustmentInput = z.infer<typeof adjustmentInputSchema>;
export const adjustmentResultSchema = z.object({
  id: z.string().uuid(),
  currency: z.string(),
  balanceAfter: z.number(),
  duplicate: z.boolean(),
});
export const adjustmentHistorySchema = z.array(
  z.object({
    id: z.string(),
    action: z.enum(["bonus", "penalty"]),
    amount: z.number(),
    adjustment_type: z.string(),
    payment_system: z.string(),
    currency: z.string(),
    balance_after: z.number(),
    created_at: z.string(),
  }),
);
export function adjustmentCurrency(system: string) {
  return system === "BNB" ? "BNB" : system === "TRON TRX" ? "TRX" : "USDT";
}
export function adjustmentBalancePreview(
  available: number,
  amount: string,
  action: "bonus" | "penalty",
) {
  const parsed = adjustmentAmountSchema.safeParse(amount);
  if (!parsed.success) return null;
  const value = Number(parsed.data);
  return {
    after: action === "bonus" ? available + value : available - value,
    insufficient: action === "penalty" && value > available,
  };
}
