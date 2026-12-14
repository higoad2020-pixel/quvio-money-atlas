import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { mySupportConversationSchema, mySupportTicketSchema } from "./support";

export const getMySupportTickets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data, error } = await context.supabase
      .from("support_tickets")
      .select(
        "id,user_id,subject,description,status,assigned_to,created_at,last_reply_at,closed_at",
      )
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error("Your support tickets could not be loaded.");
    return z.array(mySupportTicketSchema).parse(data ?? []);
  });
export const getMySupportConversation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ ticketId: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data: ticket, error } = await context.supabase
      .from("support_tickets")
      .select(
        "id,user_id,subject,description,status,assigned_to,created_at,last_reply_at,closed_at",
      )
      .eq("id", data.ticketId)
      .single();
    if (error) throw new Error("This conversation is unavailable.");
    const { data: messages, error: messageError } = await context.supabase
      .from("support_messages")
      .select("id,author_id,author_role,body,created_at")
      .eq("ticket_id", data.ticketId)
      .order("created_at", { ascending: true })
      .limit(200);
    if (messageError) throw new Error("The conversation replies could not be loaded.");
    return mySupportConversationSchema.parse({ ticket, messages: messages ?? [] });
  });
export const createMySupportTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      subject: z.string().trim().min(3).max(200),
      description: z.string().trim().min(3).max(5000),
    }),
  )
  .handler(async ({ context, data }) => {
    const { data: ticket, error } = await context.supabase
      .from("support_tickets")
      .insert({ user_id: context.userId, subject: data.subject, description: data.description })
      .select(
        "id,user_id,subject,description,status,assigned_to,created_at,last_reply_at,closed_at",
      )
      .single();
    if (error) throw new Error("Your ticket could not be created. Your account may be suspended.");
    const saved = mySupportTicketSchema.parse(ticket);
    try {
      const { ensureSupportSummary } = await import("./support-summary.server");
      await ensureSupportSummary(saved);
    } catch {
      // The customer's ticket remains saved even if summary storage is unavailable.
      console.warn("Support ticket saved; AI summary unavailable");
    }
    return saved;
  });
export const replyMySupportTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ ticketId: z.string().uuid(), body: z.string().trim().min(1).max(5000) }),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("support_messages").insert({
      ticket_id: data.ticketId,
      author_id: context.userId,
      author_role: "customer",
      body: data.body,
    });
    if (error)
      throw new Error(
        "Your reply could not be sent. The ticket may be closed or your account suspended.",
      );
    return { saved: true };
  });
