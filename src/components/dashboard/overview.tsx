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
        <span className="small-demo">DEMO BALANCE</span>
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
      <div className="portfolio-bottom">
        <div>
          <span>Available balance</span>
          <strong className="financial">{money(demoPortfolio.available)}</strong>
        </div>
        <div>
          <span>Invested principal</span>
          <strong className="financial">{money(demoPortfolio.invested)}</strong>
        </div>
        <div>
          <span>Realized earnings</span>
          <strong className="financial positive">{money(demoPortfolio.earnings)}</strong>
        </div>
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
export function OverviewPage() {
  return (
    <>
      <PageHeading
        title="Overview"
        description="Welcome back, Jamie. Let’s look at the bigger picture."
      >
        <div className="heading-actions">
          <span className="today-label">December 13, 2026</span>
          <Button asChild>
            <Link to="/deposit">
              <Plus size={16} /> Add funds
            </Link>
          </Button>
        </div>
      </PageHeading>
      <div className="mint-overview">
        <div className="mint-account">
          <PortfolioCard />
          <div className="stats-grid">
            <StatCard
              label="Total deposits"
              value="$24,800.00"
              icon={<ArrowDownToLine size={17} />}
              detail="Illustrative lifetime deposits"
            />
            <StatCard
              label="Total withdrawals"
              value="$3,250.00"
              icon={<ArrowUpFromLine size={17} />}
              detail="Illustrative lifetime withdrawals"
            />
            <StatCard
              label="Active investments"
              value="0"
              icon={<Layers size={17} />}
              detail="No investment products connected"
            />
            <StatCard
              label="Completed investments"
              value="0"
              icon={<CircleCheck size={17} />}
              detail="Your completed positions appear here"
            />
          </div>
        </div>
        <PerformanceChart />
        <Panel className="quick-actions">
          <div className="section-heading">
            <h2>Manage your funds</h2>
            <ArrowUpRight size={17} />
          </div>
          <p>Your next move, one click away.</p>
          <div className="quick-action-grid">
            {[
              { name: "Deposit", to: "/deposit", icon: ArrowDownToLine },
              { name: "Withdraw", to: "/withdraw", icon: ArrowUpFromLine },
              { name: "Invest", to: "/investments", icon: Layers },
              { name: "History", to: "/transactions", icon: ArrowRight },
            ].map((item) => (
              <Link key={item.name} to={item.to}>
                <span>
                  <item.icon size={20} />
                </span>
                {item.name}
              </Link>
            ))}
          </div>
          <div className="quick-note">
            <span className="live-dot" />
            You're exploring a demo workspace
          </div>
        </Panel>
        <Allocation />
      </div>
      <Panel className="transactions-panel">
        <div className="section-heading">
          <div>
            <h2>Recent transactions</h2>
            <p>Your latest account activity, at a glance</p>
          </div>
          <Link to="/transactions" className="text-link">
            View all <ArrowUpRight size={15} />
          </Link>
        </div>
        <TransactionTable rows={demoTransactions.slice(0, 4)} compact />
      </Panel>
      <Panel className="active-investments">
        <div className="section-heading">
          <div>
            <h2>Active investments</h2>
            <p>Keep an eye on your investment journey</p>
          </div>
          <Link to="/investments" className="text-link">
            Explore investments <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="investment-empty">
          <span className="stat-icon">
            <Layers size={22} />
          </span>
          <div>
            <h3>Your next chapter starts here</h3>
            <p>No active positions. Verified investment products will appear once connected.</p>
          </div>
          <Button variant="outline" asChild>
            <Link to="/investments">
              View investments <ArrowRight size={14} />
            </Link>
          </Button>
        </div>
      </Panel>
    </>
  );
}
