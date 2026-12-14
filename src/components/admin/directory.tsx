import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, useNavigate, useSearch } from "@tanstack/react-router";
import { MoreHorizontal, Search } from "lucide-react";
import { useState } from "react";
import { adminAuditOptions, adminDirectoryOptions } from "@/lib/admin.queries";
import { canReadAudit, canReadDirectory, directoryInput } from "@/lib/admin";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
const gate = getRouteApi("/_admin");
export function AdminDirectory({ staff = false }: { staff?: boolean }) {
  const { adminAccess } = gate.useRouteContext();
  if (!canReadDirectory(adminAccess.roles, staff)) return <PermissionState />;
  return <DirectoryRecords staff={staff} />;
}
function PermissionState() {
  return (
    <div className="admin-state">
      <h1>Restricted module</h1>
      <p>Your verified staff role does not permit access to these records.</p>
    </div>
  );
}
function Toolbar({ total, page, audit = false }: { total: number; page: number; audit?: boolean }) {
  const search = useSearch({ strict: false });
  const navigate = useNavigate();
  return (
    <>
      <div className="admin-table-toolbar">
        <label className="admin-search">
          <Search size={17} />
          <input
            aria-label={audit ? "Search audit actions" : "Search users"}
            placeholder={audit ? "Search actions…" : "Search username or email…"}
            value={search.q ?? ""}
            onChange={(e) => {
              void navigate({
                to: ".",
                search: { ...search, q: e.target.value, page: 1 },
                replace: true,
              });
            }}
          />
        </label>
        <label className="admin-sort">
          Sort by
          <select
            aria-label="Sort records"
            value={search.sort ?? "newest"}
            onChange={(e) => {
              void navigate({ to: ".", search: { ...search, sort: e.target.value, page: 1 } });
            }}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            {!audit && <option value="name">Username</option>}
          </select>
        </label>
        <span>{total} records</span>
      </div>
      <div className="admin-pagination">
        <span>
          Page {page} of {Math.max(1, Math.ceil(total / 10))}
        </span>
        <button
          disabled={page <= 1}
          onClick={() => {
            void navigate({ to: ".", search: { ...search, page: page - 1 } });
          }}
        >
          Previous
        </button>
        <button
          disabled={page * 10 >= total}
          onClick={() => {
            void navigate({ to: ".", search: { ...search, page: page + 1 } });
          }}
        >
          Next
        </button>
      </div>
    </>
  );
}
function DirectoryRecords({ staff }: { staff: boolean }) {
  const search = directoryInput(useSearch({ strict: false }));
  const { data } = useSuspenseQuery(adminDirectoryOptions(search, staff));
  const [selected, setSelected] = useState<(typeof data.rows)[number] | null>(null);
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">USER MANAGEMENT</span>
          <h1>{staff ? "Admin Staff" : "All Users"}</h1>
          <p>
            {staff
              ? "Protected roles. Role assignment remains manual in Phase 1."
              : "Actual registered accounts. Customer information is restricted to authorized staff."}
          </p>
        </div>
        <span className="admin-tag">Live records</span>
      </div>
      <section className="admin-panel">
        <Toolbar total={data.total} page={search.page} />
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Registered</th>
                <th>Last sign-in</th>
                <th>Roles</th>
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
                  <td data-label="Registered">
                    {new Date(user.created_at).toLocaleDateString("en-US")}
                  </td>
                  <td data-label="Last sign-in">
                    {user.last_sign_in_at
                      ? new Date(user.last_sign_in_at).toLocaleDateString("en-US")
                      : "Never"}
                  </td>
                  <td data-label="Roles">
                    <span className="admin-tag">
                      {user.roles.length ? user.roles.join(", ").replaceAll("_", " ") : "Customer"}
                    </span>
                  </td>
                  <td data-label="Actions">
                    <DropdownMenu>
                      <DropdownMenuTrigger aria-label={`Actions for ${user.username || user.id}`}>
                        <MoreHorizontal size={18} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onSelect={() => setSelected(user)}>
                          View account details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!data.rows.length && (
          <div className="admin-empty">
            <h3>
              {search.q
                ? "No matching accounts"
                : staff
                  ? "No staff assigned yet"
                  : "No accounts found"}
            </h3>
            <p>
              {search.q
                ? "Try a different username or email."
                : "Real records will appear here when available."}
            </p>
          </div>
        )}
      </section>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent>
          <DialogTitle>Account details</DialogTitle>
          <DialogDescription>
            Read-only account information. No financial balances or approvals are inferred.
          </DialogDescription>
          {selected && (
            <dl className="admin-detail">
              <dt>Username</dt>
              <dd>{selected.username || "Not set"}</dd>
              <dt>Email</dt>
              <dd>{selected.email}</dd>
              <dt>User ID</dt>
              <dd>{selected.id}</dd>
              <dt>Roles</dt>
              <dd>{selected.roles.join(", ") || "Customer"}</dd>
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
export function AdminAudit() {
  const { adminAccess } = gate.useRouteContext();
  if (!canReadAudit(adminAccess.roles)) return <PermissionState />;
  return <AuditRecords />;
}
function AuditRecords() {
  const search = directoryInput(useSearch({ strict: false }));
  const { data } = useSuspenseQuery(adminAuditOptions(search));
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">SYSTEM</span>
          <h1>Audit Logs</h1>
          <p>Immutable records of verified administrative access.</p>
        </div>
        <span className="admin-tag">Read-only</span>
      </div>
      <section className="admin-panel">
        <Toolbar total={data.total} page={search.page} audit />
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Actor</th>
                <th>Target</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.id}>
                  <td data-label="Action">{row.action}</td>
                  <td data-label="Actor">{row.actor_id}</td>
                  <td data-label="Target">{row.target}</td>
                  <td data-label="Date">{new Date(row.created_at).toLocaleString("en-US")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!data.rows.length && (
          <div className="admin-empty">
            <h3>No audit records found</h3>
            <p>Successful administrative sign-ins are recorded automatically.</p>
          </div>
        )}
      </section>
    </>
  );
}
