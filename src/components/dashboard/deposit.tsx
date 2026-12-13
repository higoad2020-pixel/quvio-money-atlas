import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDownToLine, ArrowRight, Copy, CreditCard, QrCode } from "lucide-react";
import { demoPortfolio, depositMethods, isDepositAmountValid, money } from "@/data/demo";
import { Panel } from "./shared";
import { MethodIcon, PaymentMethodCards } from "./payment-methods";

export function DepositPage() {
  const [amount, setAmount] = useState("100");
  const [selectedId, setSelectedId] = useState("bep20-usdt");
  const [revealed, setRevealed] = useState(false);
  const [showAmountError, setShowAmountError] = useState(false);
  const sideRef = useRef<HTMLElement>(null);
  const selected = depositMethods.find((method) => method.id === selectedId) ?? depositMethods[0]!;
  const amountIsValid = isDepositAmountValid(amount);

  useEffect(() => {
    if (!revealed) return;
    const side = sideRef.current;
    if (!side || typeof side.scrollIntoView !== "function") return;
    const isMobile = window.matchMedia("(max-width: 977.5px)").matches;
    side.scrollIntoView({ behavior: "smooth", block: isMobile ? "start" : "nearest" });
  }, [revealed]);

  function showDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowAmountError(!amountIsValid);
    if (amountIsValid) setRevealed(true);
  }

  return (
    <div className="deposit-page">
      <div className="deposit-intro">
        <div>
          <span className="deposit-eyebrow">TOP UP BALANCE</span>
          <h1>Fund your account</h1>
          <p>Choose an amount and payment system.</p>
        </div>
        <Panel className="balance-panel deposit-balance-panel">
          <p className="balance-method-label">
            <MethodIcon symbol={selected.symbol} tone={selected.tone} />
            Available demo balance
          </p>
          <strong className="financial">{money(demoPortfolio.available)}</strong>
        </Panel>
      </div>

      <div className="deposit-entry-layout">
        <form onSubmit={showDetails} noValidate>
          <section className="deposit-fund-card">
            <label className="deposit-amount-label" htmlFor="deposit-amount">
              <span className="deposit-title-icon">
                <ArrowDownToLine size={17} />
              </span>
              <span>DEPOSIT AMOUNT</span>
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
              Deposit <ArrowRight size={16} />
            </button>
          </div>
        </form>

        <div className="deposit-entry-col">
          <aside className="deposit-entry-side" aria-label="Deposit payment details" ref={sideRef}>
          {revealed ? (
            <>
              <h2 className="deposit-side-title">Payment Detail</h2>
              <div className="deposit-amount-summary">
                <span>AMOUNT</span>
                <strong>{money(Number(amount))}</strong>
                <small>{selected.name}</small>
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
              <div className="deposit-send-box">
                <p className="deposit-send-note">
                  Send {money(Number(amount))} {selected.name} to this address.
                </p>
              </div>
            </>
          ) : (
            <div className="deposit-side-empty">
              <QrCode size={22} />
              <strong>Wallet address and QR code</strong>
              <small>
                Enter an amount, choose a payment system, then click Deposit to see them here.
              </small>
            </div>
          )}
          </aside>
        </div>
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
    ([[0, 0], [size - 7, 0], [0, size - 7]] as [number, number][]).some(
      ([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7,
    );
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
    <svg
      viewBox={`-1 -1 ${size + 2} ${size + 2}`}
      width={150}
      height={150}
      aria-hidden="true"
      style={{ background: "#fff", borderRadius: 6 }}
    >
      {cells.map(([x, y]) => (
        <rect key={`${x},${y}`} x={x} y={y} width={1} height={1} fill="#0a0a0a" />
      ))}
      {eye(0, 0)}
      {eye(size - 7, 0)}
      {eye(0, size - 7)}
    </svg>
  );
}
