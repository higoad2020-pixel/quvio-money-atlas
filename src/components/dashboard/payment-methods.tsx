import { Check } from "lucide-react";
import { depositMethods } from "@/data/demo";
import usdtLogo from "@/assets/usdt.svg.asset.json";
import trxLogo from "@/assets/trx.svg.asset.json";
import bnbLogo from "@/assets/bnb.svg.asset.json";

export function MethodIcon({ symbol, tone }: { symbol: string; tone: string }) {
  const logo = symbol === "USDT" ? usdtLogo : symbol === "BNB" ? bnbLogo : trxLogo;
  return (
    <img className={`deposit-method-icon ${tone}`} src={logo.url} alt="" width={32} height={32} />
  );
}

export function PaymentMethodCards({
  value,
  onChange,
  name,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  name: string;
  label: string;
}) {
  const selected = depositMethods.find((method) => method.id === value) ?? depositMethods[0]!;
  return (
    <>
      <div className="deposit-method-grid" role="radiogroup" aria-label={label}>
        {depositMethods.map((method) => (
          <label
            className={`deposit-method-option ${value === method.id ? "selected" : ""}`}
            key={method.id}
          >
            <input
              type="radio"
              name={name}
              value={method.id}
              checked={value === method.id}
              onChange={() => onChange(method.id)}
            />
            <MethodIcon symbol={method.symbol} tone={method.tone} />
            <span className="deposit-method-copy">
              <strong>{method.name}</strong>
              <small>{method.symbol}</small>
            </span>
            <span className="deposit-radio-mark" aria-hidden="true">
              {value === method.id && <Check size={12} strokeWidth={3} />}
            </span>
          </label>
        ))}
      </div>
      <div className="deposit-network-note">
        <span /> {selected.network}
      </div>
    </>
  );
}
