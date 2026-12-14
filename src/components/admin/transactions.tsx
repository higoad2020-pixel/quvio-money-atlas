import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, useNavigate, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download, Eye, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { z } from "zod";
import { adminTransactionsOptions } from "@/lib/admin.queries";
import { canManageFinance, transactionInput, type transactionRowSchema } from "@/lib/admin-finance";
import { exportAdminTransactions } from "@/lib/admin-finance.functions";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Pagination } from "./users";

const gate = getRouteApi("/_admin");
type Transaction = z.infer<typeof transactionRowSchema>;
export function AdminTransactions() {
  const { adminAccess } = gate.useRouteContext();
  if (!canManageFinance(adminAccess.roles))
    return (
      <div className="admin-state">
        <h1>Transactions restricted</h1>
        <p>Your verified staff role does not permit financial reporting.</p>
      </div>
    );
  return <TransactionRecords />;
}
function TransactionRecords() {
  const search = transactionInput(useSearch({ strict: false }));
  const rawSearch = useSearch({ strict: false });
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(adminTransactionsOptions(search));
  const [selected, setSelected] = useState<Transaction | null>(null);
  const exportFn = useServerFn(exportAdminTransactions);
  const exportMutation = useMutation({
    mutationFn: () => exportFn({ data: search }),
    onSuccess: (result) => {
      const url = URL.createObjectURL(new Blob([result.csv], { type: "text/csv;charset=utf-8" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `quvio-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success(
        `Exported ${result.exported} real transaction${result.exported === 1 ? "" : "s"}`,
      );
    },
    onError: (error) => toast.error(error.message),
  });
  const update = (values: Record<string, string | number>) =>
    void navigate({ to: ".", search: { ...rawSearch, ...values }, replace: true });
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">FINANCIAL MANAGEMENT</span>
          <h1>Transactions</h1>
          <p>
            Actual deposits, withdrawals, bonuses and penalties with server-generated CSV export.
          </p>
        </div>
        <button
          className="admin-primary admin-export"
          disabled={!data.total || exportMutation.isPending}
          onClick={() => exportMutation.mutate()}
        >
          <Download size={15} />
          {exportMutation.isPending ? "Exporting…" : "Export CSV"}
        </button>
      </div>
      <section className="admin-panel">
        <div className="admin-table-toolbar admin-transaction-filters">
          <label className="admin-search">
            <Search size={17} />
            <input
              aria-label="Search transactions"
              placeholder="Search user, email or transaction ID…"
              value={search.q}
              onChange={(event) => update({ q: event.target.value, page: 1 })}
            />
          </label>
          <Filter
            label="Type"
            value={search.kind}
            onChange={(value) => update({ kind: value, page: 1 })}
            options={["all", "deposit", "withdrawal", "bonus", "penalty"]}
          />
          <Filter
            label="Status"
            value={search.status}
            onChange={(value) => update({ status: value, page: 1 })}
            options={["all", "pending", "completed", "rejected"]}
          />
          <label className="admin-sort">
            From
            <input
              aria-label="Transactions from date"
              type="date"
              value={search.from}
              onChange={(event) => update({ from: event.target.value, page: 1 })}
            />
          </label>
          <label className="admin-sort">
            To
            <input
              aria-label="Transactions to date"
              type="date"
              value={search.to}
              onChange={(event) => update({ to: event.target.value, page: 1 })}
            />
          </label>
          <label className="admin-sort">
            Min
            <input
              aria-label="Minimum transaction amount"
              type="number"
              min="0"
              step="any"
              value={rawSearch.min ?? ""}
              onChange={(event) => update({ min: event.target.value, page: 1 })}
            />
          </label>
          <label className="admin-sort">
            Max
            <input
              aria-label="Maximum transaction amount"
              type="number"
              min="0"
              step="any"
              value={rawSearch.max ?? ""}
              onChange={(event) => update({ max: event.target.value, page: 1 })}
            />
          </label>
          <span>{data.total} records</span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>User</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.id}>
                  <td data-label="Transaction">
                    <strong className="admin-mono">{row.id}</strong>
                  </td>
                  <td data-label="User">
                    <strong>{row.username || "Username not set"}</strong>
                    <span className="admin-table-sub">{row.email}</span>
                  </td>
                  <td data-label="Type">
                    {row.kind} · {row.direction}
                  </td>
                  <td data-label="Amount">
                    <strong>
                      {row.amount} {row.currency}
                    </strong>
                  </td>
                  <td data-label="Status">
                    <span className={`admin-status ${row.status}`}>{row.status}</span>
                  </td>
                  <td data-label="Date">{new Date(row.created_at).toLocaleString("en-US")}</td>
                  <td data-label="Details">
                    <button
                      className="admin-icon-button"
                      aria-label={`View transaction ${row.id}`}
                      onClick={() => setSelected(row)}
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!data.rows.length && (
          <div className="admin-empty">
            <h3>No real transactions found</h3>
            <p>
              Adjust the filters or wait for genuine financial records. Demo activity is excluded.
            </p>
          </div>
        )}
        <Pagination page={search.page} total={data.total} onPage={(page) => update({ page })} />
      </section>
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogTitle>Transaction details</DialogTitle>
          <DialogDescription>
            Immutable financial event details from the connected ledger.
          </DialogDescription>
          {selected && (
            <dl className="admin-detail-grid">
              {Object.entries({
                "Transaction ID": selected.id,
                "User ID": selected.user_id,
                Username: selected.username || "Not set",
                Email: selected.email ?? "Not supplied",
                Type: selected.kind,
                Direction: selected.direction,
                Amount: `${selected.amount} ${selected.currency}`,
                Status: selected.status,
                "Reference ID": selected.reference_id,
                Reference: selected.reference_label || "None",
                Created: new Date(selected.created_at).toLocaleString("en-US"),
              }).map(([label, value]) => (
                <div className="admin-detail-item" key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
function Filter({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="admin-sort">
      {label}
      <select
        aria-label={`Filter transaction ${label.toLowerCase()}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
