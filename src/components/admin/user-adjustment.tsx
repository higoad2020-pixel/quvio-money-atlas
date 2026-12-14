import { useState } from "react";
import {
  adjustmentInputSchema,
  adjustmentPaymentSystems,
  adjustmentCurrency,
  adjustmentBalancePreview,
  type AdjustmentInput,
} from "@/lib/admin-adjustments";

export function UserAdjustmentForm({
  userId,
  action,
  busy,
  enabled,
  onSubmit,
  onCancel,
  balances,
  saveError,
}: {
  userId: string;
  action: "bonus" | "penalty";
  busy: boolean;
  enabled: boolean;
  onSubmit: (input: AdjustmentInput) => void;
  onCancel: () => void;
  balances: readonly { currency: string; available: number }[];
  saveError: string;
}) {
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("");
  const [paymentSystem, setPaymentSystem] = useState<string>("");
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState<string | null>(null);
  const currency = adjustmentCurrency(paymentSystem);
  const available = balances.find((balance) => balance.currency === currency)?.available ?? 0;
  const preview = paymentSystem ? adjustmentBalancePreview(available, amount, action) : null;
  const ready = adjustmentInputSchema.safeParse({
    requestId: "00000000-0000-4000-8000-000000000001",
    userId,
    action,
    amount,
    type,
    paymentSystem,
  }).success;
  return (
    <form
      className="admin-adjustment-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (busy || !enabled || preview?.insufficient) return;
        const id = requestId ?? crypto.randomUUID();
        setRequestId(id);
        const parsed = adjustmentInputSchema.safeParse({
          requestId: id,
          userId,
          action,
          amount,
          type,
          paymentSystem,
        });
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message ?? "Check the adjustment details.");
          return;
        }
        setError("");
        onSubmit(parsed.data);
      }}
    >
      <label className="admin-field">
        Amount
        <input
          aria-label="Adjustment amount"
          inputMode="decimal"
          placeholder="0.00"
          value={amount}
          disabled={busy}
          onChange={(event) => {
            setAmount(event.target.value);
            setError("");
            setRequestId(null);
          }}
        />
      </label>
      {paymentSystem && (
        <p className="admin-muted">
          Available: {available.toLocaleString("en-US", { maximumFractionDigits: 8 })} {currency}
          {preview && (
            <>
              {" "}
              · After {action}:{" "}
              {preview.after.toLocaleString("en-US", { maximumFractionDigits: 8 })} {currency}
            </>
          )}
        </p>
      )}
      {preview?.insufficient && (
        <p className="admin-error" role="alert">
          Insufficient available balance. Locked funds cannot be used for a penalty.
        </p>
      )}
      {saveError && (
        <p className="admin-error" role="alert">
          {saveError}
        </p>
      )}
      <label className="admin-field">
        Type
        <input
          aria-label="Adjustment type"
          placeholder="Describe the bonus or penalty"
          maxLength={100}
          value={type}
          disabled={busy}
          onChange={(event) => {
            setType(event.target.value);
            setError("");
            setRequestId(null);
          }}
        />
      </label>
      <label className="admin-field">
        Payment system
        <select
          aria-label="Adjustment payment system"
          value={paymentSystem}
          disabled={busy}
          onChange={(event) => {
            setPaymentSystem(event.target.value);
            setError("");
            setRequestId(null);
          }}
        >
          <option value="">Select payment system</option>
          {adjustmentPaymentSystems.map((system) => (
            <option key={system} value={system}>
              {system}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      <div className="admin-dialog-actions">
        <button type="button" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
        <button
          className={action === "penalty" ? "admin-danger" : "admin-primary"}
          disabled={!enabled || !ready || busy || preview?.insufficient}
        >
          {busy ? "Saving…" : `Confirm ${action}`}
        </button>
      </div>
    </form>
  );
}
