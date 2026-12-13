import { useEffect, useState } from "react";
import { Link, getRouteApi } from "@tanstack/react-router";
import { ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Panel, PageHeading, Button, Notice, EmptyState } from "./shared";
import {
  canActivateInvestmentPreview,
  demoPortfolio,
  depositMethods,
  investmentTerms,
  investmentPreview,
  investmentDailyRate,
  isInvestmentDuration,
  money,
} from "@/data/demo";
import { MethodIcon } from "./payment-methods";

const route = getRouteApi("/investments");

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
  const [details, setDetails] = useState(false);
  const [amount, setAmount] = useState("");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [activationOpen, setActivationOpen] = useState(false);
  const [activationError, setActivationError] = useState("");
  const [activeBot, setActiveBot] = useState<{ amount: number; term: string } | null>(null);
  useEffect(() => setStartDate(new Date()), []);
  const preview = startDate ? investmentPreview(Number(amount), term, startDate) : null;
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
    ["Deposit term", `${term} days`],
    ["Daily profit", ratePercent],
    ["Daily accrual", preview?.valid ? money(preview.dailyProfit) : "—"],
    ["Total profit", preview?.valid ? money(preview.totalProfit) : "—"],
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
    setActivationOpen(true);
  }

  function confirmActivation() {
    if (!preview || !canActivate) return;
    setActiveBot({ amount: preview.principal, term });
    setActivationOpen(false);
  }

  function resetActivation() {
    setActiveBot(null);
    setActivationOpen(false);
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
        title="Investments"
        description="Choose your horizon. Invest with perspective."
      />
      <div className="investment-workspace">
        <Panel className="investment-builder">
          <div className="investment-builder-heading">
            <div>
              <span className="eyebrow">YOUR NEXT CHAPTER</span>
              <h2>A plan for your capital.</h2>
              <p>Explore an investment term and amount before you commit.</p>
            </div>
            <span className="small-demo">DEMO PREVIEW</span>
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
            <span aria-hidden="true">$</span>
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
          {activationError && (
            <p className="investment-activation-error" id="investment-activation-error" role="alert">
              {activationError}
            </p>
          )}
          <div className="investment-estimates">
            {[
              [
                "Total profit",
                preview?.valid ? money(preview.totalProfit) : "—",
                "Estimated over the full term",
              ],
              [
                "Daily profit",
                preview?.valid ? money(preview.dailyProfit) : "—",
                "Based on your principal",
              ],
              [
                "Plan end date",
                planEndDate,
                "If the plan starts today",
              ],
            ].map(([label, value, hint]) => (
              <div className="investment-estimate" key={label}>
                <div>
                  <span>{label}</span>
                </div>
                <strong>{value}</strong>
                <small>{hint}</small>
              </div>
            ))}
          </div>
          <p className="investment-provider-note">
            Principal{preview?.valid ? ` (${money(preview.principal)})` : ""} is returned at the end
            of the plan.
          </p>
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
          <InvestmentBalance className="investment-balance-mobile" />
          <Button
            className="investment-stake-button"
            disabled={!daysValid || !rateAvailable}
            variant={activeBot ? "outline" : "default"}
            onClick={activeBot ? resetActivation : requestActivation}
          >
            {activeBot ? "Stop demo bot" : "Activate Bot"}
          </Button>
          <p className="investment-provider-note">
            <ShieldCheck size={14} /> No provider connected. No funds will move.
          </p>
        </Panel>
        <aside className="investment-side-panels" aria-label="Investment information">
          <InvestmentBalance className="investment-balance-desktop" />
          <Panel className="investment-strategy">
            <div className="section-heading">
              <h2>Strategy overview</h2>
              <span className="investment-status-dot">Not connected</span>
            </div>
            <p>Verified performance will appear here.</p>
            <dl>
              {["Capital at open", "Session P&L", "Capital at close", "Investors"].map((label) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>—</dd>
                </div>
              ))}
            </dl>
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
            <Button
              variant="outline"
              className="investment-guide-button"
              onClick={() => setDetails(true)}
            >
              Review investment checklist <ArrowUpRight size={14} />
            </Button>
          </Panel>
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
                {value === "active" ? "Active" : "Completed"} <span>0</span>
              </Link>
            ))}
          </div>
        </div>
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
          description="Your real positions will appear here once a provider is connected."
        />
      </Panel>
      <Dialog open={activationOpen} onOpenChange={setActivationOpen}>
        <DialogContent className="investment-activation-dialog">
          <DialogTitle>Review demo bot activation</DialogTitle>
          <DialogDescription>
            Activation starts a session-only paper preview of this plan. It does not start a real
            trading bot.
          </DialogDescription>
          <div className="detail-list">
            <div>
              <span>Selected plan</span>
              <strong>{term} days</strong>
            </div>
            <div>
              <span>Paper principal</span>
              <strong>{preview?.valid ? money(preview.principal) : "—"}</strong>
            </div>
            <div>
              <span>Daily display rate</span>
              <strong>{rateLabel}</strong>
            </div>
            <div>
              <span>Estimated total profit</span>
              <strong>{preview?.valid ? money(preview.totalProfit) : "—"}</strong>
            </div>
            <div>
              <span>Plan end date</span>
              <strong>{planEndDate}</strong>
            </div>
          </div>
          <Notice>
            Confirming only shows the paper-bot status while you stay on this page. No exchange is
            connected, no orders are placed, no funds move, and estimated profits are not earnings.
          </Notice>
          <div className="investment-activation-actions">
            <Button variant="outline" onClick={() => setActivationOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmActivation}>Activate demo bot</Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={details} onOpenChange={setDetails}>
        <DialogContent>
          <DialogTitle>Before you invest</DialogTitle>
          <DialogDescription>Always review these details for a verified product.</DialogDescription>
          <div className="detail-list">
            {[
              "Product name and description",
              "Minimum and maximum investment",
              "Investment term and maturity date",
              "All fees and exit conditions",
              "Risk disclosure and potential loss of principal",
            ].map((label) => (
              <div key={label}>
                <ShieldCheck size={16} />
                <span>{label}</span>
              </div>
            ))}
          </div>
          <Notice>
            Returns are not guaranteed. You may lose part or all of your invested capital.
          </Notice>
        </DialogContent>
      </Dialog>
    </div>
  );
}
