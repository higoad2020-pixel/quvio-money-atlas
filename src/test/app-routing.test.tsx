import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each([
    "/",
    "/admin/login",
    "/admin",
    "/admin/users",
    "/admin/staff",
    "/admin/deposits",
    "/admin/withdrawals",
    "/admin/investments",
    "/admin/plans",
    "/admin/transactions",
    "/admin/referrals",
    "/admin/support",
    "/admin/notifications",
    "/admin/settings",
    "/admin/audit-logs",
    "/overview",
    "/auth",
    "/reset-password",
    "/deposit",
    "/withdraw",
    "/investments",
    "/earnings",
    "/transactions",
    "/referrals",
    "/swap",
    "/scanner",
    "/support",
    "/settings",
  ])("matches a page for %s instead of falling back to not found", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
