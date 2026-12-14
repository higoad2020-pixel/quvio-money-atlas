import { z } from "zod";
import { adminRoles, type AdminRole } from "./admin";

export const depositStatusSchema = z.enum(["pending", "approved", "rejected"]);
export const withdrawalStatusSchema = z.enum([
  "pending",
  "approved",
  "processing",
  "completed",
  "rejected",
]);
export const transactionStatusSchema = z.enum(["pending", "completed", "rejected"]);
export const transactionKindSchema = z.enum(["deposit", "withdrawal", "bonus", "penalty"]);
const userFields = {
  id: z.string(),
  user_id: z.string(),
  username: z.string(),
  email: z.string().nullable(),
  amount: z.number(),
  currency: z.string(),
  payment_method: z.string(),
  admin_reason: z.string().nullable(),
  submitted_at: z.string(),
  reviewed_at: z.string().nullable(),
};
export const depositRowSchema = z.object({
  ...userFields,
  transaction_hash: z.string(),
  status: depositStatusSchema,
});
export const withdrawalRowSchema = z.object({
  ...userFields,
  wallet_address: z.string(),
  payment_reference: z.string().nullable(),
  status: withdrawalStatusSchema,
  processed_at: z.string().nullable(),
  completed_at: z.string().nullable(),
});
export const transactionRowSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  username: z.string(),
  email: z.string().nullable(),
  kind: transactionKindSchema,
  direction: z.enum(["credit", "debit"]),
  amount: z.number(),
  currency: z.string(),
  status: transactionStatusSchema,
  reference_id: z.string(),
  reference_label: z.string(),
  created_at: z.string(),
});
export const depositListSchema = z.object({ total: z.number(), rows: z.array(depositRowSchema) });
export const withdrawalListSchema = z.object({
  total: z.number(),
  rows: z.array(withdrawalRowSchema),
});
export const transactionListSchema = z.object({
  total: z.number(),
  rows: z.array(transactionRowSchema),
});
export type FinancialRow = z.infer<typeof depositRowSchema> | z.infer<typeof withdrawalRowSchema>;
export type FinancialList = { total: number; rows: FinancialRow[] };
export const financialSearchSchema = z.object({
  q: z.string().optional(),
  page: z.number().optional(),
  status: z.string().optional(),
});
export const transactionSearchSchema = financialSearchSchema.extend({
  kind: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  min: z.string().optional(),
  max: z.string().optional(),
});
export function financialInput(search: {
  q?: string | undefined;
  page?: number | undefined;
  status?: string | undefined;
}) {
  return {
    q: (search.q ?? "").slice(0, 100),
    page: Math.max(1, Math.min(100000, Math.trunc(search.page ?? 1) || 1)),
    status: (search.status ?? "all").slice(0, 20),
  };
}
function validDate(value: string | undefined) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
function validAmount(value: string | undefined) {
  if (!value?.trim()) return undefined;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : undefined;
}
export function transactionInput(search: {
  q?: string | undefined;
  page?: number | undefined;
  status?: string | undefined;
  kind?: string | undefined;
  from?: string | undefined;
  to?: string | undefined;
  min?: string | undefined;
  max?: string | undefined;
}) {
  const minimum = validAmount(search.min);
  const maximum = validAmount(search.max);
  const kind: z.infer<typeof transactionKindSchema> | "all" = transactionKindSchema.safeParse(search.kind).success
    ? transactionKindSchema.parse(search.kind)
    : "all";
  const status: "all" | "pending" | "completed" | "rejected" =
    search.status === "pending" || search.status === "completed" || search.status === "rejected"
      ? search.status
      : "all";
  return {
    ...financialInput(search),
    kind,
    status,
    from: validDate(search.from),
    to: validDate(search.to),
    ...(minimum === undefined ? {} : { minimum }),
    ...(maximum === undefined ? {} : { maximum }),
  };
}
export function canManageFinance(roles: readonly AdminRole[]) {
  return roles.some(
    (role) => role === "super_admin" || role === "admin" || role === "finance_manager",
  );
}
export function transactionCsv(rows: z.infer<typeof transactionRowSchema>[]) {
  const escape = (value: string | number | null) =>
    `"${String(value ?? "").replaceAll('"', '""')}"`;
  const header = [
    "Transaction ID",
    "User ID",
    "Username",
    "Email",
    "Type",
    "Direction",
    "Amount",
    "Currency",
    "Status",
    "Reference ID",
    "Reference",
    "Created at",
  ];
  const lines = rows.map((row) =>
    [
      row.id,
      row.user_id,
      row.username,
      row.email,
      row.kind,
      row.direction,
      row.amount,
      row.currency,
      row.status,
      row.reference_id,
      row.reference_label,
      row.created_at,
    ]
      .map(escape)
      .join(","),
  );
  return [header.map(escape).join(","), ...lines].join("\r\n");
}
export { adminRoles };
