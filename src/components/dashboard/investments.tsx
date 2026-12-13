import { useEffect, useState } from "react";
import { Link, getRouteApi } from "@tanstack/react-router";
import { ArrowUpRight, Info, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Panel, PageHeading, Button, Notice, EmptyState } from "./shared";
import { investmentTerms, investmentPreview, money } from "@/data/demo";

const route = getRouteApi("/investments");

export function InvestmentsPage() {
  const search = route.useSearch();
  const term = investmentTerms.find((option) => option.days === search.term)?.days ?? "8";
  const tab = search.tab === "completed" ? "completed" : "active";
  const [details, setDetails] = useState(false);
  const [amount, setAmount] = useState("");
  const [startDate, setStartDate] = useState<Date | null>(null);
  useEffect(() => setStartDate(new Date()), []);
  const preview = startDate ? investmentPreview(Number(amount), term, startDate) : null;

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
            <h3>Investment term</h3>
            <span>Days</span>
          </div>
          <div className="investment-terms" aria-label="Investment term">
            {investmentTerms.map(({ days, rate }) => (
              <Link
                key={days}
                to="/investments"
                search={(prev) => ({ ...prev, term: days })}
                resetScroll={false}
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
              onChange={(e) => setAmount(e.target.value)}
            />
            <span>USD</span>
          </div>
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
                preview
                  ? new Intl.DateTimeFormat("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(preview.endDate)
                  : "—",
                "If the plan starts today",
              ],
            ].map(([label, value, hint]) => (
              <div className="investment-estimate" key={label}>
                <div>
                  <span>{label}</span>
                  <Info size={13} aria-hidden="true" />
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
          <p className="investment-provider-note">
            Demo estimates use your supplied daily rates without compounding. Returns are not
            guaranteed.
          </p>
          <Button className="investment-stake-button" disabled>
            Investing unavailable · {term}-day term
          </Button>
          <p className="investment-provider-note">
            <ShieldCheck size={14} /> No provider connected. No funds will move.
          </p>
        </Panel>
        <aside className="investment-side-panels" aria-label="Investment information">
          <Panel className="investment-how">
            <div className="section-heading">
              <h2>How investing works</h2>
              <button className="text-link" onClick={() => setDetails(true)}>
                View guide <ArrowUpRight size={13} />
              </button>
            </div>
            <ol>
              <li>
                <span>1</span>
                <div>
                  Choose your term<small>8, 16, 24 or 32 days</small>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  Set your amount<small>Preview your allocation in USD</small>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  Review the details<small>Verified rates, fees and risks</small>
                </div>
              </li>
              <li>
                <span>4</span>
                <div>
                  Track your investment<small>Once a provider is connected</small>
                </div>
              </li>
            </ol>
          </Panel>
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
