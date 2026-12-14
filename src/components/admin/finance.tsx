import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, useNavigate, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Eye, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { z } from "zod";
import { adminFinancialOptions } from "@/lib/admin.queries";
import {
  canManageFinance,
  financialInput,
  type FinancialRow,
  type depositRowSchema,
  type withdrawalRowSchema,
} from "@/lib/admin-finance";
import {
  completeAdminWithdrawal,
  processAdminWithdrawal,
  reviewAdminDeposit,
  reviewAdminWithdrawal,
} from "@/lib/admin-finance.functions";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Pagination } from "./users";

const gate = getRouteApi("/_admin");
type Deposit = z.infer<typeof depositRowSchema>;
type Withdrawal = z.infer<typeof withdrawalRowSchema>;
type Action = "approved" | "rejected" | "processing" | "completed";

export function AdminDeposits() {
  return <FinancialGate kind="deposits" />;
}
export function AdminWithdrawals() {
  return <FinancialGate kind="withdrawals" />;
}
function FinancialGate({ kind }: { kind: "deposits" | "withdrawals" }) {
  const { adminAccess } = gate.useRouteContext();
  if (!canManageFinance(adminAccess.roles))
    return <Restricted title={kind === "deposits" ? "Deposits" : "Withdrawals"} />;
  return <FinancialRecords kind={kind} />;
}
function Restricted({ title }: { title: string }) {
  return (
    <div className="admin-state">
      <h1>{title} restricted</h1>
      <p>Your verified staff role does not permit financial administration.</p>
    </div>
  );
}
function FinancialRecords({ kind }: { kind: "deposits" | "withdrawals" }) {
  const depositView = kind === "deposits";
  const search = financialInput(useSearch({ strict: false }));
  const rawSearch = useSearch({ strict: false });
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(adminFinancialOptions(kind, search));
  const rows: FinancialRow[] = data.rows;
  const [selected, setSelected] = useState<FinancialRow | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [reason, setReason] = useState("");
  const [reference, setReference] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const queryClient = useQueryClient();
  const reviewDeposit = useServerFn(reviewAdminDeposit);
  const reviewWithdrawal = useServerFn(reviewAdminWithdrawal);
  const processWithdrawal = useServerFn(processAdminWithdrawal);
  const completeWithdrawal = useServerFn(completeAdminWithdrawal);
  const mutation = useMutation({
    mutationFn: async (input: {
      row: FinancialRow;
      action: Action;
      reason: string;
      reference: string;
    }) => {
      if (depositView)
        return reviewDeposit({
          data: {
            id: input.row.id,
            decision: input.action === "approved" ? "approved" : "rejected",
            reason: input.reason,
          },
        });
      if (input.action === "processing") return processWithdrawal({ data: { id: input.row.id } });
      if (input.action === "completed")
        return completeWithdrawal({
          data: { id: input.row.id, reference: input.reference, confirmed: true },
        });
      return reviewWithdrawal({
        data: { id: input.row.id, decision: input.action, reason: input.reason },
      });
    },
    onSuccess: async () => {
      toast.success(`${depositView ? "Deposit" : "Withdrawal"} updated`);
      setAction(null);
      setSelected(null);
      setReason("");
      setReference("");
      setConfirmed(false);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (error) => toast.error(error.message),
  });
  const openAction = (next: Action) => {
    setReason("");
    setReference("");
    setConfirmed(false);
    setAction(next);
  };
  const statuses = depositView
    ? ["pending", "approved", "rejected"]
    : ["pending", "approved", "processing", "completed", "rejected"];
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">FINANCIAL MANAGEMENT</span>
          <h1>{depositView ? "Deposits" : "Withdrawals"}</h1>
          <p>
            {depositView
              ? "Review genuine submissions and their payment references."
              : "Review requests, track processing and confirm actual payment completion."}
          </p>
        </div>
        <span className="admin-tag">Atomic reviews</span>
      </div>
      <div className="admin-source-banner">
        <div>
          <strong>No payment provider is connected</strong>
          <p>
            Only real submitted records appear here. Demo Deposit and Withdraw previews never create
            these records or payment confirmations.
          </p>
        </div>
      </div>
      <section className="admin-panel">
        <div className="admin-table-toolbar">
          <label className="admin-search">
            <Search size={17} />
            <input
              aria-label={`Search ${kind}`}
              placeholder={
                depositView
                  ? "Search user, email, deposit or transaction ID…"
                  : "Search user, email, withdrawal ID or wallet…"
              }
              value={search.q}
              onChange={(event) =>
                void navigate({
                  to: ".",
                  search: { ...rawSearch, q: event.target.value, page: 1 },
                  replace: true,
                })
              }
            />
          </label>
          <label className="admin-sort">
            Status
            <select
              aria-label={`Filter ${kind} status`}
              value={statuses.includes(search.status) ? search.status : "all"}
              onChange={(event) =>
                void navigate({
                  to: ".",
                  search: { ...rawSearch, status: event.target.value, page: 1 },
                })
              }
            >
              <option value="all">All statuses</option>
              {statuses.map((status) => (
                <option value={status} key={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <span>{data.total} records</span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>{depositView ? "Transaction hash" : "Wallet address"}</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td data-label="User">
                    <strong>{row.username || "Username not set"}</strong>
                    <span className="admin-table-sub">{row.email}</span>
                  </td>
                  <td data-label="Amount">
                    <strong>
                      {row.amount} {row.currency}
                    </strong>
                  </td>
                  <td data-label="Payment">{row.payment_method}</td>
                  <td data-label={depositView ? "Transaction hash" : "Wallet address"}>
                    <span className="admin-mono">
                      {"transaction_hash" in row ? row.transaction_hash : row.wallet_address}
                    </span>
                  </td>
                  <td data-label="Submitted">
                    {new Date(row.submitted_at).toLocaleString("en-US")}
                  </td>
                  <td data-label="Status">
                    <span className={`admin-status ${row.status}`}>{row.status}</span>
                  </td>
                  <td data-label="Details">
                    <button
                      className="admin-icon-button"
                      aria-label={`View ${depositView ? "deposit" : "withdrawal"} ${row.id}`}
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
        {!rows.length && (
          <div className="admin-empty">
            <h3>No real {kind} found</h3>
            <p>
              Records appear only after genuine submissions. Try another search or status filter.
            </p>
          </div>
        )}
        <Pagination
          page={search.page}
          total={data.total}
          onPage={(page) => void navigate({ to: ".", search: { ...rawSearch, page } })}
        />
      </section>
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="admin-record-dialog">
          <DialogTitle>{depositView ? "Deposit" : "Withdrawal"} details</DialogTitle>
          <DialogDescription>
            Review the actual submitted record. A reviewed record cannot be approved twice.
          </DialogDescription>
          {selected && (
            <>
              <dl className="admin-detail-grid">
                <Detail label="Record ID" value={selected.id} />
                <Detail label="User ID" value={selected.user_id} />
                <Detail label="Username" value={selected.username || "Not set"} />
                <Detail label="Email" value={selected.email ?? "Not supplied"} />
                <Detail label="Amount" value={`${selected.amount} ${selected.currency}`} />
                <Detail label="Payment method" value={selected.payment_method} />
                <Detail label="Status" value={selected.status} />
                <Detail
                  label="Submitted"
                  value={new Date(selected.submitted_at).toLocaleString("en-US")}
                />
                {"transaction_hash" in selected ? (
                  <Detail label="Transaction hash" value={selected.transaction_hash} />
                ) : (
                  <>
                    <Detail label="Wallet address" value={selected.wallet_address} />
                    <Detail
                      label="Payment confirmation"
                      value={selected.payment_reference ?? "Not provided"}
                    />
                  </>
                )}
                <Detail label="Administrative reason" value={selected.admin_reason ?? "None"} />
                <Detail
                  label="Reviewed"
                  value={
                    selected.reviewed_at
                      ? new Date(selected.reviewed_at).toLocaleString("en-US")
                      : "Not reviewed"
                  }
                />
              </dl>
              <div className="admin-record-actions">
                {selected.status === "pending" && (
                  <button className="admin-primary" onClick={() => openAction("approved")}>
                    Approve {depositView ? "deposit" : "withdrawal"}
                  </button>
                )}
                {(selected.status === "pending" ||
                  (!depositView && selected.status === "approved")) && (
                  <button className="admin-danger-outline" onClick={() => openAction("rejected")}>
                    Reject with reason
                  </button>
                )}
                {!depositView && selected.status === "approved" && (
                  <button className="admin-primary" onClick={() => openAction("processing")}>
                    Start processing
                  </button>
                )}
                {!depositView && selected.status === "processing" && (
                  <button className="admin-primary" onClick={() => openAction("completed")}>
                    Confirm payment & complete
                  </button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={action !== null}
        onOpenChange={(open) => !open && !mutation.isPending && setAction(null)}
      >
        <DialogContent>
          <DialogTitle>
            {action === "approved"
              ? "Approve this record?"
              : action === "rejected"
                ? "Reject this record?"
                : action === "processing"
                  ? "Start withdrawal processing?"
                  : "Confirm actual withdrawal payment?"}
          </DialogTitle>
          <DialogDescription>
            {action === "approved" && depositView
              ? "Approval credits the stored available balance once. Confirm that you reviewed the submitted transaction hash."
              : action === "approved"
                ? "Approval authorizes processing; it does not mark the withdrawal as paid."
                : action === "rejected"
                  ? "Provide an administrative reason. A rejected withdrawal releases its locked funds once."
                  : action === "processing"
                    ? "This records processing only. Completion remains locked until actual payment confirmation."
                    : "Enter the real provider or blockchain payment reference. Never use a made-up confirmation."}
          </DialogDescription>
          {action === "rejected" && (
            <label className="admin-field">
              Administrative reason
              <textarea
                required
                minLength={3}
                maxLength={1000}
                rows={4}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain this rejection…"
              />
            </label>
          )}
          {action === "completed" && (
            <>
              <label className="admin-field">
                Payment confirmation reference
                <input
                  required
                  minLength={3}
                  maxLength={255}
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  placeholder="Actual transaction or provider reference"
                />
              </label>
              <label className="admin-check">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(event) => setConfirmed(event.target.checked)}
                />{" "}
                I verified this payment outside Quvio.
              </label>
            </>
          )}
          <div className="admin-dialog-actions">
            <button disabled={mutation.isPending} onClick={() => setAction(null)}>
              Cancel
            </button>
            <button
              className={action === "rejected" ? "admin-danger" : "admin-primary"}
              disabled={
                mutation.isPending ||
                !selected ||
                (action === "rejected" && reason.trim().length < 3) ||
                (action === "completed" && (reference.trim().length < 3 || !confirmed))
              }
              onClick={() =>
                selected &&
                action &&
                mutation.mutate({
                  row: selected,
                  action,
                  reason: reason.trim(),
                  reference: reference.trim(),
                })
              }
            >
              {mutation.isPending ? "Saving…" : "Confirm action"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="admin-detail-item">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
