import { useState } from "react";
import { Link, ClientOnly } from "@tanstack/react-router";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowUpRight,
  ArrowRight,
  Layers,
  CircleCheck,
  Wallet,
  Plus,
  ChevronDown,
  Ellipsis,
  TrendingUp,
  Bitcoin,
  Diamond,
  CircleDollarSign,
} from "lucide-react";
import { demoPortfolio, demoTransactions, money } from "@/data/demo";
import { Panel, PageHeading, StatCard, TransactionTable, Button, EmptyState } from "./shared";
const points = [
  34, 34.8, 34.4, 35.9, 36.1, 35.8, 38.8, 38.3, 37.6, 38, 37.6, 39.5, 39.1, 40.8, 39.8, 41.2, 42.1,
  41.9, 43.8, 43.1, 44.9, 44.3, 46, 44.8, 45.2, 47.2, 46.5, 48.25,
];
export function PortfolioCard() {
  return (
    <Panel className="portfolio-card">
      <div className="portfolio-top">
        <span>
          <Wallet size={16} />
          Total portfolio value
        </span>
        <span className="small-demo">DEMO BALANCE · USD</span>
      </div>
      <div className="portfolio-value financial">
        $48,250<span>.84</span>
        <span className="currency">USD</span>
      </div>
      <p className="portfolio-caption">
        <span className="positive">
          <TrendingUp size={14} /> Illustrative portfolio
        </span>
        <span>Not a real account balance</span>
      </p>
      <div className="terminal-actions">
        <Link to="/deposit">
          <ArrowDownToLine size={13} />
          Deposit
        </Link>
        <Link to="/withdraw">
          <ArrowUpFromLine size={13} />
          Withdraw
        </Link>
        <Link to="/investments">
          <Layers size={13} />
          Invest
        </Link>
      </div>
      <div className="portfolio-decoration" aria-hidden>
        <div />
        <div />
        <div />
      </div>
    </Panel>
  );
}
export function PerformanceChart() {
  const [range, setRange] = useState("30D");
  const count = range === "7D" ? 7 : range === "90D" ? 20 : range === "1Y" ? 14 : 28;
  const data = points.slice(-count).map((value, index) => ({ day: index, value: value * 1000 }));
  return (
    <Panel className="performance-panel">
      <div className="section-heading">
        <div>
          <h2>Portfolio performance</h2>
          <p>A bigger picture of your portfolio</p>
        </div>
        <div className="chart-ranges">
          {["7D", "30D", "90D", "1Y"].map((label) => (
            <button
              key={label}
              aria-label={`Chart range ${label}`}
              aria-pressed={range === label}
              className={range === label ? "active" : ""}
              onClick={() => setRange(label)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="chart-summary">
        <strong className="financial">$48,250.84</strong>
        <span>
          <span className="legend-dot" /> Portfolio value
        </span>
      </div>
      <div className="performance-chart">
        <ClientOnly fallback={<div className="chart-fallback" />}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 18, right: 5, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="portfolioFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="4 5" />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                minTickGap={45}
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                tickFormatter={(v) =>
                  range === "1Y"
                    ? ([
                        "Jan",
                        "Feb",
                        "Mar",
                        "Apr",
                        "May",
                        "Jun",
                        "Jul",
                        "Aug",
                        "Sep",
                        "Oct",
                        "Nov",
                        "Dec",
                      ][Number(v) % 12] ?? "")
                    : `${range === "30D" ? "Nov" : "Dec"} ${Number(v) + 1}`
                }
                dy={12}
              />
              <YAxis
                domain={[30000, 50000]}
                ticks={[30000, 35000, 40000, 45000, 50000]}
                tickFormatter={(v) => `$${v / 1000}k`}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--secondary)",
                  border: "1px solid var(--border)",
                  borderRadius: 10,
                  color: "var(--foreground)",
                }}
                formatter={(value: number) => [money(value), "Illustrative value"]}
                labelFormatter={() => "Demo chart point"}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="var(--primary)"
                strokeWidth={2.5}
                fill="url(#portfolioFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
      <div className="chart-disclaimer">
        Illustrative visualization only. Not historical performance.
      </div>
    </Panel>
  );
}
function Allocation() {
  return (
    <Panel className="allocation-panel">
      <div className="section-heading">
        <h2>Asset allocation</h2>
        <span className="small-demo">DEMO</span>
      </div>
      <div className="allocation-donut">
        <div>
          <small>Total assets</small>
          <strong>3</strong>
        </div>
      </div>
      <div className="allocation-legend">
        {[
          { name: "Bitcoin", code: "BTC", percent: "48.5%", className: "bitcoin" },
          { name: "Ethereum", code: "ETH", percent: "31.2%", className: "ethereum" },
          { name: "Tether", code: "USDT", percent: "20.3%", className: "tether" },
        ].map((item) => (
          <div key={item.code}>
            <span className={`legend-dot ${item.className}`} />
            <span>
              {item.name}
              <small>{item.code}</small>
            </span>
            <strong className="financial">{item.percent}</strong>
          </div>
        ))}
      </div>
    </Panel>
  );
}
function TradeResults() {
  return (
    <Panel className="terminal-trades">
      <div className="section-heading">
        <div>
          <h2>Trade results</h2>
          <p>DECEMBER 13, 2026 · PROVIDER NOT CONNECTED</p>
        </div>
        <span className="small-demo">NO LIVE TRADES</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {["Asset", "Open", "Close", "Status", "Return"].map((label) => (
                <th key={label}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {["BTC", "ETH", "SOL", "AVAX", "XRP"].map((asset) => (
              <tr key={asset}>
                <td>
                  <span className="positive">{asset}</span>
                  <small className="trade-asset-caption">No trade recorded</small>
                </td>
                <td>—</td>
                <td>—</td>
                <td className="muted">Not connected</td>
                <td>—</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="terminal-note">
        Actual trade results appear only when a verified provider is connected.
      </p>
    </Panel>
  );
}
function ReferralSummary() {
  return (
    <Panel className="terminal-referral">
      <div className="section-heading">
        <h2>Referral</h2>
        <Link className="text-link" to="/referrals">
          Details <ArrowUpRight size={12} />
        </Link>
      </div>
      <p className="terminal-copy">Share your invitation once the referral program is connected.</p>
      <div className="terminal-referral-link">
        <span>No referral link assigned</span>
        <Button variant="outline" size="sm" disabled>
          Copy
        </Button>
      </div>
      <div className="terminal-mini-grid">
        <div>
          <span>Invited</span>
          <strong>0</strong>
        </div>
        <div>
          <span>Your code</span>
          <strong className="muted">Not assigned</strong>
        </div>
        <div>
          <span>Earned</span>
          <strong>$0.00</strong>
        </div>
      </div>
      <p className="terminal-note">
        Commission rules are not configured. No fabricated referral records.
      </p>
    </Panel>
  );
}
function RecordedCredits() {
  const earnings = demoTransactions.filter((row) => row.type === "Earnings");
  return (
    <Panel className="terminal-credits">
      <div className="section-heading">
        <h2>Recorded earnings</h2>
        <span className="small-demo">DEMO</span>
      </div>
      <p className="terminal-copy">Settled illustrative credits, not projected daily returns.</p>
      <div className="terminal-credit-summary">
        <div>
          <span>Realized demo earnings</span>
          <strong className="financial">{money(demoPortfolio.earnings)}</strong>
        </div>
        <div>
          <span>Pending earnings</span>
          <strong className="financial">$0.00</strong>
        </div>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Credited</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {earnings.map((row) => (
              <tr key={row.id}>
                <td>{row.date}</td>
                <td className="financial positive">{money(row.amount)}</td>
                <td>Completed</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link to="/earnings" className="terminal-bottom-link">
        View earnings history <ArrowUpRight size={12} />
      </Link>
    </Panel>
  );
}
export function OverviewPage() {
  return (
    <div className="terminal-overview">
      <h1 className="sr-only">Overview</h1>
      <div className="terminal-grid">
        <div className="terminal-column terminal-primary">
          <PortfolioCard />
          <Panel className="terminal-account-strip">
            <span>
              <span className="live-dot" /> Demo workspace
            </span>
            <span>All values are illustrative</span>
            <Link to="/transactions">
              Transaction history <ArrowUpRight size={12} />
            </Link>
          </Panel>
          <div className="terminal-metrics">
            {[
              {
                label: "Available balance",
                value: money(demoPortfolio.available),
                detail: "Demo funds",
                positive: true,
              },
              {
                label: "Realized earnings",
                value: money(demoPortfolio.earnings),
                detail: "Illustrative credits",
                positive: false,
              },
              {
                label: "Invested principal",
                value: money(demoPortfolio.invested),
                detail: "Demo portfolio",
                positive: false,
              },
              {
                label: "Referral rewards",
                value: "$0.00",
                detail: "Not connected",
                positive: false,
              },
              {
                label: "Active investments",
                value: "0",
                detail: "No verified products",
                positive: false,
              },
              {
                label: "Completed investments",
                value: "0",
                detail: "No positions recorded",
                positive: false,
              },
            ].map((item) => (
              <Panel
                key={item.label}
                className={`terminal-metric ${item.positive ? "metric-available" : ""}`}
              >
                <span>{item.label}</span>
                <strong className="financial">{item.value}</strong>
                <small>{item.detail}</small>
              </Panel>
            ))}
          </div>
          <Panel className="terminal-positions">
            <div className="section-heading">
              <div>
                <h2>Active investments</h2>
                <p>Verified positions and maturity details will appear here.</p>
              </div>
              <Link to="/investments" className="text-link">
                View all <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    {["Investment", "Principal", "Recorded value", "Maturity", "Status"].map(
                      (label) => (
                        <th key={label}>{label}</th>
                      ),
                    )}
                  </tr>
                </thead>
              </table>
            </div>
            <div className="terminal-position-empty">
              <Layers size={20} />
              <span>No active positions. Investment products are not connected.</span>
              <Link to="/investments">
                Explore <ArrowUpRight size={12} />
              </Link>
            </div>
          </Panel>
          <Panel className="terminal-notifications">
            <div className="section-heading">
              <div>
                <h2>Notifications & activity</h2>
                <p>Illustrative deposits, withdrawals, and credits.</p>
              </div>
              <Link to="/transactions" className="text-link">
                History <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="terminal-notification-feed">
              {demoTransactions.map((row) => (
                <Link to="/transactions" className="terminal-notification" key={row.id}>
                  <span className={row.amount > 0 ? "live-dot" : "notification-dot"} />
                  <div>
                    <strong>
                      {row.type === "Earnings"
                        ? "Demo earnings credited"
                        : `Demo ${row.type.toLowerCase()} ${row.status === "Pending" ? "pending" : "recorded"}`}
                      <span className="financial">
                        {money(Math.abs(row.amount))} {row.asset}
                      </span>
                    </strong>
                    <small>
                      {row.date} · {row.id} · Illustrative record
                    </small>
                  </div>
                  <ArrowUpRight size={12} />
                </Link>
              ))}
            </div>
          </Panel>
          <Panel className="terminal-recent-transactions">
            <div className="section-heading">
              <h2>Recent transactions</h2>
              <span className="small-demo">DEMO RECORDS</span>
            </div>
            <TransactionTable rows={demoTransactions.slice(0, 4)} compact />
          </Panel>
        </div>
        <div className="terminal-column terminal-secondary">
          <TradeResults />
          <ReferralSummary />
          <RecordedCredits />
          <PerformanceChart />
          <Panel className="terminal-people">
            <div className="section-heading">
              <h2>People you referred</h2>
              <Link to="/referrals" className="text-link">
                <ArrowUpRight size={12} />
                <span className="sr-only">View referrals</span>
              </Link>
            </div>
            <p>No referrals yet. Real records will appear when connected.</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
