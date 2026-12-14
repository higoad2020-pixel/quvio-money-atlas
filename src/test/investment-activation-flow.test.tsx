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
    expect(screen.getByRole("status")).toHaveTextContent("8-day plan");
    expect(screen.getByRole("status")).toHaveTextContent("moves no funds");
  });
  it("updates only the selected vault's projection when its compound share changes", async () => {
    await renderInvestments();
    const starter = within(screen.getByRole("article", { name: "Starter Spot vault" }));
    const pro = within(screen.getByRole("article", { name: "Pro Convergence vault" }));
    expect(starter.getByText("+$4.00")).toBeInTheDocument();
    fireEvent.change(starter.getByRole("slider"), { target: { value: "100" } });
    expect(starter.getByText("+$4.37")).toBeInTheDocument();
    expect(pro.getByText("+$9.60")).toBeInTheDocument();
  });
  it("rejects an amount below the selected tier's minimum", async () => {
    await renderInvestments();
    fireEvent.change(screen.getByLabelText("Starter Spot deposit amount"), { target: { value: "19" } });
    fireEvent.click(screen.getByRole("button", { name: "Activate Starter Vault" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Minimum deposit for Starter Spot is $20.00 USDT");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("keeps the paper position estimate and reinvest setting when switching status views", async () => {
    await renderInvestments();
    fireEvent.click(screen.getByRole("button", { name: "Activate Starter Vault" }));
    const ledger = within(screen.getByRole("region", { name: "Your positions" }));
    const position = within(ledger.getByRole("article", { name: "Starter Spot paper position" }));
    expect(position.getByText("$24.00")).toBeInTheDocument();
    fireEvent.change(position.getByRole("slider", { name: "Compound reinvest" }), { target: { value: "100" } });
    expect(position.getByText("$24.37")).toBeInTheDocument();
    fireEvent.click(ledger.getByRole("link", { name: "Completed 0" }));
    expect(await ledger.findByText("No completed investments")).toBeInTheDocument();
    fireEvent.click(ledger.getByRole("link", { name: "Active 1" }));
    expect(await ledger.findByText("$24.37")).toBeInTheDocument();
    expect(ledger.getByRole("slider", { name: "Compound reinvest" })).toHaveValue("100");
  });
  it("uses the new tier for the position and supports stopping it", async () => {
    await renderInvestments();
    fireEvent.click(screen.getByRole("button", { name: "Activate Pro Vault" }));
    const card = within(screen.getByText("Your positions").closest("section")!);
    expect(card.getByText("Day 1 of 16")).toBeInTheDocument();
    expect(card.getByText("3.00%")).toBeInTheDocument();
    expect(card.getByText("$29.60")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Stop demo bot" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(card.getByText("No active investments")).toBeInTheDocument();
  });
});
