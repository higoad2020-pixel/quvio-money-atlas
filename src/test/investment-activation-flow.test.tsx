import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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

describe("Vault activation flow", () => {
  it("activates a paper vault directly without a review popup", async () => {
    await renderInvestments();
    fireEvent.click(screen.getByRole("button", { name: "Activate Starter Vault" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Paper bot active");
    expect(screen.getByRole("status")).toHaveTextContent("15-day plan");
    expect(screen.getByRole("status")).toHaveTextContent("moves no funds");
  });
  it("updates only the selected vault's projection when its compound share changes", async () => {
    await renderInvestments();
    const starter = within(screen.getByRole("article", { name: "Starter Spot vault" }));
    const pro = within(screen.getByRole("article", { name: "Pro Convergence vault" }));
    expect(starter.getByText("+$9.75")).toBeInTheDocument();
    fireEvent.change(starter.getByRole("slider"), { target: { value: "100" } });
    expect(starter.getByText("+$10.21")).toBeInTheDocument();
    expect(pro.getByText("+$862.50")).toBeInTheDocument();
  });
  it("rejects an amount below the selected tier's minimum", async () => {
    await renderInvestments();
    fireEvent.change(screen.getByLabelText("Starter Spot deposit amount"), { target: { value: "99" } });
    fireEvent.click(screen.getByRole("button", { name: "Activate Starter Vault" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Minimum deposit for Starter Spot is $100.00 USDT");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("uses the new tier for the position and supports stopping it", async () => {
    await renderInvestments();
    fireEvent.click(screen.getByRole("button", { name: "Activate Pro Vault" }));
    const card = within(screen.getByText("Your positions").closest("section")!);
    expect(card.getByText("Day 1 of 30")).toBeInTheDocument();
    expect(card.getByText("1.15%")).toBeInTheDocument();
    expect(card.getByText("$3,362.50")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Stop demo bot" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(card.getByText("No active investments")).toBeInTheDocument();
  });
});
