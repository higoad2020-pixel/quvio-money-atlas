import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, useNavigate, useSearch } from "@tanstack/react-router";
import { Eye, Search } from "lucide-react";
import { useState } from "react";
import type { z } from "zod";
import { canReadDirectory } from "@/lib/admin";
import { adminReferralsOptions, adminReferralStatsOptions } from "@/lib/admin.queries";
import { referralInput, type referralRowSchema } from "@/lib/admin-referrals";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Pagination } from "./users";

const gate = getRouteApi("/_admin");
type Referral = z.infer<typeof referralRowSchema>;
export function AdminReferrals() {
  const { adminAccess } = gate.useRouteContext();
  if (!canReadDirectory(adminAccess.roles, false))
    return (
      <div className="admin-state">
        <h1>Referrals restricted</h1>
        <p>Your verified staff role does not permit access to referral customer data.</p>
      </div>
    );
  return <ReferralRecords />;
}
function ReferralRecords() {
  const search = referralInput(useSearch({ strict: false }));
  const rawSearch = useSearch({ strict: false });
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(adminReferralsOptions(search));
  const { data: stats } = useSuspenseQuery(adminReferralStatsOptions());
  const [selected, setSelected] = useState<Referral | null>(null);
  const update = (values: Record<string, string | number>) =>
    void navigate({ to: ".", search: { ...rawSearch, ...values }, replace: true });
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">PLATFORM</span>
          <h1>Referrals</h1>
          <p>
            Actual referral registrations and relationship status. No demo team records are used.
          </p>
        </div>
        <span className="admin-tag">Live relationships</span>
      </div>
      <div className="admin-stats">
        <Stat
          label="Total referrals"
          value={String(stats.totalReferrals)}
          note="All stored relationships"
        />
        <Stat
          label="Referral registrations"
          value={String(stats.referralRegistrations)}
          note="Last 30 days"
        />
        <Stat
          label="Active referrals"
          value={String(stats.activeReferrals)}
          note="Active relationship status"
        />
        <Stat
          label="Tracked commission"
          value={stats.commissionTracked ? String(stats.commissionTotal) : "Unavailable"}
          note={
            stats.commissionTracked
              ? `${stats.pendingCommissionTotal} pending`
              : "No commission records or rules"
          }
        />
      </div>
      <div className="admin-source-banner">
        <div>
          <strong>Commission controls remain read-only</strong>
          <p>
            No existing referral commission calculation was found. Quvio does not invent rates,
            payments or relationships.
          </p>
        </div>
      </div>
      <section className="admin-panel">
        <div className="admin-table-toolbar">
          <label className="admin-search">
            <Search size={17} />
            <input
              aria-label="Search referrals"
              placeholder="Search referral ID, referrer or referred user…"
              value={search.q}
              onChange={(event) => update({ q: event.target.value, page: 1 })}
            />
          </label>
          <label className="admin-sort">
            Relationship
            <select
              aria-label="Filter referral status"
              value={search.status}
              onChange={(event) => update({ status: event.target.value, page: 1 })}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
          <label className="admin-sort">
            Commission
            <select
              aria-label="Filter commission status"
              value={search.commission}
              onChange={(event) => update({ commission: event.target.value, page: 1 })}
            >
              <option value="all">All commissions</option>
              <option value="none">Not tracked</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
            </select>
          </label>
          <span>{data.total} records</span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Referrer</th>
                <th>Referred user</th>
                <th>Registered</th>
                <th>Relationship</th>
                <th>Commission</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.id}>
                  <td data-label="Referrer">
                    <strong>{row.referrer_username || "Username not set"}</strong>
                    <span className="admin-table-sub">{row.referrer_email}</span>
                  </td>
                  <td data-label="Referred user">
                    <strong>{row.referred_username || "Username not set"}</strong>
                    <span className="admin-table-sub">{row.referred_email}</span>
                  </td>
                  <td data-label="Registered">
                    {new Date(row.registered_at).toLocaleString("en-US")}
                  </td>
                  <td data-label="Relationship">
                    <span className={`admin-status ${row.status}`}>{row.status}</span>
                  </td>
                  <td data-label="Commission">
                    {row.commission_status === "none"
                      ? "Not tracked"
                      : `${row.commission_amount} · ${row.commission_status}`}
                  </td>
                  <td data-label="Details">
                    <button
                      className="admin-icon-button"
                      aria-label={`View referral ${row.id}`}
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
            <h3>No real referral relationships found</h3>
            <p>
              No sample relationships or commissions are inserted. Try another search or filter.
            </p>
          </div>
        )}
        <Pagination page={search.page} total={data.total} onPage={(page) => update({ page })} />
      </section>
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="admin-record-dialog">
          <DialogTitle>Referral details</DialogTitle>
          <DialogDescription>
            Stored relationship details. Commission editing is unavailable without audited
            calculation rules.
          </DialogDescription>
          {selected && (
            <dl className="admin-detail-grid">
              {Object.entries({
                "Referral ID": selected.id,
                "Referrer ID": selected.referrer_id,
                "Referrer username": selected.referrer_username || "Not set",
                "Referrer email": selected.referrer_email ?? "Not supplied",
                "Referrer code": selected.referrer_code ?? "Not set",
                "Referred user ID": selected.referred_user_id,
                "Referred username": selected.referred_username || "Not set",
                "Referred email": selected.referred_email ?? "Not supplied",
                "Referred user code": selected.referred_code ?? "Not set",
                "Registration date": new Date(selected.registered_at).toLocaleString("en-US"),
                "Relationship status": selected.status,
                "Commission amount":
                  selected.commission_status === "none"
                    ? "Not tracked"
                    : String(selected.commission_amount),
                "Commission status": selected.commission_status,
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
function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="admin-stat">
      <div>
        <h2>{label}</h2>
      </div>
      <strong className={value === "Unavailable" ? "unavailable unavailable-text" : ""}>
        {value}
      </strong>
      <span>{note}</span>
    </div>
  );
}
