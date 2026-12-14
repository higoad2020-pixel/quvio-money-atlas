import { useEffect, useState } from "react";
import { Link, getRouteApi } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { Panel, PageHeading, Button, EmptyState } from "./shared";
import { vaultPosition, money, type VaultPlan } from "@/data/demo";
import { VaultCards } from "./vault-cards";

const route = getRouteApi("/investments");

type ActivePosition = {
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
    <article className="position-card">
      <div className="position-card-head">
        <span className="position-card-kind">Deposit</span>
        <strong className="financial">{money(position.amount)}</strong>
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
          <strong>{money(data.projected)}</strong>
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
            <span style={{ width: `${data.progress}%` }} />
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
          className="investment-reinvest-slider"
          type="range"
          min={0}
          max={100}
          step={1}
          value={position.reinvest}
          aria-valuetext={`${position.reinvest}% of each day's profit reinvested`}
          onChange={(event) => onReinvestChange(Number(event.target.value))}
        />
      </div>
    </article>
  );
}

export function InvestmentsPage() {
  const search = route.useSearch();
  const tab = search.tab === "completed" ? "completed" : "active";
  const [activeBot, setActiveBot] = useState<ActivePosition | null>(null);
  const navigate = route.useNavigate();
  function activate(plan: VaultPlan, amount: number, reinvest: number) {
    setActiveBot({ plan, amount, reinvest, startedAt: new Date() });
    void navigate({ search: (prev) => ({ ...prev, tab: "active" }), replace: true, resetScroll: false });
  }
  return (
    <div className="investments-page">
      <PageHeading
        title="Activate Bot"
        description="Select investment term, enter the amount and Activate your AI-managed Arbitrage trading bot."
      />
      <VaultCards onActivate={activate} />
      {activeBot && (
        <div className="investment-activation-status" role="status">
          <span><CheckCircle2 size={17} /> Paper bot active</span>
          <strong>{activeBot.plan.name} · {activeBot.plan.days}-day plan · {money(activeBot.amount)} paper principal</strong>
          <p>This session-only preview places no real orders, moves no funds, and creates no real investment position. Estimated profits are not earnings.</p>
          <Button variant="outline" onClick={() => setActiveBot(null)}>Stop demo bot</Button>
        </div>
      )}
      <Panel className="investment-positions">
        <div className="section-heading">
          <h2>Your positions</h2>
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
                <span>{value === "active" && activeBot ? 1 : 0}</span>
              </Link>
            ))}
          </div>
        </div>
        {activeBot && tab === "active" ? (
          <PositionCard
            position={activeBot}
            onReinvestChange={(value) =>
              setActiveBot((current) => (current ? { ...current, reinvest: value } : current))
            }
          />
        ) : (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    {[
                      "Investment",
                      "Principal",
                      "Recorded value",
                      "Start date",
                      "Maturity date",
                      "Status",
                    ].map((label) => (
                      <th key={label}>{label}</th>
                    ))}
                  </tr>
                </thead>
              </table>
            </div>
            <EmptyState
              title={`No ${tab} investments`}
              description="Your positions will appear here once AI Bot activated."
            />
          </>
        )}
      </Panel>
    </div>
  );
}
