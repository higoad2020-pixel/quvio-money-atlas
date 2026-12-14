import { z } from "zod";
import type { AdminRole } from "./admin";

export const supportStatusSchema = z.enum(["open", "pending", "answered", "closed"]);
export const supportMessageSchema = z.object({
  id: z.string(),
  author_id: z.string(),
  author_role: z.enum(["customer", "admin"]),
  body: z.string(),
  created_at: z.string(),
  author_username: z.string().optional(),
});
export const mySupportTicketSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  subject: z.string(),
  description: z.string(),
  status: supportStatusSchema,
  assigned_to: z.string().nullable(),
  created_at: z.string(),
  last_reply_at: z.string().nullable(),
  closed_at: z.string().nullable(),
});
export const adminSupportTicketSchema = mySupportTicketSchema.extend({
  username: z.string(),
  email: z.string().nullable(),
  assigned_username: z.string(),
});
export const supportListSchema = z.object({
  total: z.number(),
  rows: z.array(adminSupportTicketSchema),
});
export const mySupportConversationSchema = z.object({
  ticket: mySupportTicketSchema,
  messages: z.array(supportMessageSchema),
});
export const adminSupportConversationSchema = z.object({
  ticket: adminSupportTicketSchema,
  messages: z.array(supportMessageSchema),
});
export const supportAssigneeSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().nullable(),
});
export const supportSearchSchema = z.object({
  q: z.string().optional(),
  page: z.number().optional(),
  status: z.string().optional(),
});
export function supportInput(search: {
  q?: string | undefined;
  page?: number | undefined;
  status?: string | undefined;
}) {
  const status: "all" | "open" | "pending" | "answered" | "closed" =
    search.status === "open" ||
    search.status === "pending" ||
    search.status === "answered" ||
    search.status === "closed"
      ? search.status
      : "all";
  return {
    q: (search.q ?? "").slice(0, 100),
    page: Math.max(1, Math.min(100000, Math.trunc(search.page ?? 1) || 1)),
    status,
  };
}
export function canManageSupport(roles: readonly AdminRole[]) {
  return roles.some(
    (role) => role === "super_admin" || role === "admin" || role === "support_manager",
  );
}
