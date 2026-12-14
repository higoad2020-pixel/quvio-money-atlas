// Illustrative fixtures only. Never use these as production financial records.
// User-supplied daily display rates for the demo, not verified or guaranteed returns.
export const investmentTerms = ["8", "16", "24", "32"].map((days) => ({
  days,
  rate: `${new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 5 }).format(investmentDailyRate(days) ?? 0)}%`,
}));
export function isInvestmentTerm(days: string) {
  return investmentTerms.some((plan) => plan.days === days);
}
export function isInvestmentDuration(days: string) {
  return /^\d+$/.test(days) && Number.isSafeInteger(Number(days)) && Number(days) > 0;
}
// User-confirmed linear daily rate: 2.50% at 8 days to 4.00% at 32 days.
// Calculate using the full rate precision, never the rounded display string.
export function investmentDailyRate(term: string): number | null {
  if (!isInvestmentDuration(term)) return null;
  const days = Number(term);
  if (days < 8 || days > 32) return null;
  return 2.5 + ((days - 8) / 24) * 1.5;
}
// Simple-interest preview by default. `reinvest` (0–1) folds that share of each day's profit
// back into the balance, so 0 keeps the confirmed simple-interest figures exactly.
export function investmentPreview(amount: number, term: string, startDate: Date, reinvest = 0) {
  const rate = investmentDailyRate(term);
  const days = isInvestmentDuration(term) ? Number(term) : 0;
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + days);
  const valid = rate !== null && Number.isFinite(amount) && amount > 0;
  const share = Number.isFinite(reinvest) ? Math.min(1, Math.max(0, reinvest)) : 0;
  const dailyProfit = valid && rate !== null ? (amount * rate) / 100 : 0;
  let totalProfit = 0;
  if (valid && rate !== null) {
    let balance = amount;
    for (let day = 0; day < days; day += 1) {
      const profit = (balance * rate) / 100;
      totalProfit += profit;
      balance += profit * share;
    }
  }
  return { valid, dailyProfit, totalProfit, principal: valid ? amount : 0, endDate };
}
const DAY_MS = 86_400_000;
// Live figures for an activated paper position, derived only from the user's own plan inputs.
export function investmentPosition(
  amount: number,
  term: string,
  startedAt: Date,
  reinvest = 0,
  now = new Date(),
) {
  const rate = investmentDailyRate(term);
  const days = isInvestmentDuration(term) ? Number(term) : 0;
  const valid = rate !== null && Number.isFinite(amount) && amount > 0 && days > 0;
  const share = Number.isFinite(reinvest) ? Math.min(1, Math.max(0, reinvest)) : 0;
  const elapsed = Math.max(0, now.getTime() - startedAt.getTime());
  const completed = valid ? Math.min(days, Math.floor(elapsed / DAY_MS)) : 0;
  const day = valid ? Math.min(days, completed + 1) : 0;
  let earned = 0;
  let balance = amount;
  if (valid && rate !== null) {
    for (let d = 0; d < completed; d += 1) {
      const profit = (balance * rate) / 100;
      earned += profit;
      balance += profit * share;
    }
  }
  const full = investmentPreview(amount, term, startedAt, reinvest);
  return {
    valid,
    day,
    days,
    daysLeft: Math.max(0, days - day),
    earned,
    projected: valid ? amount + full.totalProfit : 0,
    nextAccrualAt: new Date(startedAt.getTime() + (completed + 1) * DAY_MS),
    nextAccrual: valid && rate !== null ? (balance * rate) / 100 : 0,
    progress: days > 0 ? (day / days) * 100 : 0,
  };
}
// Demo activation only validates the paper amount; it never starts a real bot or moves funds.
export function canActivateInvestmentPreview(amount: number, availableBalance: number) {
  return (
    Number.isFinite(amount) &&
    amount > 0 &&
    Number.isFinite(availableBalance) &&
    availableBalance >= 0 &&
    amount <= availableBalance
  );
}
export const demoPortfolio = {
  total: 48250.84,
  available: 12450.0,
  invested: 35000,
  earnings: 800.84,
};
export type Transaction = {
  id: string;
  type: string;
  amount: number;
  asset: string;
  date: string;
  status: string;
  network: string;
};
export const demoTransactions: Transaction[] = [
  {
    id: "DEMO-008",
    type: "Deposit",
    amount: 2500,
    asset: "USDT",
    date: "2026-12-12",
    status: "Completed",
    network: "Ethereum",
  },
  {
    id: "DEMO-007",
    type: "Withdrawal",
    amount: -450,
    asset: "USDT",
    date: "2026-12-11",
    status: "Pending",
    network: "Ethereum",
  },
  {
    id: "DEMO-006",
    type: "Earnings",
    amount: 125.5,
    asset: "USDT",
    date: "2026-12-10",
    status: "Completed",
    network: "Ethereum",
  },
  {
    id: "DEMO-005",
    type: "Deposit",
    amount: 1800,
    asset: "USDT",
    date: "2026-12-09",
    status: "Completed",
    network: "Tron",
  },
  {
    id: "DEMO-004",
    type: "Withdrawal",
    amount: -320,
    asset: "USDT",
    date: "2026-12-08",
    status: "Completed",
    network: "Ethereum",
  },
  {
    id: "DEMO-003",
    type: "Deposit",
    amount: 1000,
    asset: "USDT",
    date: "2026-12-07",
    status: "Pending",
    network: "Tron",
  },
  {
    id: "DEMO-002",
    type: "Earnings",
    amount: 85.34,
    asset: "USDT",
    date: "2026-12-06",
    status: "Completed",
    network: "Ethereum",
  },
  {
    id: "DEMO-001",
    type: "Deposit",
    amount: 4500,
    asset: "USDT",
    date: "2026-11-28",
    status: "Completed",
    network: "Ethereum",
  },
];
export type DepositMethod = {
  id: string;
  name: string;
  symbol: "USDT" | "BNB" | "TRX";
  network: string;
  tone: "usdt" | "bnb" | "tron";
};
export const depositMethods: DepositMethod[] = [
  {
    id: "bep20-usdt",
    name: "USDT BEP20",
    symbol: "USDT",
    network: "BNB Smart Chain",
    tone: "usdt",
  },
  { id: "trc20-usdt", name: "USDT TRC20", symbol: "USDT", network: "TRON", tone: "usdt" },
  { id: "bnb", name: "BNB", symbol: "BNB", network: "BNB Smart Chain", tone: "bnb" },
  { id: "tron-trx", name: "TRON TRX", symbol: "TRX", network: "TRON", tone: "tron" },
];
export function isDepositAmountValid(value: string) {
  const amount = Number(value);
  return value.trim() !== "" && Number.isFinite(amount) && amount > 0;
}
export const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
export const minimumWithdrawal = 2;
export function withdrawalQuote(amount: number, balance: number) {
  const fee = 0;
  return {
    fee,
    net: Math.max(0, amount - fee),
    valid: Number.isFinite(amount) && amount >= minimumWithdrawal && amount <= balance,
  };
}
export function filterTransactions(
  rows: Transaction[],
  type: string,
  query: string,
  from: string,
  to: string,
) {
  return rows.filter(
    (row) =>
      (type === "All" || row.type === type) &&
      `${row.type} ${row.asset} ${row.id}`.toLowerCase().includes(query.toLowerCase()) &&
      (!from || row.date >= from) &&
      (!to || row.date <= to),
  );
}
export const pageHead = (title: string) => ({
  meta: [
    { title: `${title} · Quvio` },
    {
      name: "description",
      content: `Quvio ${title.toLowerCase()} — a clearly labeled cryptocurrency dashboard demo.`,
    },
    { property: "og:title", content: `${title} · Quvio` },
    {
      property: "og:description",
      content: "Your portfolio, in perspective. Cryptocurrency dashboard demo.",
    },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});

// Illustrative referral team roster only. Never use these as production referral records.
export type TeamMember = {
  id: string;
  name: string;
  email: string;
  level: number;
  rank: string | null;
  joined: string;
  invested: number | null;
  earnings: number;
  contract: "Active" | "No active bots";
};

// Referral levels run L1 to L5; "all" shows every member regardless of level.
export type TeamLevel = "all" | number;
export const teamLevels = [1, 2, 3, 4, 5];
export const teamLevelParams = ["all", "l1", "l2", "l3", "l4", "l5"] as const;
export type TeamLevelParam = (typeof teamLevelParams)[number];
export function teamLevelParam(level: number): TeamLevelParam {
  return `l${level}` as TeamLevelParam;
}

export const teamMembers: TeamMember[] = [
  {
    id: "TM-001",
    name: "Rolf Schneider",
    email: "rolf.schneider@gmx.net",
    level: 1,
    rank: null,
    joined: "Oct 23, 2026",
    invested: null,
    earnings: 0,
    contract: "No active bots",
  },
  {
    id: "TM-002",
    name: "Maerka Fasesca",
    email: "maerka.fasesca@yopmail.com",
    level: 1,
    rank: null,
    joined: "Sep 5, 2026",
    invested: null,
    earnings: 0,
    contract: "No active bots",
  },
  {
    id: "TM-003",
    name: "Raymond Wong",
    email: "raymond.wong@outlook.com",
    level: 1,
    rank: null,
    joined: "Aug 31, 2026",
    invested: 1056,
    earnings: 90.4,
    contract: "Active",
  },
  {
    id: "TM-004",
    name: "Vasyl Kovalyk",
    email: "vasyl.kovalyk@gmail.com",
    level: 1,
    rank: null,
    joined: "Aug 30, 2026",
    invested: null,
    earnings: 0,
    contract: "No active bots",
  },
];

export function teamMemberCount(level: TeamLevel) {
  return teamMembers.filter((member) => level === "all" || member.level === level).length;
}

export function filterTeamMembers(level: TeamLevel, query: string) {
  const needle = query.trim().toLowerCase();
  return teamMembers.filter(
    (member) =>
      (level === "all" || member.level === level) &&
      (!needle || `${member.name} ${member.email}`.toLowerCase().includes(needle)),
  );
}

// Illustrative referral sponsor and link only. Never use these as production referral records.
export const referralSponsor = { name: "Lucas Bennett", code: "2PTCAT6B" };
export const referralCode = "RDCU5EXI";
export const referralLink = `https://sreltor.cc/register?ref=${referralCode}`;

// Illustrative referral commission tiers only. Never use these as production referral records.
export type ReferralLevel = {
  level: number;
  rate: string;
  source: string;
  members: number;
  earned: number;
};

export const referralLevels: ReferralLevel[] = [
  { level: 1, rate: "6%", source: "Direct invitations", members: 0, earned: 0 },
  { level: 2, rate: "3%", source: "Team bonus", members: 0, earned: 0 },
  { level: 3, rate: "2%", source: "Team bonus", members: 0, earned: 0 },
  { level: 4, rate: "2%", source: "Team bonus", members: 0, earned: 0 },
  { level: 5, rate: "1%", source: "Team bonus", members: 0, earned: 0 },
];

// User-supplied illustrative vault plans; not connected products or verified returns.
export const vaultPlans = [
  { id: "starter", name: "Starter Spot", number: "01", days: 15, rate: 0.65, minimum: 100, step: 10,
    engine: "CEX Spot Engine", action: "Activate Starter Vault",
    features: ["4-Venue CEX Ask→Bid Routing", "Live Scanner & 5m Terminal", "Full Principal Returned at Day 15"] },
  { id: "pro", name: "Pro Convergence", number: "02", days: 30, rate: 1.15, minimum: 2500, step: 100,
    engine: "CEX↔DEX + Triangular", action: "Activate Pro Vault",
    features: ["All 6 Venues + 3-Leg Triangular Loops", "Priority Sub-18ms L2 Depth Routing", "Auto-Compounding & Zero-Fee Swap"] },
  { id: "institutional", name: "Institutional Quant", number: "03", days: 60, rate: 1.65, minimum: 25000, step: 500,
    engine: "Full Multi-Strategy", action: "Activate Institutional",
    features: ["Spot + Triangular + Perp Funding Arb", "Dedicated Edge Proxy & VIP Fee Rebates", "Priority Instant Withdrawals & Concierge"] },
] as const;
export type VaultPlan = (typeof vaultPlans)[number];
export function vaultPreview(plan: VaultPlan, amount: number, compound = 0, days: number = plan.days) {
  const valid = Number.isFinite(amount) && amount > 0;
  const principal = valid ? amount : 0;
  const share = Number.isFinite(compound) ? Math.min(100, Math.max(0, compound)) / 100 : 0;
  let balance = principal;
  let profit = 0;
  for (let day = 0; day < Math.min(plan.days, Math.max(0, Math.floor(days))); day += 1) {
    const daily = balance * plan.rate / 100;
    profit += daily;
    balance += daily * share;
  }
  return { valid, profit, total: principal + profit, daily: profit / plan.days, balance };
}
export function canActivateVault(plan: VaultPlan, amount: number) {
  return Number.isFinite(amount) && amount >= plan.minimum;
}
export function vaultPosition(plan: VaultPlan, amount: number, startedAt: Date, compound: number, now: Date) {
  const completed = Math.min(plan.days, Math.max(0, Math.floor((now.getTime() - startedAt.getTime()) / DAY_MS)));
  const day = Math.min(plan.days, completed + 1);
  const accrued = vaultPreview(plan, amount, compound, completed);
  return {
    day, days: plan.days, daysLeft: plan.days - day, earned: accrued.profit,
    projected: vaultPreview(plan, amount, compound).total,
    nextAccrualAt: new Date(startedAt.getTime() + Math.min(plan.days, completed + 1) * DAY_MS),
    nextAccrual: completed < plan.days ? accrued.balance * plan.rate / 100 : 0,
    progress: day / plan.days * 100,
  };
}
