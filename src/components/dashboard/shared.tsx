import { useState, type ReactNode } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Inbox,
  LoaderCircle,
  Check,
  Info,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { money, type Transaction } from "@/data/demo";
export { Button };
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{children}</section>;
}
export function PageHeading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`status ${status === "Pending" ? "pending" : status === "Completed" || status === "Active" ? "success" : ""}`}
    >
      <span />
      {status}
    </span>
  );
}
export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Inbox size={24} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
export function LoadingState() {
  return (
    <div role="status" className="empty-state">
      <LoaderCircle className="animate-spin" />
      Loading your dashboard…
    </div>
  );
}
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="notice">
      <Info size={16} />
      <span>{children}</span>
    </div>
  );
}
export function ConfirmationDialog({
  open,
  onOpenChange,
  title,
  children,
  onConfirm,
  label = "Confirm demo preview",
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  children: ReactNode;
  onConfirm: () => void;
  label?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl max-w-[calc(100%-2rem)] sm:max-w-md">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          This is a demo preview. No funds will move and no request will be sent.
        </DialogDescription>
        {children}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>{label}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export function StatCard({
  label,
  value,
  icon,
  detail,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  detail?: string;
}) {
  return (
    <Panel className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <strong className="financial">{value}</strong>
      {detail ? <p>{detail}</p> : null}
    </Panel>
  );
}
export function TransactionTable({
  rows,
  compact = false,
}: {
  rows: Transaction[];
  compact?: boolean;
}) {
  const [selected, setSelected] = useState<Transaction | null>(null);
  return (
    <>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Transaction</th>
              <th>Amount</th>
              <th>Asset</th>
              <th>Date</th>
              <th>Status</th>
              <th>
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <div className="transaction-type">
                    <span className={`transaction-icon ${row.amount < 0 ? "outgoing" : ""}`}>
                      {row.amount < 0 ? <ArrowUpRight size={17} /> : <ArrowDownLeft size={17} />}
                    </span>
                    <span>
                      {row.type}
                      <small>{row.id}</small>
                    </span>
                  </div>
                </td>
                <td className={`financial ${row.amount > 0 ? "positive" : ""}`}>
                  {row.amount > 0 ? "+" : "−"}
                  {money(Math.abs(row.amount))}
                </td>
                <td>
                  <span className="asset-tag">{row.asset}</span>
                </td>
                <td className="muted">
                  {new Date(`${row.date}T12:00:00`).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </td>
                <td>
                  <StatusBadge status={row.status} />
                </td>
                <td>
                  <button
                    className="icon-button"
                    aria-label={`Details for ${row.id}`}
                    onClick={() => setSelected(row)}
                  >
                    <ChevronRight size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && (
        <EmptyState
          title="No transactions found"
          description="Try adjusting your search or date filters."
        />
      )}
      {compact && (
        <div className="table-footer">
          <span>Showing your latest demo transactions</span>
          <Link to="/transactions">
            View all transactions <ArrowUpRight size={14} />
          </Link>
        </div>
      )}
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent
          className="rounded-2xl max-w-[calc(100%-2rem)] sm:max-w-md"
          aria-describedby={undefined}
        >
          <DialogTitle>Transaction details</DialogTitle>
          {selected && (
            <div className="detail-list">
              {Object.entries(selected)
                .filter(
                  ([key]) =>
                    selected.type !== "Withdrawal" || (key !== "type" && key !== "network"),
                )
                .map(([key, value]) => (
                  <div key={key}>
                    <span className="capitalize muted">
                      {key === "id"
                        ? "Tx Id"
                        : key === "asset" && selected.type === "Withdrawal"
                          ? "Payment System"
                          : key}
                    </span>
                    <span>{key === "amount" ? money(Number(value)) : value}</span>
                  </div>
                ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check size={15} /> : null}
      {copied ? "Copied" : label}
    </Button>
  );
}
