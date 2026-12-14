import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { collectSummary, summaryInput, summaryInstructions, summaryTicketInput } from "./support-summary";
import type { z } from "zod";

// Only called after customer ownership or support-staff access is verified.
export async function ensureSupportSummary(rawTicket: z.infer<typeof summaryTicketInput>) {
  const ticket = summaryTicketInput.parse(rawTicket);
  const { data: claimed, error } = await supabaseAdmin
    .from("support_ticket_summaries")
    .update({ status: "generating" })
    .eq("ticket_id", ticket.id)
    .eq("status", "pending")
    .select("ticket_id")
    .maybeSingle();
  if (error) throw new Error("Summary storage is unavailable.");
  if (!claimed) return; // Never regenerate ready, failed, or in-flight calls on refresh.
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions: summaryInstructions,
      input: [{ role: "user", content: summaryInput(ticket) }],
    });
    const summary = await collectSummary(stream);
    const { error: saveError } = await supabaseAdmin
      .from("support_ticket_summaries")
      .update({ status: "ready", summary, generated_at: new Date().toISOString() })
      .eq("ticket_id", ticket.id)
      .eq("status", "generating");
    if (saveError) throw new Error("Summary could not be saved.");
  } catch (error) {
    // IDs and codes only: never log the private ticket or generated content.
    if (error instanceof GatewayError) console.warn("Support AI summary unavailable", { code: error.code, ids: error.ids });
    else console.warn("Support AI summary unavailable");
    await supabaseAdmin.from("support_ticket_summaries")
      .update({ status: "unavailable", summary: null })
      .eq("ticket_id", ticket.id).eq("status", "generating");
  }
}