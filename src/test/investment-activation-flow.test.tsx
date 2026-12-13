import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { afterEach, describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

async function renderInvestments() {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/investments"] }),
    context: { queryClient: new QueryClient() },
  });

  await router.load();

  return render(<RouterProvider router={router} />);
}

afterEach(cleanup);

describe("Activate Bot flow", () => {
  it("activates the demo bot directly, without a review popup", async () => {
    await renderInvestments();

    fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "100" } });
    fireEvent.click(screen.getByRole("button", { name: "Activate Bot" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Paper bot active");
    expect(screen.getByRole("status")).toHaveTextContent("8-day plan");
  });

  it("asks for a valid amount instead of activating", async () => {
    await renderInvestments();

    fireEvent.click(screen.getByRole("button", { name: "Activate Bot" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Enter an amount greater than $0");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
