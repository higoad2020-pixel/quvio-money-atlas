import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  ArrowRight,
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
import { MethodIcon, PaymentMethodCards } from "./payment-methods";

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
                  <div className="deposit-warning" role="note">
                    <AlertTriangle size={16} />
                    <span>
                      Do not send funds. Only use a verified {selected.name} address from Paykassa
                      once it is connected.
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
                      "Paykassa will supply the address and QR code once it is connected.",
                    ],
                    [
                      "Match asset and network",
                      `Send only ${selected.name} using ${selected.network}.`,
                    ],
                    [
                      "Wait for confirmation",
                      "Paykassa will confirm receipt before updating a balance.",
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

            </div>

            <aside className="deposit-status-card">
              <span className="deposit-preview-badge">
                <Info size={12} /> DEMO PREVIEW
              </span>
              <div className="deposit-payment-window">
                <Clock3 size={14} /> No live payment window
              </div>
                <div className="deposit-qr-placeholder">
                  <DemoQr seed={selected.symbol + selected.network} />
                  <strong>Demo QR code</strong>
                  <small>Not scannable · for preview only</small>
                </div>
                  <div className="deposit-address-card">
                    <span>WALLET ADDRESS</span>
                    <div>
                      <strong className="deposit-demo-address">
                        DEMO-{selected.network.replace(/\W/g, "").toUpperCase()}-NOT-A-REAL-ADDRESS
                      </strong>
                      <button type="button" disabled aria-label="Copy deposit address">
                        <Copy size={14} /> Copy
                      </button>
                    </div>
                  </div>
              <h2>Paykassa connection required</h2>
              <p>
                A deposit address and payment status appear here only after Paykassa is connected.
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

      <div className="deposit-entry-layout">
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
          <PaymentMethodCards
            value={selectedId}
            onChange={setSelectedId}
            name="deposit-method"
            label="Deposit payment system"
          />
        </section>

        <div className="deposit-form-actions">
          <button type="submit" className="deposit-primary-button">
            Continue <ArrowRight size={16} />
          </button>
        </div>
      </form>
      <aside className="deposit-entry-side" aria-label="Demo deposit address">
        <div className="deposit-qr-placeholder">
          <DemoQr seed={selected.symbol + selected.network} />
          <strong>Demo QR code</strong>
          <small>Not scannable · for preview only</small>
        </div>
        <div className="deposit-address-card">
          <span>WALLET ADDRESS</span>
          <div>
            <strong className="deposit-demo-address">
              DEMO-{selected.network.replace(/\W/g, "").toUpperCase()}-NOT-A-REAL-ADDRESS
            </strong>
            <button type="button" disabled aria-label="Copy deposit address">
              <Copy size={14} /> Copy
            </button>
          </div>
        </div>
      </aside>
      </div>
    </div>
  );
}

function DemoQr({ seed }: { seed: string }) {
  const size = 21;
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const cells: [number, number][] = [];
  const finder = (x: number, y: number) =>
    ([[0, 0], [size - 7, 0], [0, size - 7]] as [number, number][]).some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      if (finder(x, y)) continue;
      h = (h * 1103515245 + 12345) >>> 0;
      if ((h >>> 16) & 1) cells.push([x, y]);
    }
  const eye = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} fill="#0a0a0a" />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill="#0a0a0a" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${size + 2} ${size + 2}`} width={150} height={150} aria-hidden="true" style={{ background: "#fff", borderRadius: 6 }}>
      {cells.map(([x, y]) => <rect key={`${x},${y}`} x={x} y={y} width={1} height={1} fill="#0a0a0a" />)}
      {eye(0, 0)}{eye(size - 7, 0)}{eye(0, size - 7)}
    </svg>
  );
}
