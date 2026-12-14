import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, useNavigate, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Eye, Search, ShieldAlert, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { canReadDirectory } from "@/lib/admin";
import {
  adminUserDetailsOptions,
  adminUsersOptions,
  adminAdjustmentsOptions,
} from "@/lib/admin.queries";
import { applyAdminAdjustment } from "@/lib/admin-adjustments.functions";
import type { AdjustmentInput } from "@/lib/admin-adjustments";
import {
  changeAdminAccountStatus,
  deleteAdminAccount,
  updateAdminUsername,
} from "@/lib/admin-users.functions";
import {
  adminUsernameMessage,
  adminUsernamePattern,
  adminUsernameSchema,
  formatBalance,
  userDirectoryInput,
  type adminUserDetailsSchema,
} from "@/lib/admin-users";
import type { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { UserAdjustmentForm } from "./user-adjustment";

const gate = getRouteApi("/_admin");
type UserDetails = z.infer<typeof adminUserDetailsSchema>;
type PendingAction = "suspend" | "reactivate" | "delete" | null;

export function AdminUsers() {
  const { adminAccess } = gate.useRouteContext();
  if (!canReadDirectory(adminAccess.roles, false)) {
    return (
      <div className="admin-state">
        <h1>Restricted module</h1>
        <p>Your verified staff role does not permit access to customer accounts.</p>
      </div>
    );
  }
  return (
    <UserRecords canManage={adminAccess.roles.some((r) => r === "super_admin" || r === "admin")} />
  );
}

function UserRecords({ canManage }: { canManage: boolean }) {
  const search = userDirectoryInput(useSearch({ strict: false }));
  const rawSearch = useSearch({ strict: false });
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(adminUsersOptions(search));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [adjustmentAction, setAdjustmentAction] = useState<"bonus" | "penalty" | null>(null);
  const queryClient = useQueryClient();
  const detailsQuery = useQuery({
    ...adminUserDetailsOptions(selectedId ?? "00000000-0000-0000-0000-000000000000"),
    enabled: selectedId !== null,
  });
  const selected = detailsQuery.data;
  const historyQuery = useQuery({
    ...adminAdjustmentsOptions(selectedId ?? "00000000-0000-0000-0000-000000000000"),
    enabled: selectedId !== null,
  });
  const adjustmentFn = useServerFn(applyAdminAdjustment);
  const adjustmentMutation = useMutation({
    mutationFn: (input: AdjustmentInput) => adjustmentFn({ data: input }),
    onSuccess: async (result, input) => {
      toast.success(
        result.duplicate
          ? "Adjustment already recorded; balance was not changed again"
          : `${input.action === "bonus" ? "Bonus credited" : "Penalty debited"}: ${input.amount} ${result.currency}`,
      );
      setAdjustmentAction(null);
      await invalidate();
    },
  });
  const updateFn = useServerFn(updateAdminUsername);
  const statusFn = useServerFn(changeAdminAccountStatus);
  const deleteFn = useServerFn(deleteAdminAccount);
  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
  };
  const usernameMutation = useMutation({
    mutationFn: (value: { userId: string; username: string }) => updateFn({ data: value }),
    onSuccess: async () => {
      toast.success("Username updated");
      await invalidate();
    },
    onError: (error) => toast.error(error.message),
  });
  const statusMutation = useMutation({
    mutationFn: (value: { userId: string; status: "active" | "suspended" }) =>
      statusFn({ data: value }),
    onSuccess: async () => {
      toast.success("Account status updated");
      setPendingAction(null);
      await invalidate();
    },
    onError: (error) => toast.error(error.message),
  });
  const deleteMutation = useMutation({
    mutationFn: (userId: string) => deleteFn({ data: { userId } }),
    onSuccess: async (result) => {
      if (result.auditRecorded) toast.success("Account permanently deleted");
      else toast.warning("Account deleted, but its audit record could not be saved");
      setPendingAction(null);
      setSelectedId(null);
      await invalidate();
    },
    onError: (error) => toast.error(error.message),
  });
  const openDetails = (id: string) => {
    setUsername(null);
    setSelectedId(id);
  };
  const busy = statusMutation.isPending || deleteMutation.isPending;

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">USER MANAGEMENT</span>
          <h1>All Users</h1>
          <p>Real accounts, statuses, balances and connected customer history.</p>
        </div>
        <span className="admin-tag">Live records</span>
      </div>
      <section className="admin-panel">
        <div className="admin-table-toolbar">
          <label className="admin-search">
            <Search size={17} />
            <input
              aria-label="Search users"
              placeholder="Search name, email or user ID…"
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
              aria-label="Filter account status"
              value={search.status}
              onChange={(event) =>
                void navigate({
                  to: ".",
                  search: { ...rawSearch, status: event.target.value, page: 1 },
                })
              }
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </label>
          <label className="admin-sort">
            Sort by
            <select
              aria-label="Sort records"
              value={search.sort}
              onChange={(event) =>
                void navigate({
                  to: ".",
                  search: { ...rawSearch, sort: event.target.value, page: 1 },
                })
              }
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Username</option>
            </select>
          </label>
          <span>{data.total} accounts</span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Status</th>
                <th>Balance</th>
                <th>Registered</th>
                <th>Last sign-in</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((user) => (
                <tr key={user.id}>
                  <td data-label="User">
                    <strong>{user.username || "Username not set"}</strong>
                  </td>
                  <td data-label="Email">{user.email ?? "Not supplied"}</td>
                  <td data-label="Status">
                    <span className={`admin-status ${user.status}`}>{user.status}</span>
                  </td>
                  <td data-label="Balance">
                    {user.balances.length
                      ? user.balances.map((balance) => (
                          <span className="admin-balance" key={balance.currency}>
                            {formatBalance(balance.available, balance.currency)}
                          </span>
                        ))
                      : "No balance record"}
                  </td>
                  <td data-label="Registered">
                    {new Date(user.created_at).toLocaleDateString("en-US")}
                  </td>
                  <td data-label="Last sign-in">
                    {user.last_sign_in_at
                      ? new Date(user.last_sign_in_at).toLocaleDateString("en-US")
                      : "Never"}
                  </td>
                  <td data-label="Actions">
                    <button
                      className="admin-icon-button"
                      aria-label={`View account ${user.username || user.id}`}
                      onClick={() => openDetails(user.id)}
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
            <h3>No matching accounts</h3>
            <p>Try another search or status filter. No demo accounts are inserted.</p>
          </div>
        )}
        <Pagination
          page={search.page}
          total={data.total}
          onPage={(page) => void navigate({ to: ".", search: { ...rawSearch, page } })}
        />
      </section>

      <Dialog open={selectedId !== null} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="admin-record-dialog">
          <DialogTitle>Full account details</DialogTitle>
          <DialogDescription>
            Live account data only. Authentication credentials and staff roles are never editable
            here.
          </DialogDescription>
          {detailsQuery.isPending && <p className="admin-panel-note">Loading account details…</p>}
          {detailsQuery.isError && <p className="admin-error">{detailsQuery.error.message}</p>}
          {selected && (
            <AccountDetails
              account={selected}
              canManage={canManage}
              username={username}
              setUsername={setUsername}
              saving={usernameMutation.isPending}
              onSave={() =>
                usernameMutation.mutate({
                  userId: selected.id,
                  username: username ?? selected.username,
                })
              }
              onAction={setPendingAction}
              onAdjustment={(action) => {
                adjustmentMutation.reset();
                setAdjustmentAction(action);
              }}
            />
          )}
          {selected && (
            <section className="admin-detail-section">
              <h3>Bonus and penalty history</h3>
              {historyQuery.isPending && <p className="admin-muted">Loading adjustments…</p>}
              {historyQuery.isError && <p className="admin-error">{historyQuery.error.message}</p>}
              {historyQuery.data?.length === 0 && (
                <p className="admin-muted">No bonus or penalty adjustments recorded.</p>
              )}
              {historyQuery.data?.map((row) => (
                <div className="admin-history-row" key={row.id}>
                  <strong>
                    {row.action} · {formatBalance(row.amount, row.currency)}
                  </strong>
                  <span>
                    {row.adjustment_type} · {row.payment_system}
                  </span>
                  <span>Balance after: {formatBalance(row.balance_after, row.currency)}</span>
                  <span>{new Date(row.created_at).toLocaleString("en-US")}</span>
                </div>
              ))}
            </section>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={adjustmentAction !== null}
        onOpenChange={(open) => !open && !adjustmentMutation.isPending && setAdjustmentAction(null)}
      >
        <DialogContent>
          <DialogTitle>
            {adjustmentAction === "penalty" ? "Send penalty" : "Send bonus"}
          </DialogTitle>
          <DialogDescription>
            Record an administrative adjustment for the selected user. This does not send an
            external payment.
          </DialogDescription>
          {selected && adjustmentAction && (
            <>
              <p className="admin-confirm-target">
                {selected.username || selected.email || selected.id}
              </p>
              <p className="admin-panel-note">
                {adjustmentAction === "bonus"
                  ? "Bonus adds to the selected currency’s available balance."
                  : "Penalty subtracts from the selected currency’s available balance. Locked funds cannot be used."}{" "}
                Every adjustment is saved in transaction history and the audit log.
              </p>
              <UserAdjustmentForm
                key={`${selected.id}-${adjustmentAction}`}
                userId={selected.id}
                action={adjustmentAction}
                balances={selected.balances}
                busy={adjustmentMutation.isPending}
                enabled={canManage}
                saveError={adjustmentMutation.error?.message ?? ""}
                onSubmit={(input) => adjustmentMutation.mutate(input)}
                onCancel={() => setAdjustmentAction(null)}
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={pendingAction !== null}
        onOpenChange={(open) => !open && !busy && setPendingAction(null)}
      >
        <DialogContent>
          <DialogTitle>
            {pendingAction === "delete"
              ? "Permanently delete this account?"
              : `${pendingAction === "suspend" ? "Suspend" : "Reactivate"} this account?`}
          </DialogTitle>
          <DialogDescription>
            {pendingAction === "delete"
              ? "This removes the account and profile. Stored financial and support records remain attributable to its user ID for audit purposes. This cannot be undone."
              : pendingAction === "suspend"
                ? "The customer will be blocked from signing in until reactivated. Existing customer records are retained."
                : "The customer will be able to sign in again. Existing records remain unchanged."}
          </DialogDescription>
          {selected && (
            <p className="admin-confirm-target">
              {selected.username || selected.email || selected.id}
            </p>
          )}
          <div className="admin-dialog-actions">
            <button disabled={busy} onClick={() => setPendingAction(null)}>
              Cancel
            </button>
            <button
              className={pendingAction === "delete" ? "admin-danger" : "admin-primary"}
              disabled={busy || !selected}
              onClick={() => {
                if (!selected) return;
                if (pendingAction === "delete") deleteMutation.mutate(selected.id);
                else if (pendingAction)
                  statusMutation.mutate({
                    userId: selected.id,
                    status: pendingAction === "suspend" ? "suspended" : "active",
                  });
              }}
            >
              {busy
                ? "Working…"
                : pendingAction === "delete"
                  ? "Delete permanently"
                  : "Confirm status change"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function AccountDetails({
  account,
  canManage,
  username,
  setUsername,
  saving,
  onSave,
  onAction,
  onAdjustment,
}: {
  account: UserDetails;
  canManage: boolean;
  username: string | null;
  setUsername: (value: string) => void;
  saving: boolean;
  onSave: () => void;
  onAction: (action: PendingAction) => void;
  onAdjustment: (action: "bonus" | "penalty") => void;
}) {
  const [usernameError, setUsernameError] = useState("");
  return (
    <div className="admin-account-details">
      <div className="admin-account-summary">
        <div>
          <span>Email</span>
          <strong>{account.email ?? "Not supplied"}</strong>
        </div>
        <div>
          <span>User ID</span>
          <strong>{account.id}</strong>
        </div>
        <div>
          <span>Status</span>
          <strong className={`admin-status ${account.status}`}>{account.status}</strong>
        </div>
        <div>
          <span>Registered</span>
          <strong>{new Date(account.created_at).toLocaleString("en-US")}</strong>
        </div>
        <div>
          <span>Last sign-in</span>
          <strong>
            {account.last_sign_in_at
              ? new Date(account.last_sign_in_at).toLocaleString("en-US")
              : "Never"}
          </strong>
        </div>
        <div>
          <span>Roles</span>
          <strong>
            {account.roles.length ? account.roles.join(", ").replaceAll("_", " ") : "Customer"}
          </strong>
        </div>
      </div>
      {canManage && (
        <section className="admin-detail-section">
          <h3>Bonus and penalty</h3>
          <p className="admin-muted">
            Choose an adjustment, then enter its amount, type and payment system.
          </p>
          <div className="admin-account-actions">
            <button className="admin-primary" onClick={() => onAdjustment("bonus")}>
              Send bonus
            </button>
            <button className="admin-danger-outline" onClick={() => onAdjustment("penalty")}>
              Send penalty
            </button>
          </div>
        </section>
      )}
      {canManage && !account.roles.length && (
        <section className="admin-detail-section">
          <h3>Permitted profile information</h3>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              const result = adminUsernameSchema.safeParse(username ?? account.username);
              if (!result.success) {
                setUsernameError(adminUsernameMessage);
                return;
              }
              setUsernameError("");
              onSave();
            }}
            className="admin-inline-form"
          >
            <label htmlFor="admin-username">Username</label>
            <input
              id="admin-username"
              required
              minLength={3}
              maxLength={30}
              pattern={adminUsernamePattern}
              title={adminUsernameMessage}
              aria-describedby="admin-username-hint"
              aria-invalid={usernameError ? true : undefined}
              value={username ?? account.username}
              onChange={(event) => {
                setUsername(event.target.value);
                setUsernameError("");
              }}
            />
            <button className="admin-primary" disabled={saving}>
              {saving ? "Saving…" : "Save username"}
            </button>
            <p
              id="admin-username-hint"
              className={usernameError ? "admin-error" : "admin-muted"}
              role={usernameError ? "alert" : undefined}
              style={{ gridColumn: "1 / -1" }}
            >
              {usernameError || adminUsernameMessage}
            </p>
          </form>
          <div className="admin-account-actions">
            <button
              onClick={() => onAction(account.status === "active" ? "suspend" : "reactivate")}
            >
              <ShieldAlert size={15} />{" "}
              {account.status === "active" ? "Suspend user" : "Reactivate user"}
            </button>
            <button className="admin-danger-outline" onClick={() => onAction("delete")}>
              <Trash2 size={15} /> Delete account
            </button>
          </div>
        </section>
      )}
      <section className="admin-detail-section">
        <h3>Actual balances</h3>
        {account.balances.length ? (
          account.balances.map((balance) => (
            <div className="admin-history-row" key={balance.currency}>
              <strong>{balance.currency}</strong>
              <span>Available {formatBalance(balance.available, balance.currency)}</span>
              <span>Locked {formatBalance(balance.locked, balance.currency)}</span>
            </div>
          ))
        ) : (
          <p className="admin-muted">No actual balance records exist for this account.</p>
        )}
      </section>
      <HistorySection
        title="Deposit history"
        records={account.deposits}
        render={(row) => `${row.amount} ${row.currency} · ${row.status}`}
      />
      <HistorySection
        title="Withdrawal history"
        records={account.withdrawals}
        render={(row) => `${row.amount} ${row.currency} · ${row.status}`}
      />
      <HistorySection
        title="Transaction history"
        records={account.transactions}
        render={(row) => `${row.kind} · ${row.amount} ${row.currency} · ${row.status}`}
      />
      <HistorySection
        title="Referral information"
        records={account.referrals}
        render={(row) =>
          `${row.referrer_username || row.referrer_id} → ${row.referred_username || row.referred_user_id} · ${row.status}`
        }
      />
      <section className="admin-detail-section">
        <h3>Investment history</h3>
        <p className="admin-muted">
          No live investment record source exists. Paper-preview positions are not included.
        </p>
      </section>
    </div>
  );
}

function HistorySection<T extends { id: string }>({
  title,
  records,
  render,
}: {
  title: string;
  records: T[];
  render: (row: T) => string;
}) {
  return (
    <section className="admin-detail-section">
      <h3>{title}</h3>
      {records.length ? (
        records.map((row) => (
          <div className="admin-history-row" key={row.id}>
            <span>{row.id}</span>
            <strong>{render(row)}</strong>
          </div>
        ))
      ) : (
        <p className="admin-muted">No real records found.</p>
      )}
    </section>
  );
}

export function Pagination({
  page,
  total,
  onPage,
}: {
  page: number;
  total: number;
  onPage: (page: number) => void;
}) {
  return (
    <div className="admin-pagination">
      <span>
        Page {page} of {Math.max(1, Math.ceil(total / 10))}
      </span>
      <button disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      <button disabled={page * 10 >= total} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </div>
  );
}
