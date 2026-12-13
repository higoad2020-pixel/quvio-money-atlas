import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
      expect(screen.getByText("100.00 USDT")).toBeInTheDocument();
      expect(screen.getByText("0.00 USDT")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Review withdrawal" })).toBeEnabled();
      fireEvent.click(screen.getByRole("button", { name: "Max" }));
      expect(screen.getByLabelText("Amount (USD)")).toHaveValue(12450);
      fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "100" } });
    }
  });
  it("only enables review at or above the 1 USDT minimum", () => {
    render(<WithdrawPage />);
    fireEvent.change(screen.getByLabelText("Wallet address"), {
      target: { value: "demonstration-address" },
    });
    const amount = screen.getByLabelText("Amount (USD)");
    fireEvent.change(amount, { target: { value: "0.99" } });
    expect(screen.getByRole("button", { name: "Review withdrawal" })).toBeDisabled();
    fireEvent.change(amount, { target: { value: "1" } });
    expect(screen.getByRole("button", { name: "Review withdrawal" })).toBeEnabled();
  });
});
