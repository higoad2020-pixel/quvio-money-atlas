import { useEffect, useState } from "react";
import { Link, getRouteApi } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { Panel, PageHeading, Button, EmptyState } from "./shared";
import {
  canActivateInvestmentPreview,
  demoPortfolio,
  depositMethods,
  investmentTerms,
  investmentPreview,
  investmentPosition,
  investmentDailyRate,
  isInvestmentDuration,
  money,
} from "@/data/demo";
import { MethodIcon } from "./payment-methods";

const route = getRouteApi("/investments");

type ActivePosition = {
  amount: number;
  term: string;
  startedAt: Date;
  reinvest: number;
};

function InvestmentBalance({ className }: { className: string }) {
  return (
    <Panel className={`balance-panel ${className}`}>
      <p className="balance-method-label">
        <MethodIcon symbol="USDT" tone="tether" />
        Available demo balance
      </p>
      <strong className="financial">{money(demoPortfolio.available)}</strong>
    </Panel>
  );
}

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

  const data = investmentPosition(
    position.amount,
    position.term,
    position.startedAt,
    position.reinvest / 100,
    now,
  );
  const rate = investmentDailyRate(position.term);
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
  const reinvestOptions = [...new Set([0, 25, 50, 75, 100, position.reinvest])].sort(
    (a, b) => a - b,
  );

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
          <strong>{position.term}d</strong>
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
            <div className="position-mini-track">
              <span style={{ width: `${data.progress}%` }} />
            </div>
          </div>
          <div className="position-foot-cell">
            <span>Next accrual</span>
            <strong>
              in {countdownFormat(secondsLeft)} <em className="positive">+{money(data.nextAccrual)}</em>
            </strong>
          </div>
        </div>
        <div className="position-foot-compound">
          <div>
            <span>Compound</span>
            <p>Share of daily profit reinvested into the deposit</p>
          </div>
          <select
            aria-label="Compound reinvest for this position"
            value={position.reinvest}
            onChange={(event) => onReinvestChange(Number(event.target.value))}
          >
            {reinvestOptions.map((value) => (
              <option key={value} value={value}>
                {value} %
              </option>
            ))}
          </select>
        </div>
      </div>
    </article>
  );
}

