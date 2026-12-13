import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DepositPage } from "@/components/dashboard/pages";

afterEach(cleanup);

describe("Deposit wallet details reveal", () => {
  it("shows the wallet address and QR code only after Continue", () => {
    render(<DepositPage />);

    expect(screen.queryByText("WALLET ADDRESS")).toBeNull();
    expect(screen.queryByText("Demo QR code")).toBeNull();
    expect(screen.getByText("Wallet address and QR code")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Deposit" }));

    expect(screen.getByText("Payment Detail")).toBeInTheDocument();
    expect(screen.queryByText("DEMO PREVIEW")).toBeNull();
    expect(screen.queryByText(/Do not send funds/)).toBeNull();
    expect(screen.getByText("WALLET ADDRESS")).toBeInTheDocument();
    expect(screen.getByText("Demo QR code")).toBeInTheDocument();
    expect(screen.getByText("DEMO-BNBSMARTCHAIN-NOT-A-REAL-ADDRESS")).toBeInTheDocument();
    const sendBox = screen.getByText("Send $100.00 USDT BEP20 to this address.").parentElement!;
    expect(sendBox.className).toBe("deposit-send-box");
    expect(sendBox.querySelector(".deposit-address-card")).toBeNull();
    expect(screen.queryByText("Fund Balance")).toBeNull();
    const summary = screen.getByText("AMOUNT").parentElement!;
    expect(within(summary).getByText("$100.00")).toBeInTheDocument();
    expect(within(summary).getByText("USDT BEP20")).toBeInTheDocument();
    expect(screen.queryByText("Wallet address and QR code")).toBeNull();
  });

  it("keeps the wallet details hidden when the amount is not greater than zero", () => {
    render(<DepositPage />);

    fireEvent.change(screen.getByLabelText("DEPOSIT AMOUNT (USD)"), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Deposit" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter an amount greater than zero.");
    expect(screen.queryByText("WALLET ADDRESS")).toBeNull();
    expect(screen.queryByText("Demo QR code")).toBeNull();
  });

  it("updates the revealed address when a different payment system is chosen", () => {
    render(<DepositPage />);

    fireEvent.click(screen.getByRole("button", { name: "Deposit" }));
    fireEvent.click(screen.getByRole("radio", { name: "USDT TRC20 USDT" }));

    expect(screen.getByText("DEMO-TRON-NOT-A-REAL-ADDRESS")).toBeInTheDocument();
    expect(screen.getByText("Send $100.00 USDT TRC20 to this address.")).toBeInTheDocument();
    const summary = screen.getByText("AMOUNT").parentElement!;
    expect(within(summary).getByText("USDT TRC20")).toBeInTheDocument();
    expect(within(summary).queryByText("USDT BEP20")).toBeNull();
  });
});
