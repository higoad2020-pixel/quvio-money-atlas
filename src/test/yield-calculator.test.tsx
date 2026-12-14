import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { YieldCalculator } from "@/components/dashboard/yield-calculator";

afterEach(cleanup);
describe("Paper yield calculator", () => {
  it("starts with auto-compounding off and the $20 minimum allocation", () => {
    render(<YieldCalculator />);
    expect(screen.getByLabelText("Capital Allocation (USD)")).toHaveValue(20);
    expect(screen.getByRole("switch", { name: "Toggle auto-compounding" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });
  it("uses the confirmed tier and updates only for the selected compounding setting", () => {
    render(<YieldCalculator />);
    fireEvent.change(screen.getByLabelText("Capital Allocation (USD)"), { target: { value: "20" } });
    fireEvent.click(screen.getByRole("button", { name: "8 Days Starter Spot" }));
    expect(screen.getByText("Starter Spot (2.50%/day)")).toBeInTheDocument();
    expect(screen.getByText("+$4.00")).toBeInTheDocument();
    expect(screen.getByText("$24.00")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "Toggle auto-compounding" }));
    expect(screen.getByText("+$4.37")).toBeInTheDocument();
    expect(screen.getByText("$24.37")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "Toggle auto-compounding" }));
    expect(screen.getByText("+$4.00")).toBeInTheDocument();
    expect(screen.getByText("$24.00")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "16 Days Pro Convergence" }));
    expect(screen.getByText("$29.60")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "24 Days Institutional Quant" }));
    expect(screen.getByText("$36.80")).toBeInTheDocument();
  });
  it("synchronizes presets and inputs and rejects amounts outside the preview range", () => {
    render(<YieldCalculator />);
    fireEvent.click(screen.getByRole("button", { name: /^\$500$/ }));
    expect(screen.getByLabelText("Capital Allocation (USD)")).toHaveValue(500);
    expect(screen.getByRole("slider", { name: "Capital allocation slider" })).toHaveValue("500");
    for (const value of ["", "19", "250001"]) {
      fireEvent.change(screen.getByLabelText("Capital Allocation (USD)"), { target: { value } });
      expect(screen.getByRole("button", { name: "Preview This Allocation →" })).toBeDisabled();
      expect(screen.getByText("Enter an amount from $20.00 to $250,000.00.")).toBeInTheDocument();
    }
  });
  it("keeps asset selection illustrative and the allocation action paper-only", () => {
    render(<YieldCalculator />);
    fireEvent.click(screen.getByRole("button", { name: /^BNB$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Preview This Allocation →" }));
    expect(screen.getByText(/Paper preview:.*BNB. No orders placed or funds moved./)).toBeInTheDocument();
  });
});
