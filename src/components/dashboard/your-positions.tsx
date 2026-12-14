import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { vaultPosition, money, type VaultPlan } from "@/data/demo";

export type ActivePosition = {
  amount: number;
  plan: VaultPlan;
  startedAt: Date;
  reinvest: number;
};

const countdownFormat = (totalSeconds: number) => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(totalSeconds / 3600))}:${pad(Math.floor((totalSeconds % 3600) / 60))}:${pad(totalSeconds % 60)}`;
};

function PositionCard({
  position,
  onReinvestChange,
}: {
  position: ActivePosition;
  onReinvestChange: (value: number) => void;
}) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const data = vaultPosition(
    position.plan,
    position.amount,
    position.startedAt,
    position.reinvest,
    now,
  );
  const rate = position.plan.rate;
  const rateLabel =
    rate === null
      ? "—"
      : `${new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 5 }).format(rate)}%`;
  const secondsLeft = Math.max(
    0,
    Math.floor((data.nextAccrualAt.getTime() - now.getTime()) / 1000),
  );
  const openedLabel = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(position.startedAt);
  return (
    <article className="position-card" aria-label={`${position.plan.name} paper position`}>
      <div className="position-card-head">
        <div className="position-tier-tags">
          <span className="position-tier">{position.plan.number} · {position.plan.name}</span>
          <span className="position-running"><span /> Paper active</span>
        </div>
        <div className="position-deposit">
          <span className="position-card-kind">Deposit</span>
          <strong className="financial">{money(position.amount)}</strong>
        </div>
      </div>

      <div className="position-tiles">
        <div className="position-tile">
          <span>% Daily</span>
          <strong>{rateLabel}</strong>
        </div>
        <div className="position-tile">
          <span>Term</span>
          <strong>{position.plan.days} days</strong>
        </div>
        <div className="position-tile">
          <span>Earned</span>
          <strong className="positive">{money(data.earned)}</strong>
        </div>
        <div className="position-tile">
          <span>Projected</span>
          <strong className="positive">{money(data.projected)}</strong>
        </div>
      </div>

      <div className="position-progress">
        <div className="position-progress-labels">
          <span>
            Day {data.day} of {data.days}
          </span>
          <span>
            {data.daysLeft} days left · {Math.round(data.progress)}%
          </span>
        </div>
        <div className="position-progress-track">
          <span style={{ width: `${data.progress}%` }} />
        </div>
      </div>

      <div className="position-foot">
        <div className="position-foot-main">
          <div className="position-foot-cell">
            <span>Opened</span>
            <strong>{openedLabel}</strong>
          </div>
          <div className="position-foot-cell position-foot-cell--end">
            <span>Next accrual</span>
            <strong>
              in {countdownFormat(secondsLeft)} <em className="positive">+{money(data.nextAccrual)}</em>
            </strong>
          </div>
          <div className="position-mini-track">
            <span style={{ width: `${Math.min(100, Math.max(0, (86400 - secondsLeft) / 86400 * 100))}%` }} />
          </div>
        </div>
      </div>

      <div className="investment-reinvest position-reinvest">
        <div className="investment-reinvest-heading">
          <label htmlFor="position-reinvest">Compound reinvest</label>
          <span className="financial">{position.reinvest}%</span>
        </div>
        <input
          id="position-reinvest"
          className="vault-compound-slider"
          style={{ background: `linear-gradient(to right, var(--primary) 0%, var(--primary-light) ${position.reinvest}%, var(--border) ${position.reinvest}%, var(--border) 100%)` }}
          type="range"
          min={0}
          max={100}
          step={5}
          value={position.reinvest}
          aria-valuetext={`${position.reinvest}% of each day's profit reinvested`}
          onChange={(event) => onReinvestChange(Number(event.target.value))}
        />
      </div>
    </article>
  );
}

export function YourPositions({ position, tab, onReinvestChange }: {
  position: ActivePosition | null;
  tab: "active" | "completed";
  onReinvestChange: (value: number) => void;
}) {
  return (
      <section className="investment-positions positions-ledger" aria-label="Your positions">
        <div className="section-heading">
          <div className="positions-ledger-title"><h2>Your positions</h2><span className="positions-ledger-badge"><span /> PAPER VAULT LEDGER</span></div>
          <div className="segmented">
            {["active", "completed"].map((value) => (
              <Link
                key={value}
                to="/investments"
                search={(prev) => ({ ...prev, tab: value })}
                resetScroll={false}
                className={tab === value ? "active" : ""}
                aria-current={tab === value ? "page" : undefined}
              >
                {value === "active" ? "Active" : "Completed"}{" "}
                <span>{value === "active" && position ? 1 : 0}</span>
              </Link>
            ))}
          </div>
        </div>
        {position && tab === "active" ? (
          <PositionCard
            position={position}
            onReinvestChange={onReinvestChange}
          />
        ) : (
          <div className="positions-ledger-empty">
            <p>No {tab} investments</p>
            <span>{tab === "active" ? "Activate a vault tier to open a paper position." : "No completed paper positions in this session."}</span>
          </div>
        )}
      </section>
  );
}
