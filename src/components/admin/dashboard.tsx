import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CircleCheck, Database, ShieldCheck, Users } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { adminDashboardOptions } from "@/lib/admin.queries";
import { EmptySource } from "./states";
export function AdminDashboard() {
  const { data } = useSuspenseQuery(adminDashboardOptions());
  const stats = [
    {
      label: "Total Registered Users",
      value: data.registeredUsers,
      note: "Actual account records",
    },
    { label: "Active Users", value: data.activeUsers, note: "Signed in within 30 days" },
    ...[
      "Total Deposits",
      "Pending Deposits",
      "Total Withdrawals",
      "Pending Withdrawals",
      "Total Active Investments",
      "Total Platform Transactions",
    ].map((label) => ({ label, value: null, note: "Data source not connected" })),
  ];
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">PLATFORM OVERVIEW</span>
          <h1>Administration dashboard</h1>
          <p>A clear view of your platform. Real records, no simulated figures.</p>
        </div>
        <span className="admin-live-tag">
          <ShieldCheck size={14} /> Verified workspace
        </span>
      </div>
      <div className="admin-source-banner">
        <Database size={18} />
        <div>
          <strong>Account data is live. Financial services are not connected.</strong>
          <p>
            Deposit, withdrawal and investment previews remain separate from this administration
            workspace.
          </p>
        </div>
      </div>
      <section className="admin-stats" aria-label="Platform statistics">
        {stats.map((stat) => (
          <article className="admin-stat" key={stat.label}>
            <div>
              <h2>{stat.label}</h2>
              <Users size={16} />
            </div>
            <strong className={stat.value === null ? "unavailable" : ""}>
              {stat.value === null ? "—" : stat.value.toLocaleString()}
            </strong>
            <span>{stat.note}</span>
          </article>
        ))}
      </section>
      <div className="admin-chart-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Registration analytics</h2>
              <p>New accounts · Last 14 days</p>
            </div>
            <span className="admin-tag">Live records</span>
          </div>
          <div
            className="admin-chart"
            role="img"
            aria-label={`Registration chart: ${data.registrations.reduce((sum, day) => sum + day.count, 0)} new accounts in the last 14 days`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.registrations}
                margin={{ top: 10, right: 12, left: -25, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="adminRegistration" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                  minTickGap={24}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Registrations"
                  stroke="var(--primary)"
                  fill="url(#adminRegistration)"
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Pending administrative tasks</h2>
              <p>Foundation readiness</p>
            </div>
            <CircleCheck size={19} />
          </div>
          <div className="admin-task">
            <span className="admin-task-dot" />
            <div>
              <strong>Connect financial records</strong>
              <p>Deposits and withdrawals have no live ledger.</p>
            </div>
          </div>
          <div className="admin-task">
            <span className="admin-task-dot" />
            <div>
              <strong>Configure platform modules</strong>
              <p>Plans, support and notifications are future phases.</p>
            </div>
          </div>
          <div className="admin-readiness">
            <ShieldCheck size={19} />
            <span>Staff access is protected. No financial approvals are enabled.</span>
          </div>
        </section>
      </div>
      <div className="admin-chart-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Deposit & withdrawal analytics</h2>
              <p>Actual ledger activity</p>
            </div>
          </div>
          <EmptySource title="No financial analytics yet" source="deposits + withdrawals" />
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Investment activity</h2>
              <p>Actual investment records</p>
            </div>
          </div>
          <EmptySource title="No investment activity yet" source="investments" />
        </section>
      </div>
      <div className="admin-chart-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Recent user registrations</h2>
              <p>Newest platform accounts</p>
            </div>
            <Link to="/admin/users">
              View users <ArrowUpRight size={14} />
            </Link>
          </div>
          {data.recentUsers.length ? (
            <div className="admin-recent-users">
              {data.recentUsers.map((user) => (
                <div key={user.id}>
                  <span className="admin-avatar">
                    {(user.username || "U").slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <strong>{user.username || "Username not set"}</strong>
                    <span>{new Date(user.created_at).toLocaleDateString("en-US")}</span>
                  </div>
                  <span className="admin-tag">Registered</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-empty">
              <h3>No accounts registered yet</h3>
            </div>
          )}
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Recent transactions</h2>
              <p>Latest platform ledger entries</p>
            </div>
          </div>
          <EmptySource title="No live transactions" source="transactions" />
        </section>
      </div>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Latest system activity</h2>
            <p>Administrative access is recorded in the audit trail.</p>
          </div>
          <Link to="/admin/audit-logs">
            View audit logs <ArrowUpRight size={14} />
          </Link>
        </div>
        {data.auditAllowed ? (
          data.activityUnavailable ? (
            <p className="admin-panel-note">Activity records are temporarily unavailable.</p>
          ) : data.latestActivity.length ? (
            <div className="admin-recent-users">
              {data.latestActivity.map((activity) => (
                <div key={activity.id}>
                  <ShieldCheck size={18} />
                  <div>
                    <strong>{activity.action}</strong>
                    <span>
                      {activity.target} · {new Date(activity.created_at).toLocaleString("en-US")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="admin-panel-note">No administrative activity recorded yet.</p>
          )
        ) : (
          <p className="admin-panel-note">
            Only administrators and super administrators can read detailed audit records.
          </p>
        )}
      </section>
    </>
  );
}
