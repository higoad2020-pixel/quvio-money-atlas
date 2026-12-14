import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
const mocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  signOut: vi.fn(),
  access: vi.fn(),
  record: vi.fn(),
  navigate: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signInWithPassword: mocks.signIn, signOut: mocks.signOut } },
}));
vi.mock("@/lib/admin.functions", () => ({
  getAdminAccess: mocks.access,
  recordAdminAccess: mocks.record,
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
  useHydrated: () => true,
  Link: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
import { AdminLogin } from "@/components/admin/login";
afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.signIn.mockResolvedValue({ error: null });
  mocks.signOut.mockResolvedValue({ error: null });
  mocks.access.mockResolvedValue({ authorized: true, roles: ["super_admin"] });
  mocks.record.mockResolvedValue({ recorded: true });
});
function submit() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}
    >
      <AdminLogin />
    </QueryClientProvider>,
  );
  fireEvent.change(screen.getByLabelText("Administrator email"), {
    target: { value: "owner@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "testing-password" } });
  fireEvent.click(screen.getByRole("button", { name: "Sign in to administration" }));
}
describe("Administrator login security", () => {
  it("navigates only after the server verifies access and records the session", async () => {
    submit();
    await waitFor(() =>
      expect(mocks.navigate).toHaveBeenCalledWith({ to: "/admin", replace: true }),
    );
    expect(mocks.access).toHaveBeenCalledOnce();
    expect(mocks.record).toHaveBeenCalledOnce();
    expect(mocks.access.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.record.mock.invocationCallOrder[0] ?? 0,
    );
  });
  it("signs out regular customers without recording an administrative session", async () => {
    mocks.access.mockResolvedValue({ authorized: false, roles: [] });
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "does not have administration access",
    );
    expect(mocks.signOut).toHaveBeenCalledOnce();
    expect(mocks.record).not.toHaveBeenCalled();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
  it("does not verify or enter administration after invalid credentials", async () => {
    mocks.signIn.mockResolvedValue({ error: { message: "Invalid" } });
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent("Sign-in failed");
    expect(mocks.access).not.toHaveBeenCalled();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
  it("does not enter administration when audit recording fails", async () => {
    mocks.record.mockRejectedValue(new Error("Administrative session could not be recorded."));
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent("could not be recorded");
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
