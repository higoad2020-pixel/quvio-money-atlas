import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supportSummarySchema } from "./support-summary";
import {
  adminSupportConversationSchema,
  supportAssigneeSchema,
  supportListSchema,
  supportStatusSchema,
} from "./support";

export const getAdminSupportTickets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      page: z.number().int().min(1).max(100000),
      q: z.string().max(100),
      status: z.enum(["all", "open", "pending", "answered", "closed"]),
    }),
  )
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_support_tickets", {
      _page: data.page,
      _query: data.q,
      _status: data.status,
    });
    if (error) throw new Error("Support tickets could not be loaded or access was denied.");
    return supportListSchema.parse(result);
  });
export const getAdminSupportConversation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ ticketId: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_support_conversation", {
      _ticket_id: data.ticketId,
    });
    if (error) throw new Error("The conversation could not be loaded or access was denied.");
    return adminSupportConversationSchema.parse(result);
  });
export const replyAdminSupportTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ ticketId: z.string().uuid(), body: z.string().trim().min(1).max(5000) }),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("admin_reply_ticket", {
      _ticket_id: data.ticketId,
      _body: data.body,
    });
    if (error) throw new Error(error.message || "The support reply could not be saved.");
    return { saved: true };
  });
export const setAdminSupportStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ ticketId: z.string().uuid(), status: supportStatusSchema }))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("admin_set_ticket_status", {
      _ticket_id: data.ticketId,
      _status: data.status,
    });
    if (error) throw new Error(error.message || "The ticket status could not be saved.");
    return { saved: true };
  });
export const assignAdminSupportTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ ticketId: z.string().uuid(), assignee: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("admin_assign_ticket", {
      _ticket_id: data.ticketId,
      _assignee: data.assignee,
    });
    if (error) throw new Error(error.message || "The ticket assignment could not be saved.");
    return { saved: true };
  });
export const getAdminSupportAssignees = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: result, error } = await context.supabase.rpc("admin_support_assignees");
    if (error) throw new Error("Support staff could not be loaded or access was denied.");
    return z.array(supportAssigneeSchema).parse(result);
  });

export const getAdminSupportSummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ ticketId: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    // Existing role-checked RPC verifies access before privileged summary work.
    const { data: result, error } = await context.supabase.rpc("admin_support_conversation", {
      _ticket_id: data.ticketId,
    });
    if (error) throw new Error("Summary access denied or ticket unavailable.");
    const { ticket } = adminSupportConversationSchema.parse(result);
    if (ticket.status !== "closed") {
      const { ensureSupportSummary } = await import("./support-summary.server");
      await ensureSupportSummary(ticket);
    }
    const { data: summary, error: readError } = await context.supabase
      .from("support_ticket_summaries")
      .select("status,summary,generated_at")
      .eq("ticket_id", data.ticketId)
      .maybeSingle();
    if (readError) throw new Error("The AI summary could not be loaded.");
    return summary ? supportSummarySchema.parse(summary) : null;
  });
