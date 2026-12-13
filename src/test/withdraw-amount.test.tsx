import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WithdrawPage } from "@/components/dashboard/pages";

afterEach(cleanup);

describe("Withdrawal amount currency", () => {
  it("keeps USDT amounts and the same demo balance across every payment option", () => {
    render(<WithdrawPage />);
    fireEvent.change(screen.getByLabelText("Wallet address"), {
      target: { value: "demonstration-address" },
    });
    fireEvent.change(screen.getByLabelText("Amount (USD)"), {
      target: { value: "100" },
    });
    for (const name of ["USDT BEP20 USDT", "USDT TRC20 USDT", "BNB BNB", "TRON TRX TRX"]) {
      fireEvent.click(screen.getByRole("radio", { name }));
      const methodName = name.slice(0, name.lastIndexOf(" "));
      expect(screen.getByLabelText("Wallet address")).toHaveAttribute(
        "placeholder",
        `Enter your ${methodName} wallet address`,
      );
      expect(screen.getByLabelText("Amount (USD)")).toHaveValue(100);
      expect(screen.getByRole("button", { name: "Withdraw" })).toBeEnabled();
      fireEvent.click(screen.getByRole("button", { name: "Max" }));
      expect(screen.getByLabelText("Amount (USD)")).toHaveValue(12450);
      fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "100" } });
    }
  });
  it("only enables review at or above the 2 USD minimum", () => {
    render(<WithdrawPage />);
    fireEvent.change(screen.getByLabelText("Wallet address"), {
      target: { value: "demonstration-address" },
    });
    const amount = screen.getByLabelText("Amount (USD)");
    fireEvent.change(amount, { target: { value: "1.99" } });
    expect(screen.getByRole("button", { name: "Withdraw" })).toBeDisabled();
    fireEvent.change(amount, { target: { value: "2" } });
    expect(screen.getByRole("button", { name: "Withdraw" })).toBeEnabled();
  });
  it("processes valid demo input directly without opening a review dialog", () => {
    render(<WithdrawPage />);
    fireEvent.change(screen.getByLabelText("Wallet address"), {
      target: { value: "0x060cbc34A4F504E44Db3b67238F601e9432Ec28c" },
    });
    fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "100" } });
    fireEvent.click(screen.getByRole("button", { name: "Withdraw" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
  it("summarizes the withdrawal below the available balance", () => {
    render(<WithdrawPage />);
    fireEvent.change(screen.getByLabelText("Wallet address"), {
      target: { value: "0x060cbc34A4F504E44Db3b67238F601e9432Ec28c" },
    });
    fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "100" } });
    const summary = screen.getByText("Payment system").closest(".withdraw-summary");
    expect(summary).not.toBeNull();
    const { getByText, getAllByText } = within(summary as HTMLElement);
    expect(getByText("Amount")).toBeInTheDocument();
    expect(getByText("USDT BEP20")).toBeInTheDocument();
    expect(getByText("0.00%")).toBeInTheDocument();
    expect(getByText("You will receive")).toBeInTheDocument();
    expect(getAllByText("$100.00")).toHaveLength(2);
    expect(getByText("0x060cbc34A4F504E44Db3b67238F601e9432Ec28c")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "USDT TRC20 USDT" }));
    expect(getByText("USDT TRC20")).toBeInTheDocument();
  });
});
