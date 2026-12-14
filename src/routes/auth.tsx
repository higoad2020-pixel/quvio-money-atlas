import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/auth/account-page";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: "signup" | "signin" | "forgot" } => ({ mode: s["mode"] === "signup" ? "signup" : s["mode"] === "forgot" ? "forgot" : "signin" }),
  head: () => pageHead("Account access"),
  component: () => <AccountPage mode={Route.useSearch().mode ?? "signin"} />,
});
