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

describe("Activate Bot flow", () => {
  it("activates the demo bot directly, without a review popup", async () => {
    await renderInvestments();

    fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "100" } });
    fireEvent.click(screen.getByRole("button", { name: "Activate Bot" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Paper bot active");
    expect(screen.getByRole("status")).toHaveTextContent("8-day plan");
  });

  it("lists the investment amount first and labels profit as estimated", async () => {
    await renderInvestments();

    fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "100" } });

    const list = screen.getByText("Investment preview").closest("div")?.querySelector("dl");
    expect(list).not.toBeNull();

    const labels = [...(list?.querySelectorAll("dt") ?? [])].map((dt) => dt.textContent);
    const values = [...(list?.querySelectorAll("dd") ?? [])].map((dd) => dd.textContent);

    expect(labels.slice(0, 2)).toEqual(["Investment amount", "Deposit term"]);
    expect(labels).toContain("Estimated total profit");
    expect(labels).not.toContain("Total profit");
    expect(values[0]).toBe("$100.00");
  });

  it("reinvests the chosen share of daily profit into the preview", async () => {
    await renderInvestments();

    fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "100" } });

    const slider = screen.getByRole("slider", { name: "Compound reinvest" });
    expect((slider as HTMLInputElement).value).toBe("0");

    const values = () => {
      const list = screen.getByText("Investment preview").closest("div")?.querySelector("dl");
      return [...(list?.querySelectorAll("dd") ?? [])].map((dd) => dd.textContent);
    };

    expect(values()[4]).toBe("$20.00");

    fireEvent.change(slider, { target: { value: "100" } });

    expect((slider as HTMLInputElement).value).toBe("100");
    expect(values()[0]).toBe("$100.00");
    expect(values()[4]).toBe("$21.84");
  });

  it("asks for a valid amount instead of activating", async () => {
    await renderInvestments();

    fireEvent.click(screen.getByRole("button", { name: "Activate Bot" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Enter an amount greater than $0");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows the position card in Your positions after activation", async () => {
    await renderInvestments();

    fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "100" } });
    fireEvent.click(screen.getByRole("button", { name: "Activate Bot" }));

    const card = within(screen.getByText("Your positions").closest("section")!);
    expect(card.getByText("Day 1 of 8")).toBeInTheDocument();
    expect(card.getByText("7 days left · 13%")).toBeInTheDocument();
    expect(card.getByText("$120.00")).toBeInTheDocument();
    expect(card.queryByText("No active investments")).not.toBeInTheDocument();
  });

  it("raises the position's projected total when the compound share changes", async () => {
    await renderInvestments();

    fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "100" } });
    fireEvent.click(screen.getByRole("button", { name: "Activate Bot" }));

    const card = within(screen.getByText("Your positions").closest("section")!);
    expect(card.getByText("$120.00")).toBeInTheDocument();

    fireEvent.change(card.getByLabelText("Compound reinvest for this position"), {
      target: { value: "100" },
    });

    expect(card.getByText("$121.84")).toBeInTheDocument();
  });
});
