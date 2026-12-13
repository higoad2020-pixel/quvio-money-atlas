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
    fireEvent.change(screen.getByLabelText("Amount (USDT)"), {
      target: { value: "100" },
    });
    for (const name of ["USDT BEP20 USDT", "USDT TRC20 USDT", "BNB BNB", "TRON TRX TRX"]) {
      fireEvent.click(screen.getByRole("radio", { name }));
      expect(screen.getByLabelText("Amount (USDT)")).toHaveValue(100);
      expect(screen.getByText("97.50 USDT")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Review withdrawal" })).toBeEnabled();
      fireEvent.click(screen.getByRole("button", { name: "Max" }));
      expect(screen.getByLabelText("Amount (USDT)")).toHaveValue(12450);
      fireEvent.change(screen.getByLabelText("Amount (USDT)"), { target: { value: "100" } });
    }
  });
});