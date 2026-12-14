import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ stream: vi.fn(), claim: vi.fn(), save: vi.fn(), updates: [] as unknown[] }));
vi.mock("@lovable.dev/ai-gateway", () => ({ GatewayError: class extends Error {}, streamResponse: mocks.stream }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ update: (value: unknown) => {
    mocks.updates.push(value);
    const chain = { eq: () => chain, select: () => chain, maybeSingle: mocks.claim, then: (resolve: (value: unknown) => unknown) => Promise.resolve(mocks.save()).then(resolve) };
    return chain;
  } }) },
}));
import { ensureSupportSummary } from "@/lib/support-summary.server";
const ticket = { id: "75f3c97c-9d14-45c3-b934-6fdb5e0f7e99", subject: "Sign-in issue", description: "Mobile sign-in is failing." };
beforeEach(() => { vi.clearAllMocks(); mocks.updates.length = 0; mocks.save.mockReturnValue({ error: null }); });
describe("Summary generation lifecycle", () => {
  it("does not call AI again for ready, unavailable, or in-flight summaries", async () => {
    mocks.claim.mockResolvedValue({ data: null, error: null });
    await ensureSupportSummary(ticket);
    expect(mocks.stream).not.toHaveBeenCalled();
  });
  it("saves the completed summary after claiming a pending ticket", async () => {
    mocks.claim.mockResolvedValue({ data: { ticket_id: ticket.id }, error: null });
    mocks.stream.mockResolvedValue((async function* () { yield { type: "response.output_text.delta", delta: "Customer reports mobile sign-in failure." }; yield { type: "response.completed" }; })());
    await ensureSupportSummary(ticket);
    expect(mocks.stream).toHaveBeenCalledTimes(1);
    expect(mocks.updates).toContainEqual(expect.objectContaining({ status: "ready", summary: "Customer reports mobile sign-in failure." }));
  });
  it("marks a failed generation unavailable without replaying AI", async () => {
    mocks.claim.mockResolvedValue({ data: { ticket_id: ticket.id }, error: null });
    mocks.stream.mockRejectedValue(new Error("Test failure"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await ensureSupportSummary(ticket);
    expect(mocks.stream).toHaveBeenCalledTimes(1);
    expect(mocks.updates).toContainEqual({ status: "unavailable", summary: null });
    warn.mockRestore();
  });
});