import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  Info,
  QrCode,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { demoPortfolio, depositMethods, isDepositAmountValid, money } from "@/data/demo";

function MethodIcon({ symbol, tone }: { symbol: string; tone: string }) {
  return (
    <span className={`deposit-method-icon ${tone}`} aria-hidden="true">
      {symbol === "USDT" ? "₮" : symbol}
    </span>
  );
}

export function DepositPage() {
  const [amount, setAmount] = useState("100");
  const [selectedId, setSelectedId] = useState("bep20-usdt");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [showAmountError, setShowAmountError] = useState(false);
  const selected = depositMethods.find((method) => method.id === selectedId) ?? depositMethods[0]!;
  const amountIsValid = isDepositAmountValid(amount);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [detailsOpen]);

  function showDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowAmountError(!amountIsValid);
    if (amountIsValid) setDetailsOpen(true);
  }

  if (detailsOpen) {
    return (
      <div className="deposit-page">
        <section className="deposit-details-card" aria-labelledby="payment-details-title">
          <div className="deposit-details-heading">
            <div className="deposit-card-title">
              <span className="deposit-title-icon">
                <QrCode size={18} />
              </span>
              <h1 id="payment-details-title">Payment Details</h1>
            </div>
            <div className="deposit-reference-tags">
              <span>#DEMO</span>
              <strong>
                <MethodIcon symbol={selected.symbol} tone={selected.tone} />
                {selected.name}
              </strong>
            </div>
          </div>

          <div className="deposit-details-layout">
            <div className="deposit-details-main">
              <div className="deposit-payment-overview">
                <div className="deposit-qr-placeholder">
                  <span>
                    <QrCode size={62} strokeWidth={1.35} />
                  </span>
                  <strong>QR unavailable</strong>
                  <small>No wallet connected</small>
                </div>
                <div className="deposit-payment-fields">
                  <div className="deposit-summary-grid">
                    <div className="deposit-summary-card mint">
                      <span>PAYMENT METHOD</span>
                      <strong>{selected.name}</strong>
                      <small>{selected.network}</small>
                    </div>
                    <div className="deposit-summary-card accent">
                      <span>DEPOSIT AMOUNT</span>
                      <strong>{money(Number(amount))}</strong>
                      <small>USD preview amount</small>
                    </div>
                  </div>
                  <div className="deposit-address-card">
                    <span>WALLET ADDRESS</span>
                    <div>
                      <strong>No address generated in this demo</strong>
                      <button type="button" disabled aria-label="Copy deposit address">
                        <Copy size={14} /> Copy
                      </button>
                    </div>
                  </div>
                  <div className="deposit-warning" role="note">
                    <AlertTriangle size={16} />
                    <span>
                      Do not send funds. Only use a verified {selected.name} address from a
                      connected provider.
                    </span>
                  </div>
                </div>
              </div>

              <div className="deposit-instructions">
                <h2>HOW TO COMPLETE THE PAYMENT</h2>
                <div className="deposit-instruction-grid">
                  {[
                    [
                      "Use a verified address",
                      "A connected provider supplies the address and QR code.",
                    ],
                    [
                      "Match asset and network",
                      `Send only ${selected.name} using ${selected.network}.`,
                    ],
                    [
                      "Wait for confirmation",
                      "A connected provider confirms receipt before updating a balance.",
                    ],
                  ].map(([title, text], index) => (
                    <div key={title}>
                      <span>{index + 1}</span>
                      <section>
                        <h3>{title}</h3>
                        <p>{text}</p>
                      </section>
                    </div>
                  ))}
                </div>
              </div>

              <div className="deposit-facts">
                <div>
                  <span>NETWORK FEE</span>
                  <strong>Set by provider</strong>
                </div>
                <div>
                  <span>MIN CONFIRMATIONS</span>
                  <strong>Set by provider</strong>
                </div>
                <div>
                  <span>SUPPORT</span>
                  <Link to="/support">Open help center</Link>
                </div>
              </div>

              <button
                type="button"
                className="deposit-back-button"
                onClick={() => setDetailsOpen(false)}
              >
                <ArrowLeft size={15} /> Back
              </button>
            </div>

            <aside className="deposit-status-card">
              <span className="deposit-preview-badge">
                <Info size={12} /> DEMO PREVIEW
              </span>
              <div className="deposit-payment-window">
                <Clock3 size={14} /> No live payment window
              </div>
              <div className="deposit-status-orbit" aria-hidden="true">
                <span />
                <ShieldCheck size={34} />
              </div>
              <h2>Wallet connection required</h2>
              <p>
                A deposit address and payment status appear here only after a provider is connected.
              </p>
              <div className="deposit-progress-list">
                <div className="complete">
                  <CheckCircle2 size={16} /> Details selected
                </div>
                <div>
                  <WalletCards size={16} /> Wallet address
                </div>
                <div>
                  <ShieldCheck size={16} /> Payment verification
                </div>
              </div>
              <button type="button" className="deposit-primary-button" disabled>
                Payment checking unavailable
              </button>
            </aside>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="deposit-page">
      <div className="deposit-intro">
        <div>
          <span className="deposit-eyebrow">TOP UP BALANCE</span>
          <h1>Fund your account</h1>
          <p>Choose an amount and payment system.</p>
        </div>
        <div className="deposit-balance-pill">
          <WalletCards size={14} />
          <span>
            Available demo balance: <strong>{money(demoPortfolio.available)}</strong>
          </span>
        </div>
      </div>

      <form onSubmit={showDetails} noValidate>
        <section className="deposit-fund-card" aria-labelledby="fund-balance-title">
          <div className="deposit-card-title">
            <span className="deposit-title-icon">
              <Sparkles size={17} />
            </span>
            <h2 id="fund-balance-title">Fund Balance</h2>
          </div>
          <label className="deposit-amount-label" htmlFor="deposit-amount">
            DEPOSIT AMOUNT (USD)
          </label>
          <div
            className={`deposit-amount-input ${showAmountError && !amountIsValid ? "invalid" : ""}`}
          >
            <span>$</span>
            <input
              id="deposit-amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={amount}
              aria-describedby={
                showAmountError && !amountIsValid ? "deposit-amount-error" : undefined
              }
              aria-invalid={showAmountError && !amountIsValid}
              onChange={(event) => {
                setAmount(event.target.value);
                setShowAmountError(false);
              }}
            />
          </div>
          {showAmountError && !amountIsValid && (
            <p className="deposit-field-error" id="deposit-amount-error" role="alert">
              Enter an amount greater than zero.
            </p>
          )}
        </section>

        <section className="deposit-methods-card" aria-labelledby="payment-system-title">
          <div className="deposit-card-title">
            <span className="deposit-title-icon">
              <CreditCard size={17} />
            </span>
            <h2 id="payment-system-title">Payment System</h2>
          </div>
          <div
            className="deposit-method-grid"
            role="radiogroup"
            aria-label="Deposit payment system"
          >
            {depositMethods.map((method) => (
              <label
                className={`deposit-method-option ${selectedId === method.id ? "selected" : ""}`}
                key={method.id}
              >
                <input
                  type="radio"
                  name="deposit-method"
                  value={method.id}
                  checked={selectedId === method.id}
                  onChange={() => setSelectedId(method.id)}
                />
                <MethodIcon symbol={method.symbol} tone={method.tone} />
                <span className="deposit-method-copy">
                  <strong>{method.name}</strong>
                  <small>{method.symbol}</small>
                </span>
                <span className="deposit-radio-mark" aria-hidden="true">
                  {selectedId === method.id && <Check size={12} strokeWidth={3} />}
                </span>
              </label>
            ))}
          </div>
          <div className="deposit-network-note">
            <span /> {selected.network}
          </div>
        </section>

        <div className="deposit-form-actions">
          <Link to="/" className="deposit-back-button">
            <ArrowLeft size={15} /> Back
          </Link>
          <button type="submit" className="deposit-primary-button">
            Continue <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