export function InvestmentsPage() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const term = search.term && isInvestmentDuration(search.term) ? search.term : "8";
  const [daysInput, setDaysInput] = useState(term);
  useEffect(() => setDaysInput(term), [term]);
  const daysValid = isInvestmentDuration(daysInput);
  const dailyRate = investmentDailyRate(term);
  const rateAvailable = dailyRate !== null;
  const rateLabel = dailyRate === null ? "Not specified" : `${new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 5 }).format(dailyRate)}% daily`;
  const tab = search.tab === "completed" ? "completed" : "active";
  const [amount, setAmount] = useState("");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [reinvest, setReinvest] = useState(0);
  const [activationError, setActivationError] = useState("");
  const [activeBot, setActiveBot] = useState<ActivePosition | null>(null);
  useEffect(() => setStartDate(new Date()), []);
  const preview = startDate
    ? investmentPreview(Number(amount), term, startDate, reinvest / 100)
    : null;
  const canActivate = Boolean(
    daysValid && preview?.valid && canActivateInvestmentPreview(preview.principal, demoPortfolio.available),
  );
  const planEndDate = preview && Number.isFinite(preview.endDate.getTime())
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(preview.endDate)
    : "—";
  const ratePercent =
    dailyRate === null
      ? "—"
      : `${new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 5 }).format(dailyRate)}%`;
  const paymentSystem = depositMethods[0]!.name;
  const previewRows: [string, string][] = [
    ["Investment amount", preview?.valid ? money(preview.principal) : "—"],
    ["Deposit term", `${term} days`],
    ["Daily profit", ratePercent],
    ["Daily accrual", preview?.valid ? money(preview.dailyProfit) : "—"],
    ["Estimated total profit", preview?.valid ? money(preview.totalProfit) : "—"],
    [
      "Total including principal",
      preview?.valid ? money(preview.principal + preview.totalProfit) : "—",
    ],
    ["Payment System", paymentSystem],
    ["Plan end date", planEndDate],
  ];

  function requestActivation() {
    if (!daysValid || !rateAvailable) return;
    if (!canActivate) {
      setActivationError(
        `Enter an amount greater than $0 and no more than ${money(demoPortfolio.available)}.`,
      );
      return;
    }
    setActivationError("");
    if (preview) {
      setActiveBot({
        amount: preview.principal,
        term,
        startedAt: new Date(),
        reinvest,
      });
    }
  }

  function resetActivation() {
    setActiveBot(null);
    setActivationError("");
  }

  function selectDays(days: string) {
    setDaysInput(days);
    resetActivation();
    if (isInvestmentDuration(days)) {
      void navigate({ search: (prev) => ({ ...prev, term: days }), replace: true, resetScroll: false });
    }
  }

  return (
    <div className="investments-page">
      <PageHeading
        title="Activate Bot"
        description="Select investment term, enter the amount and Activate your AI-managed Arbitrage trading bot."
      />
      <div className="investment-workspace">
        <Panel className="investment-builder">
          <div className="investment-builder-heading">
            <div>
              <span className="eyebrow">YOUR NEXT CHAPTER</span>
              <h2>A plan for your capital.</h2>
              <p>Explore an investment term and amount before you commit.</p>
            </div>
          </div>
          <div className="investment-term-heading">
            <h3><label htmlFor="investment-days">Investment term</label></h3>
          </div>
          <div className="investment-days-input">
            <input
              id="investment-days"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={daysInput}
              aria-invalid={!daysValid}
              aria-describedby="investment-days-hint"
              onChange={(event) => selectDays(event.target.value)}
            />
            <span>days</span>
          </div>
          <input
            className="investment-days-slider"
            type="range"
            min={8}
            max={Math.max(32, Number(term))}
            step={1}
            value={Number(term)}
            aria-label="Select investment days"
            aria-valuetext={`${term} days`}
            onChange={(event) => selectDays(event.target.value)}
          />
          <p id="investment-days-hint" className={`investment-days-hint ${!daysValid ? "is-invalid" : ""}`}>
            {!daysValid ? "Enter a whole number of days greater than zero." : !rateAvailable ? "Daily rates are available for 8–32 days. Choose within this range for profit estimates and demo activation." : `Daily rate: ${rateLabel}. Choose days or quick-select a plan below.`}
          </p>
          <div className="investment-terms" aria-label="Investment term">
            {investmentTerms.map(({ days, rate }) => (
              <Link
                key={days}
                to="/investments"
                search={(prev) => ({ ...prev, term: days })}
                resetScroll={false}
                onClick={() => { setDaysInput(days); resetActivation(); }}
                className={`investment-term ${term === days ? "is-selected" : ""}`}
                aria-current={term === days ? "true" : undefined}
              >
                <strong>
                  {days}
                  <small>d</small>
                </strong>
                <span>{rate} daily</span>
              </Link>
            ))}
          </div>
          <label className="investment-amount-label" htmlFor="investment-amount">
            Amount (USD)
          </label>
          <div className="investment-amount-input">
            <input
              id="investment-amount"
              inputMode="decimal"
              placeholder="Enter an amount"
              value={amount}
              aria-invalid={Boolean(activationError)}
              aria-describedby={activationError ? "investment-activation-error" : undefined}
              onChange={(e) => {
                setAmount(e.target.value);
                resetActivation();
              }}
            />
            <span>USD</span>
          </div>
          <div className="investment-reinvest">
            <div className="investment-reinvest-heading">
              <label htmlFor="investment-reinvest">Compound reinvest</label>
              <span className="financial">{reinvest}%</span>
            </div>
            <input
              id="investment-reinvest"
              className="investment-reinvest-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={reinvest}
              aria-valuetext={`${reinvest}% of each day's profit reinvested`}
              onChange={(event) => {
                setReinvest(Number(event.target.value));
                resetActivation();
              }}
            />
          </div>
          {activationError && (
            <p className="investment-activation-error" id="investment-activation-error" role="alert">
              {activationError}
            </p>
          )}
          {activeBot && (
            <div className="investment-activation-status" role="status">
              <span>
                <CheckCircle2 size={17} /> Paper bot active
              </span>
              <strong>
                {activeBot.term}-day plan · {money(activeBot.amount)} paper principal
              </strong>
              <p>
                This session-only preview places no real orders, moves no funds, and creates no real
                investment position. Estimated profits are not earnings.
              </p>
            </div>
          )}
        </Panel>
        <aside className="investment-side-panels" aria-label="Investment information">
          <InvestmentBalance className="investment-balance-desktop" />
          <Panel className="investment-strategy">
            <div className="investment-preview">
              <h3>Investment preview</h3>
              <dl className="investment-preview-list">
                {previewRows.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Panel>
          <InvestmentBalance className="investment-balance-mobile" />
          <Button
            className="investment-stake-button"
            disabled={!daysValid || !rateAvailable}
            variant={activeBot ? "outline" : "default"}
            onClick={activeBot ? resetActivation : requestActivation}
          >
            {activeBot ? "Stop demo bot" : "Activate Bot"}
          </Button>
        </aside>
      </div>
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
