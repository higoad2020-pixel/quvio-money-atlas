import { useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "./shared";
import { canActivateVault, money, vaultPlans, vaultPreview, type VaultPlan } from "@/data/demo";

function VaultCard({ plan, onActivate }: { plan: VaultPlan; onActivate: (plan: VaultPlan, amount: number, compound: number) => void }) {
  const [amount, setAmount] = useState(String(plan.minimum));
  const [compound, setCompound] = useState(0);
  const [error, setError] = useState("");
  const preview = vaultPreview(plan, Number(amount), compound);
  const belowMinimum = !canActivateVault(plan, Number(amount));
  const recommended = plan.id === "pro";
  function activate() {
    if (belowMinimum) {
      setError(`Minimum deposit for ${plan.name} is ${money(plan.minimum)} USDT.`);
      return;
    }
    setError("");
    onActivate(plan, Number(amount), compound);
  }
  return (
    <article className={`quvio-vault-card ${recommended ? "is-recommended" : ""}`} aria-label={`${plan.name} vault`}>
      {recommended && <span className="vault-recommended">Recommended</span>}
      <header className="vault-card-heading">
        <h2>{plan.number} · {plan.name}</h2>
        <span>{plan.days} days</span>
      </header>
      <div className="vault-rate"><strong>{plan.rate.toFixed(2)}%</strong><span>/ est. daily</span></div>
      <p className="vault-engine">Min {money(plan.minimum).replace(".00", "")} · {plan.engine}</p>
      <dl className="vault-projections">
        <div><dt>Est. Daily Profit</dt><dd>+{money(preview.daily)}</dd></div>
        <div><dt>{plan.days}-Day Est. Profit</dt><dd className="positive">+{money(preview.profit)}</dd></div>
        <div><dt>Maturity Total</dt><dd className="positive">{money(preview.total)}</dd></div>
      </dl>
      <ul className="vault-features" aria-label="Illustrative strategy features">
        {plan.features.map((feature) => <li key={feature}><Check size={14} aria-hidden="true" /><span>{feature}</span></li>)}
      </ul>
      <div className="vault-controls">
        <div className="vault-control-heading"><label htmlFor={`vault-amount-${plan.id}`}>Deposit Amount</label><span className={belowMinimum ? "vault-invalid" : ""}>Min {money(plan.minimum).replace(".00", "")}{belowMinimum ? " required" : ""}</span></div>
        <div className={`vault-amount ${belowMinimum ? "is-invalid" : ""}`}>
          <span>$</span>
          <input id={`vault-amount-${plan.id}`} aria-label={`${plan.name} deposit amount`} type="number" min={plan.minimum} step={plan.step} value={amount} aria-invalid={belowMinimum} aria-describedby={error ? `vault-error-${plan.id}` : undefined} onChange={(event) => { setAmount(event.target.value); setError(""); }} />
          <span>USDT</span>
        </div>
        <div className="vault-control-heading vault-compound-heading"><label htmlFor={`vault-compound-${plan.id}`}>Compound reinvest</label><span className={compound > 0 ? "positive" : ""}>{compound}%</span></div>
        <input id={`vault-compound-${plan.id}`} aria-label={`${plan.name} auto-compound percentage`} className="vault-compound-slider" type="range" min={0} max={100} step={5} value={compound} aria-valuetext={`${compound}% of daily profit reinvested`} style={{ background: `linear-gradient(to right, var(--primary) ${compound}%, var(--secondary) ${compound}%)` }} onChange={(event) => setCompound(Number(event.target.value))} />
        {error && <p className="investment-activation-error" id={`vault-error-${plan.id}`} role="alert">{error}</p>}
        <Button className="vault-cta" variant={recommended ? "default" : "outline"} onClick={activate}>{plan.action}<ArrowRight size={14} aria-hidden="true" /></Button>
      </div>
    </article>
  );
}

export function VaultCards({ onActivate }: { onActivate: (plan: VaultPlan, amount: number, compound: number) => void }) {
  return (
    <section aria-label="Quantitative Vault Tiers">
      <div className="quvio-vault-grid">{vaultPlans.map((plan) => <VaultCard key={plan.id} plan={plan} onActivate={onActivate} />)}</div>
      <p className="vault-paper-note">Paper preview only. Rates and strategy features are illustrative, not verified performance or connected services. Activation places no real orders and moves no funds.</p>
    </section>
  );
}