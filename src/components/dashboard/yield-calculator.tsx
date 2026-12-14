import { useId, useState } from "react";
import { money, vaultPlans, vaultPreview, canActivateVault } from "@/data/demo";
import { Button } from "./shared";

export function YieldCalculator() {
  const [planId, setPlanId] = useState("institutional");
  const [amount, setAmount] = useState("100000");
  const [compound, setCompound] = useState(true);
  const [rail, setRail] = useState("USDT");
  const [feedback, setFeedback] = useState("");
  const gradientId = useId();
  const plan = vaultPlans.find((item) => item.id === planId) ?? vaultPlans[0];
  const principal = Number(amount);
  const valid = canActivateVault(plan, principal) && principal <= 250000;
  const preview = vaultPreview(plan, valid ? principal : 0, compound ? 100 : 0);
  const points = Array.from({ length: plan.days + 1 }, (_, day) => vaultPreview(plan, valid ? principal : 0, compound ? 100 : 0, day).total);
  const first = points[0] ?? 0;
  const span = Math.max(1, preview.total - first);
  const path = points.map((value, day) => `${day === 0 ? "M" : "L"}${(day / plan.days * 420).toFixed(1)},${(108 - (value - first) / span * 96).toFixed(1)}`).join(" ");
  function changeAmount(value: string) { setAmount(value); setFeedback(""); }
  return (
    <section className="yield-calculator" aria-label="AI Arbitrage Yield Calculator">
      <header className="yield-header">
        <div><span className="yield-eyebrow">Interactive projection</span><h2>AI Arbitrage Yield Calculator</h2></div>
        <div className="yield-tier-label"><span>Active tier:</span><strong>{plan.name} ({plan.rate.toFixed(2)}%/day)</strong></div>
      </header>
      <div className="yield-body">
        <div className="yield-controls">
          <div>
            <div className="yield-amount-heading">
              <label htmlFor="yield-amount">Capital Allocation (USD)</label>
              <div className="yield-amount-input"><span>$</span><input id="yield-amount" type="number" min={plan.minimum} max={250000} step={1} value={amount} aria-invalid={!valid} aria-describedby={!valid ? "yield-amount-error" : undefined} onChange={(event) => changeAmount(event.target.value)} /></div>
            </div>
            <input className="vault-compound-slider" type="range" aria-label="Capital allocation slider" min={plan.minimum} max={250000} step={1} value={Number.isFinite(principal) ? Math.min(250000, Math.max(plan.minimum, principal)) : plan.minimum} onChange={(event) => changeAmount(event.target.value)} style={{ background: `linear-gradient(to right, var(--primary) ${valid ? principal / 250000 * 100 : 0}%, var(--border) ${valid ? principal / 250000 * 100 : 0}%)` }} />
            {!valid && <p className="investment-activation-error" id="yield-amount-error">Enter an amount from {money(plan.minimum)} to $250,000.00.</p>}
            <div className="yield-presets">{[500, 2500, 5000, 25000, 50000].map((value) => <button key={value} type="button" aria-pressed={principal === value} onClick={() => changeAmount(String(value))}>{money(value).replace(".00", "")}</button>)}</div>
          </div>
          <fieldset className="yield-plans"><legend>Strategy Cycle Duration</legend><div>{vaultPlans.map((item) => <button key={item.id} type="button" aria-pressed={plan.id === item.id} onClick={() => { setPlanId(item.id); setFeedback(""); }}><strong>{item.days} Days</strong><span>{item.name}</span></button>)}</div></fieldset>
          <div className="yield-options">
            <fieldset><legend>Settlement Asset</legend><div className="yield-rails">{["USDT", "BNB", "TRX"].map((asset) => <button key={asset} type="button" aria-pressed={rail === asset} onClick={() => { setRail(asset); setFeedback(""); }}>{asset}</button>)}</div></fieldset>
            <div className="yield-compound"><div><strong>Auto-Compound</strong><span>Reinvest daily spreads</span></div><button type="button" role="switch" aria-label="Toggle auto-compounding" aria-checked={compound} onClick={() => { setCompound(!compound); setFeedback(""); }}><span /></button></div>
          </div>
        </div>
        <div className="yield-output">
          <dl className="yield-kpis">
            <div><dt>Est. Daily Yield</dt><dd>{valid ? `+${money(principal * plan.rate / 100)}` : "—"}</dd></div>
            <div><dt>Projected Profit</dt><dd className="positive">{valid ? `+${money(preview.profit)}` : "—"}</dd></div>
            <div><dt>Maturity Value</dt><dd className="positive">{valid ? money(preview.total) : "—"}</dd></div>
          </dl>
          <div className="yield-curve">
            <div><span>DAY 1</span><strong>{compound ? "COMPOUNDING" : "LINEAR"} CURVE · {plan.days} DAYS</strong><span>DAY {plan.days}</span></div>
            <svg viewBox="0 0 420 120" preserveAspectRatio="none" role="img" aria-label={`Illustrative ${compound ? "compounding" : "linear"} projection over ${plan.days} days`}>
              <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary-light)" stopOpacity="0.28" /><stop offset="100%" stopColor="var(--primary-light)" stopOpacity="0" /></linearGradient></defs>
              <path d={`${path} L420,120 L0,120 Z`} fill={`url(#${gradientId})`} />
              <path d={path} fill="none" stroke="var(--primary-light)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="yield-footer"><span>Illustrative simulation · Selected asset <strong>{rail}</strong></span><Button disabled={!valid} onClick={() => setFeedback(`Paper preview: ${money(principal)} · ${plan.name} · ${plan.days} days · ${rail}. No orders placed or funds moved.`)}>Preview This Allocation →</Button></div>
          <p className="yield-note">Daily yield is the first day’s estimate. All amounts are in USD; no token conversion or settlement is performed.</p>
          {feedback && <p className="yield-feedback" aria-live="polite">{feedback}</p>}
        </div>
      </div>
    </section>
  );
}