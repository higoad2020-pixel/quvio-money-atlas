import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TransactionTable } from "@/components/dashboard/shared";
import { demoTransactions } from "@/data/demo";

describe("Transaction details popup", () => {
  it("hides network, shows type, and labels asset as Payment System", () => {
    const withdrawal = demoTransactions.filter((row) => row.type === "Withdrawal");
    const first = withdrawal[0];
    if (!first) throw new Error("expected a demo withdrawal row");
    render(<TransactionTable rows={withdrawal} />);

    fireEvent.click(screen.getByLabelText(`Details for ${first.id}`));

    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toContain("type");
    expect(dialog.textContent).toContain("Withdrawal");
    expect(dialog.textContent).toContain("Payment System");
    expect(dialog.textContent).not.toContain("network");
    expect(dialog.textContent).not.toContain("Ethereum");
  });
});
