import {
  useState,
  useId,
  Children,
  cloneElement,
  isValidElement,
  type ReactNode,
  type ReactElement,
} from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowDown,
  ArrowUpRight,
  ArrowLeftRight,
  Copy,
  QrCode,
  ShieldCheck,
  Info,
  Plus,
  Search,
  Layers,
  Users,
  LifeBuoy,
  Send,
  Monitor,
  Smartphone,
  Lock,
  CheckCircle2,
  CircleDollarSign,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import {
  demoPortfolio,
  demoTransactions,
  filterTransactions,
  money,
  withdrawalQuote,
} from "@/data/demo";
import {
  Panel,
  PageHeading,
  Button,
  Notice,
  EmptyState,
  TransactionTable,
  ConfirmationDialog,
  StatusBadge,
  StatCard,
} from "./shared";
function Field({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const connect = (nodes: ReactNode): ReactNode =>
    Children.map(nodes, (node) => {
      if (!isValidElement(node)) return node;
      const element = node as ReactElement<{ id?: string; children?: ReactNode }>;
      if (["input", "select", "textarea"].includes(String(element.type)))
        return cloneElement(element, { id });
      if (typeof element.type === "string" && element.props.children)
        return cloneElement(element, { children: connect(element.props.children) });
      return node;
    });
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {connect(children)}
    </div>
  );
}
function AssetSelect({
  value,
  onChange,
  label = "Asset",
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
}) {
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="USDT">USDT · Tether</option>
        <option value="BTC">BTC · Bitcoin</option>
        <option value="ETH">ETH · Ethereum</option>
      </select>
    </Field>
  );
}
function NetworkSelect({
  asset,
  value,
  onChange,
}: {
  asset: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Field label="Network">
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {asset === "BTC" ? (
          <option>Bitcoin</option>
        ) : asset === "ETH" ? (
          <option>Ethereum</option>
        ) : (
          <>
            <option>Ethereum</option>
            <option>Tron</option>
          </>
        )}
      </select>
    </Field>
  );
}
export function DepositPage() {
  const [asset, setAsset] = useState("USDT");
  const [network, setNetwork] = useState("Ethereum");
  return (
    <>
      <PageHeading
        title="Deposit"
        description="Make room for your next move. Add crypto to your portfolio."
      />
      <div className="two-column">
        <Panel className="form-panel">
          <div className="section-heading">
            <h2>Deposit cryptocurrency</h2>
            <span className="stat-icon">
              <ArrowDownToLine size={19} />
            </span>
          </div>
          <div className="form-grid">
            <AssetSelect
              value={asset}
              onChange={(v) => {
                setAsset(v);
                setNetwork(v === "BTC" ? "Bitcoin" : "Ethereum");
              }}
            />
            <NetworkSelect asset={asset} value={network} onChange={setNetwork} />
          </div>
          <div className="wallet-placeholder">
            <QrCode size={82} strokeWidth={1} />
            <span>QR code unavailable in demo</span>
          </div>
          <Field label="Your deposit address">
            <div className="address-field">
              <input readOnly value="No live wallet connected" />
              <Button variant="ghost" disabled aria-label="Copy deposit address">
                <Copy size={16} />
              </Button>
            </div>
          </Field>
          <Notice>
            No live deposit address has been generated. Do not send cryptocurrency to this demo.
          </Notice>
          <div className="detail-list">
            <div>
              <span>Selected asset</span>
              <strong>{asset}</strong>
            </div>
            <div>
              <span>Selected network</span>
              <strong>{network}</strong>
            </div>
            <div>
              <span>Minimum deposit</span>
              <span>Set by provider · Not connected</span>
            </div>
            <div>
              <span>Network confirmations</span>
              <span>Available when connected</span>
            </div>
          </div>
        </Panel>
        <Panel className="form-panel">
          <h2>Before you deposit</h2>
          <div className="instruction-list">
            {[
              [
                "Choose the right asset",
                "The asset you send must match your selected cryptocurrency.",
              ],
              [
                "Double-check the network",
                "Only use the network shown with your verified deposit address.",
              ],
              [
                "Allow time for confirmation",
                "Deposits become available after the required network confirmations.",
              ],
              [
                "Keep your transaction ID",
                "Your transaction hash helps you track and verify a transfer.",
              ],
            ].map(([title, text], i) => (
              <div key={title}>
                <span>{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="security-note">
            <ShieldCheck size={24} />
            <h3>Your assets deserve attention.</h3>
            <p>
              Blockchain transfers cannot usually be reversed. Always verify the details before
              sending.
            </p>
          </div>
        </Panel>
      </div>
      <Panel className="mt-6">
        <div className="section-heading">
          <h2>Recent deposits</h2>
          <span className="small-demo">DEMO RECORDS</span>
        </div>
        <TransactionTable rows={demoTransactions.filter((r) => r.type === "Deposit")} />
      </Panel>
    </>
  );
}
export function WithdrawPage() {
  const [asset, setAsset] = useState("USDT");
  const [network, setNetwork] = useState("Ethereum");
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const quote = withdrawalQuote(Number(amount), demoPortfolio.available);
  const valid = quote.valid && address.trim().length >= 12;
  return (
    <>
      <PageHeading title="Withdraw" description="Your funds, your next destination." />
      <div className="two-column">
        <Panel className="form-panel">
          <div className="section-heading">
            <h2>Withdrawal details</h2>
            <span className="small-demo">PREVIEW ONLY</span>
          </div>
          <Notice>No withdrawal will be submitted. Amounts and fees shown are illustrative.</Notice>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (valid) {
                setReviewed(false);
                setConfirm(true);
              }
            }}
          >
            <div className="form-grid">
              <AssetSelect
                value={asset}
                onChange={(v) => {
                  setAsset(v);
                  setNetwork(v === "BTC" ? "Bitcoin" : "Ethereum");
                  setAmount("");
                }}
              />
              <NetworkSelect asset={asset} value={network} onChange={setNetwork} />
            </div>
            <Field label="Destination address">
              <input
                required
                minLength={12}
                placeholder="Enter a destination wallet address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </Field>
            <Field label={`Amount (${asset})`}>
              <div className="address-field">
                <input
                  type="number"
                  step="any"
                  min="0"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    setAmount(asset === "USDT" ? String(demoPortfolio.available) : "0")
                  }
                >
                  Max
                </Button>
              </div>
            </Field>
            {asset !== "USDT" && (
              <p className="form-hint">
                No {asset} withdrawal balance is connected. Select USDT to explore the demo
                calculation.
              </p>
            )}
            <div className="detail-list">
              <div>
                <span>Demo available balance</span>
                <strong className="financial">
                  {asset === "USDT" ? "12,450.00 USDT" : `0.00 ${asset}`}
                </strong>
              </div>
              <div>
                <span>Illustrative fee</span>
                <span className="financial">
                  {quote.fee.toFixed(2)} {asset}
                </span>
              </div>
              <div>
                <span>You would receive</span>
                <strong className="financial">
                  {quote.net.toFixed(2)} {asset}
                </strong>
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={!valid || asset !== "USDT"}>
              Review withdrawal <ArrowUpRight size={16} />
            </Button>
          </form>
          {reviewed && (
            <Notice>
              Demo reviewed. No withdrawal was submitted and your balance is unchanged.
            </Notice>
          )}
        </Panel>
        <div>
          <Panel className="balance-panel">
            <span className="stat-icon">
              <WalletIcon />
            </span>
            <p>Available demo balance</p>
            <strong className="financial">{money(demoPortfolio.available)}</strong>
            <span className="small-demo">NOT REAL FUNDS</span>
          </Panel>
          <Panel className="form-panel mt-6">
            <h2>A moment to double-check</h2>
            <p className="muted mt-4 leading-7">
              Verify your destination address and network. Network fees may change. The final fee
              and any withdrawal limits must come from your connected provider.
            </p>
            <Notice>
              This preview checks input format only, not ownership or on-chain address validity.
            </Notice>
          </Panel>
        </div>
      </div>
      <Panel className="mt-6">
        <div className="section-heading">
          <h2>Withdrawal history</h2>
          <span className="small-demo">DEMO RECORDS</span>
        </div>
        <TransactionTable rows={demoTransactions.filter((r) => r.type === "Withdrawal")} />
      </Panel>
      <ConfirmationDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Review demo withdrawal"
        onConfirm={() => {
          setConfirm(false);
          setReviewed(true);
        }}
      >
        <div className="detail-list">
          <div>
            <span>Amount</span>
            <strong>
              {amount} {asset}
            </strong>
          </div>
          <div>
            <span>Network</span>
            <strong>{network}</strong>
          </div>
          <div>
            <span>Destination</span>
            <span className="break-all text-right max-w-[65%]">{address}</span>
          </div>
          <div>
            <span>Net amount</span>
            <strong>
              {quote.net.toFixed(2)} {asset}
            </strong>
          </div>
        </div>
      </ConfirmationDialog>
    </>
  );
}
function WalletIcon() {
  return <CircleDollarSign size={20} />;
}
export function InvestmentsPage() {
  const search = useSearch({ strict: false }) as { tab?: string };
  const navigate = useNavigate({ from: "/investments" });
  const tab = search.tab === "completed" ? "completed" : "active";
  const [details, setDetails] = useState(false);
  return (
    <>
      <PageHeading
        title="Investments"
        description="A considered approach to your investment journey."
      />
      <Notice>
        Investment products are not connected. We never display invented products or promise
        guaranteed returns.
      </Notice>
      <Panel className="investment-intro">
        <div>
          <span className="eyebrow">INVEST WITH PERSPECTIVE</span>
          <h2>Clarity before commitment.</h2>
          <p>
            Understand the terms, fees, and risks before making your next investment. Only verified
            products will be available here.
          </p>
          <Button variant="outline" onClick={() => setDetails(true)}>
            What to look for <ArrowUpRight size={15} />
          </Button>
        </div>
        <div className="investment-art" aria-hidden>
          <Layers size={86} strokeWidth={0.8} />
          <ShieldCheck size={30} />
        </div>
      </Panel>
      <div className="section-heading mt-7">
        <h2>Investment products</h2>
        <span className="small-demo">NOT CONNECTED</span>
      </div>
      <Panel>
        <EmptyState
          title="No verified products available"
          description="Product names, descriptions, minimums, maximums, terms, fees, and risk disclosures will come from your investment provider."
        />
      </Panel>
      <Panel className="mt-6">
        <div className="section-heading">
          <h2>Your positions</h2>
          <div className="segmented">
            {["active", "completed"].map((v) => (
              <button
                key={v}
                className={tab === v ? "active" : ""}
                onClick={() => navigate({ search: { tab: v } })}
              >
                {v === "active" ? "Active" : "Completed"} <span>0</span>
              </button>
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
                ].map((v) => (
                  <th key={v}>{v}</th>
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
            ].map((v) => (
              <div key={v}>
                <CheckCircle2 size={16} />
                <span>{v}</span>
              </div>
            ))}
          </div>
          <Notice>
            Returns are not guaranteed. You may lose part or all of your invested capital.
          </Notice>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function EarningsPage() {
  const search = useSearch({ strict: false }) as { from?: string; to?: string };
  const navigate = useNavigate({ from: "/earnings" });
  const from = search.from ?? "";
  const to = search.to ?? "";
  const rows = filterTransactions(demoTransactions, "Earnings", "", from, to);
  return (
    <>
      <PageHeading title="Earnings" description="A clear view of the value you’ve realized." />
      <div className="stats-grid earnings-stats">
        <StatCard
          label="Realized demo earnings"
          value="$800.84"
          icon={<CircleDollarSign size={18} />}
          detail="Illustrative lifetime total"
        />
        <StatCard
          label="Pending demo earnings"
          value="$0.00"
          icon={<Layers size={18} />}
          detail="No pending earnings recorded"
        />
        <StatCard
          label="Referral commissions"
          value="$0.00"
          icon={<Users size={18} />}
          detail="No commission records connected"
        />
      </div>
      <div className="two-column">
        <Panel className="form-panel">
          <h2>Earnings breakdown</h2>
          <div className="earnings-breakdown">
            <div>
              <span>Illustrative realized earnings</span>
              <strong className="financial">$800.84</strong>
            </div>
            <div className="breakdown-track">
              <span />
            </div>
            <div>
              <span>Referral commissions</span>
              <strong className="financial">$0.00</strong>
            </div>
          </div>
          <Notice>
            These are demo figures, not real customer earnings or a forecast of future returns.
          </Notice>
        </Panel>
        <Panel className="form-panel">
          <h2>Your earnings, explained</h2>
          <div className="instruction-list">
            <div>
              <span>
                <CheckCircle2 size={17} />
              </span>
              <div>
                <h3>Realized earnings</h3>
                <p>Earnings that have been recorded and settled.</p>
              </div>
            </div>
            <div>
              <span>
                <Layers size={17} />
              </span>
              <div>
                <h3>Pending earnings</h3>
                <p>Unsettled amounts, subject to your provider’s terms.</p>
              </div>
            </div>
          </div>
        </Panel>
      </div>
      <Panel className="mt-6">
        <div className="section-heading">
          <h2>Earnings history</h2>
          <span className="small-demo">DEMO RECORDS</span>
        </div>
        <div className="filter-row">
          <Field label="From date">
            <input
              type="date"
              value={from}
              onChange={(e) => navigate({ search: { from: e.target.value, to } })}
            />
          </Field>
          <Field label="To date">
            <input
              type="date"
              value={to}
              onChange={(e) => navigate({ search: { from, to: e.target.value } })}
            />
          </Field>
          <Button variant="outline" onClick={() => navigate({ search: {} })}>
            Reset filters
          </Button>
        </div>
        <TransactionTable rows={rows} />
      </Panel>
    </>
  );
}
export function TransactionsPage() {
  const search = useSearch({ strict: false }) as {
    type?: string;
    q?: string;
    from?: string;
    to?: string;
    page?: number;
  };
  const navigate = useNavigate({ from: "/transactions" });
  const type = ["All", "Deposit", "Withdrawal", "Investment", "Earnings"].includes(
    search.type ?? "",
  )
    ? (search.type ?? "All")
    : "All";
  const q = search.q ?? "";
  const from = search.from ?? "";
  const to = search.to ?? "";
  const rows = filterTransactions(demoTransactions, type, q, from, to);
  const max = Math.max(1, Math.ceil(rows.length / 5));
  const page = Math.min(max, Math.max(1, search.page ?? 1));
  const update = (values: typeof search) => navigate({ search: { ...search, ...values } });
  return (
    <>
      <PageHeading title="Transactions" description="Every movement. One clear history." />
      <Panel>
        <div className="section-heading">
          <h2>Transaction history</h2>
          <span className="small-demo">DEMO RECORDS</span>
        </div>
        <div className="transaction-tabs">
          {[
            ["All", "All transactions"],
            ["Deposit", "Deposits"],
            ["Withdrawal", "Withdrawals"],
            ["Investment", "Investments"],
            ["Earnings", "Earnings"],
          ].map(([v, label]) => (
            <button
              key={v}
              className={type === v ? "active" : ""}
              onClick={() => update({ type: v ?? "All", page: 1 })}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="filter-row">
          <Field label="Search transactions">
            <div className="search-field">
              <Search size={16} />
              <input
                placeholder="Search type, asset, or ID…"
                value={q}
                onChange={(e) => update({ q: e.target.value, page: 1 })}
              />
            </div>
          </Field>
          <Field label="From date">
            <input
              type="date"
              value={from}
              onChange={(e) => update({ from: e.target.value, page: 1 })}
            />
          </Field>
          <Field label="To date">
            <input
              type="date"
              value={to}
              onChange={(e) => update({ to: e.target.value, page: 1 })}
            />
          </Field>
          <Button variant="outline" onClick={() => navigate({ search: {} })}>
            Reset
          </Button>
        </div>
        <TransactionTable rows={rows.slice((page - 1) * 5, page * 5)} />
        <div className="pagination">
          <span>
            Showing {rows.length ? (page - 1) * 5 + 1 : 0}–{Math.min(page * 5, rows.length)} of{" "}
            {rows.length} transactions
          </span>
          <div>
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => update({ page: page - 1 })}
            >
              Previous
            </Button>
            <span>
              {page} / {max}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= max}
              onClick={() => update({ page: page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      </Panel>
    </>
  );
}
export function ReferralsPage() {
  return (
    <>
      <PageHeading title="Referrals" description="Good things are better shared." />
      <div className="stats-grid earnings-stats">
        <StatCard
          label="Total referrals"
          value="0"
          icon={<Users size={18} />}
          detail="No referral records connected"
        />
        <StatCard
          label="Qualified referrals"
          value="0"
          icon={<ShieldCheck size={18} />}
          detail="Qualification rules not configured"
        />
        <StatCard
          label="Earned commissions"
          value="$0.00"
          icon={<CircleDollarSign size={18} />}
          detail="No actual commissions recorded"
        />
      </div>
      <div className="two-column">
        <Panel className="form-panel">
          <h2>Your invitation, your community.</h2>
          <p className="muted mt-3 mb-6">
            Your unique referral details will be available once the referral program is connected.
          </p>
          <Field label="Referral code">
            <input readOnly value="Not assigned" />
          </Field>
          <Field label="Referral link">
            <div className="address-field">
              <input readOnly value="No referral link available" />
              <Button variant="ghost" disabled aria-label="Copy referral link">
                <Copy size={16} />
              </Button>
            </div>
          </Field>
          <Notice>
            No referral code or shareable link has been generated. Commission rates must come from
            the real program.
          </Notice>
        </Panel>
        <Panel className="form-panel">
          <h2>How referrals work</h2>
          <div className="instruction-list">
            {[
              ["Share your invitation", "Use your unique link once the program is available."],
              [
                "Meet program requirements",
                "Qualification depends on the published program rules.",
              ],
              [
                "Track actual commissions",
                "Only recorded, earned commissions appear in your account.",
              ],
            ].map(([h, p], i) => (
              <div key={h}>
                <span>{i + 1}</span>
                <div>
                  <h3>{h}</h3>
                  <p>{p}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel className="mt-6">
        <div className="section-heading">
          <h2>Referral history</h2>
          <span className="small-demo">NOT CONNECTED</span>
        </div>
        <EmptyState
          title="Your community starts here"
          description="No referral history is connected. We don’t populate this page with fabricated referrals or commissions."
        />
      </Panel>
    </>
  );
}
export function SwapPage() {
  const [from, setFrom] = useState("USDT");
  const [to, setTo] = useState("ETH");
  const [amount, setAmount] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  return (
    <>
      <PageHeading title="Swap" description="A new perspective on your crypto." />
      <div className="two-column">
        <Panel className="form-panel">
          <div className="section-heading">
            <h2>Exchange assets</h2>
            <span className="stat-icon">
              <ArrowLeftRight size={19} />
            </span>
          </div>
          <div className="swap-box">
            <AssetSelect label="From asset" value={from} onChange={setFrom} />
            <Field label="Swap amount">
              <input
                type="number"
                min="0"
                step="any"
                value={amount}
                placeholder="0.00"
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>
            <span className="muted text-xs">
              Demo balance: {from === "USDT" ? "12,450.00" : "0.00"} {from}
            </span>
          </div>
          <button
            className="swap-direction"
            aria-label="Reverse swap assets"
            onClick={() => {
              setFrom(to);
              setTo(from);
              setAmount("");
            }}
          >
            <ArrowDown size={20} />
          </button>
          <div className="swap-box">
            <AssetSelect label="To asset" value={to} onChange={setTo} />
            <div className="swap-receive financial">
              — <span>{to}</span>
            </div>
            <span className="muted text-xs">Live quote not available</span>
          </div>
          <div className="detail-list">
            <div>
              <span>Exchange rate</span>
              <span>Provider not connected</span>
            </div>
            <div>
              <span>Network fee</span>
              <span>Available with a live quote</span>
            </div>
            <div>
              <span>Estimated received</span>
              <span>Unavailable</span>
            </div>
          </div>
          <Button
            className="w-full"
            disabled={from === to || Number(amount) <= 0 || !Number.isFinite(Number(amount))}
            onClick={() => {
              setReviewed(false);
              setConfirm(true);
            }}
          >
            Review swap preview <ArrowUpRight size={16} />
          </Button>
          {from === to && <p className="form-hint">Choose two different assets.</p>}
          {reviewed && (
            <Notice>Preview closed. No exchange was executed and no balances changed.</Notice>
          )}
        </Panel>
        <Panel className="form-panel">
          <div className="security-note">
            <ArrowLeftRight size={36} />
            <h2>Make a considered exchange.</h2>
            <p>
              Review your exchange rate, network fee, and final received amount before confirming a
              real swap.
            </p>
          </div>
          <Notice>
            No exchange provider is connected. This interface cannot execute a real swap or generate
            a live quote.
          </Notice>
          <div className="instruction-list">
            <div>
              <span>
                <ShieldCheck size={17} />
              </span>
              <div>
                <h3>No hidden assumptions</h3>
                <p>
                  Rates and fees are never invented. A real quote is required before any exchange.
                </p>
              </div>
            </div>
          </div>
        </Panel>
      </div>
      <ConfirmationDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Swap input preview"
        label="Close preview"
        onConfirm={() => {
          setConfirm(false);
          setReviewed(true);
        }}
      >
        <div className="detail-list">
          <div>
            <span>From</span>
            <strong>
              {amount} {from}
            </strong>
          </div>
          <div>
            <span>To</span>
            <strong>{to}</strong>
          </div>
          <div>
            <span>Quote</span>
            <span>Unavailable · No exchange possible</span>
          </div>
        </div>
      </ConfirmationDialog>
    </>
  );
}
type Ticket = { id: string; subject: string; message: string; status: string; replies: string[] };
export function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [create, setCreate] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [reply, setReply] = useState("");
  return (
    <>
      <PageHeading
        title="Support"
        description="A little help goes a long way. We’re here for your next question."
      >
        <Button onClick={() => setCreate(true)}>
          <Plus size={16} /> Create demo ticket
        </Button>
      </PageHeading>
      <Notice>
        Tickets stay in this demo page only. Nothing is sent to a support team; drafts reset when
        you leave or reload.
      </Notice>
      <div className="support-cards">
        <Panel>
          <LifeBuoy size={24} />
          <h3>Account & access</h3>
          <p>Sign-in, profile, and account settings.</p>
        </Panel>
        <Panel>
          <ArrowLeftRight size={24} />
          <h3>Transfers & transactions</h3>
          <p>Deposits, withdrawals, and asset movement.</p>
        </Panel>
        <Panel>
          <Layers size={24} />
          <h3>Investments & earnings</h3>
          <p>Product terms, positions, and recorded earnings.</p>
        </Panel>
      </div>
      <Panel className="mt-6">
        <div className="section-heading">
          <h2>Your tickets</h2>
          <span className="muted text-sm">{tickets.length} demo drafts</span>
        </div>
        {tickets.length ? (
          tickets.map((t) => (
            <button className="ticket-row" key={t.id} onClick={() => setSelected(t)}>
              <span className="stat-icon">
                <LifeBuoy size={19} />
              </span>
              <span>
                <strong>{t.subject}</strong>
                <small>{t.id} · Demo draft, not sent</small>
              </span>
              <StatusBadge status={t.status} />
              <ArrowUpRight size={17} />
            </button>
          ))
        ) : (
          <EmptyState
            title="A clean slate"
            description="You don’t have any support tickets. Create a demo draft to explore the conversation view."
          />
        )}
      </Panel>
      <Dialog open={create} onOpenChange={setCreate}>
        <DialogContent>
          <DialogTitle>Create demo ticket</DialogTitle>
          <DialogDescription>This draft is not sent or saved outside this page.</DialogDescription>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setTickets([
                ...tickets,
                {
                  id: `DEMO-TICKET-${tickets.length + 1}`,
                  subject,
                  message,
                  status: "Draft",
                  replies: [],
                },
              ]);
              setCreate(false);
              setSubject("");
              setMessage("");
            }}
          >
            <Field label="Ticket subject">
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="How can we help?"
              />
            </Field>
            <Field label="Message">
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us a little more…"
              />
            </Field>
            <Button className="w-full" type="submit">
              Save demo draft
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent>
          <DialogTitle>{selected?.subject ?? "Conversation"}</DialogTitle>
          <DialogDescription>Demo conversation. Messages are not sent to anyone.</DialogDescription>
          {selected && (
            <>
              <div className="conversation">
                <div className="message-bubble">
                  <small>You · Demo draft</small>
                  <p>{selected.message}</p>
                </div>
                {selected.replies.map((r, i) => (
                  <div className="message-bubble" key={i}>
                    <small>You · Unsent follow-up</small>
                    <p>{r}</p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const updated = { ...selected, replies: [...selected.replies, reply] };
                  setSelected(updated);
                  setTickets(tickets.map((t) => (t.id === updated.id ? updated : t)));
                  setReply("");
                }}
              >
                <Field label="Reply">
                  <textarea
                    required
                    rows={3}
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Add an unsent follow-up…"
                  />
                </Field>
                <Button type="submit">
                  Add demo reply <Send size={15} />
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
export function SettingsPage() {
  const [name, setName] = useState("Jamie Davis");
  const [email, setEmail] = useState("jamie@example.com");
  const [saved, setSaved] = useState(false);
  const [security, setSecurity] = useState(false);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [securityMessage, setSecurityMessage] = useState("");
  const [sessions, setSessions] = useState(["Demo desktop session", "Demo mobile session"]);
  return (
    <>
      <PageHeading title="Settings" description="Your workspace, just the way you like it." />
      <Notice>
        Profile and preferences are demo-only and reset when you leave this page. No account or
        security changes are applied.
      </Notice>
      <div className="two-column">
        <div>
          <Panel className="form-panel">
            <h2>Personal information</h2>
            <div className="profile-setting">
              <span className="avatar large">JD</span>
              <div>
                <h3>Demo profile</h3>
                <p>Make yourself at home.</p>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSaved(true);
              }}
            >
              <Field label="Full name">
                <input
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSaved(false);
                  }}
                />
              </Field>
              <Field label="Email address">
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSaved(false);
                  }}
                />
              </Field>
              <Button type="submit">Preview profile changes</Button>
              {saved && (
                <p className="positive mt-4 text-sm" role="status">
                  Demo profile preview updated. No real account was changed.
                </p>
              )}
            </form>
          </Panel>
          <Panel className="form-panel mt-6">
            <h2>Notification preferences</h2>
            {[
              ["Transaction updates", "Deposits, withdrawals, and account activity."],
              ["Investment updates", "Position status and maturity reminders."],
              ["Product news", "Occasional news about the platform."],
            ].map(([label, desc]) => (
              <div className="preference" key={label}>
                <div>
                  <h3>{label}</h3>
                  <p>{desc}</p>
                </div>
                <Switch aria-label={label} defaultChecked={label !== "Product news"} />
              </div>
            ))}
          </Panel>
        </div>
        <div>
          <Panel className="form-panel">
            <div className="section-heading">
              <h2>Security</h2>
              <ShieldCheck size={21} />
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSecurityMessage(
                  newPassword !== confirmPassword
                    ? "The new passwords don’t match."
                    : "Password preview validated. No real password was changed.",
                );
              }}
            >
              <Field label="Current password">
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>
              <Field label="New password">
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </Field>
              <Field label="Confirm new password">
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </Field>
              <p className="form-hint">
                Use at least 8 characters. Do not enter a real password in this demo.
              </p>
              <Button variant="outline" type="submit">
                Preview password change
              </Button>
              {securityMessage && (
                <p role="status" className="muted mt-4 text-sm">
                  {securityMessage}
                </p>
              )}
            </form>
            <div className="preference">
              <div>
                <h3>Two-factor authentication</h3>
                <p>Not configured in demo mode.</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => setSecurity(true)}>
                Set up
              </Button>
            </div>
          </Panel>
          <Panel className="form-panel mt-6">
            <h2>Active sessions</h2>
            {sessions.map((session, i) => (
              <div className="session-row" key={session}>
                {i === 0 ? <Monitor size={21} /> : <Smartphone size={21} />}
                <div>
                  <h3>{session}</h3>
                  <p>
                    {i === 0 ? "Current demo session" : "Illustrative device · Not a real session"}
                  </p>
                </div>
                {i === 0 ? (
                  <span className="small-demo">CURRENT</span>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSessions(sessions.filter((s) => s !== session))}
                  >
                    Remove preview
                  </Button>
                )}
              </div>
            ))}
            <p className="form-hint">Removing a preview does not sign out any real device.</p>
          </Panel>
        </div>
      </div>
      <Dialog open={security} onOpenChange={setSecurity}>
        <DialogContent>
          <DialogTitle>Two-factor authentication</DialogTitle>
          <DialogDescription>
            No authentication provider is connected. This is a setup preview only.
          </DialogDescription>
          <div className="security-note">
            <Lock size={35} />
            <h3>Add another layer of protection.</h3>
            <p>
              A real setup will provide an authenticator QR code, require a verification code, and
              supply recovery codes. No secrets are generated in this demo.
            </p>
          </div>
          <Button onClick={() => setSecurity(false)}>Got it</Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
