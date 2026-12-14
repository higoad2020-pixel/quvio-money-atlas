import { cleanup, render } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { afterEach, describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

async function renderOverview() {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/overview"] }),
    context: { queryClient: new QueryClient() },
  });

  await router.load();

  return render(<RouterProvider router={router} />);
}

afterEach(cleanup);

describe("Overview page labels", () => {
  it("drops the demo disclaimers and renames the portfolio and profit labels", async () => {
    await renderOverview();

    const text = document.body.textContent ?? "";

    for (const removed of [
      "DEMO BALANCE",
      "Not a real account balance",
      "Illustrative lifetime deposits",
      "Illustrative lifetime withdrawals",
      "No investment products connected",
      "Your completed positions appear here",
      "Demo workspace · No real funds",
      "Illustrative portfolio",
      "Completed investments",
    ]) {
      expect(text).not.toContain(removed);
    }

    for (const kept of ["Current portfolio", "Total profit", "Total deposits"]) {
      expect(text).toContain(kept);
    }
  });
});
