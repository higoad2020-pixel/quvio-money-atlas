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
