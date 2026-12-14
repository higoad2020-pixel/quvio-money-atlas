# Quvio administration — Phase 1

## Existing project audit
The project uses React 19, TypeScript, TanStack Start and file routing, TanStack Query, Tailwind 4, shared UI controls, Lucide and Recharts. Accounts use Lovable Cloud email/password authentication, with a single root account subscriber. The original live public schema contained only owner-readable profiles and the signup profile trigger. No live deposits, withdrawals, transactions, investments, plans, referrals, support, notification or platform-settings tables existed at the audit.

The homepage and investor routes are unchanged. Illustrative investor fixtures and calculations are not imported into the administrative reporting layer.

## First administrator setup
1. Create the normal Quvio account for **higoad2020@gmail.com** at `/auth` (Sign up). This account did not exist when Phase 1 was audited.
2. Review `docs/admin-bootstrap.sql`. An authorized project owner must execute it using the Lovable Cloud SQL editor (More → Database → Manage → SQL editor). This script is intentionally outside the automatic migrations, refuses a second first-admin setup, requires the exact account to exist and records the assignment. Do not put it in a public endpoint or run it from browser code.
3. Visit `/admin/login` and sign in with that account's password. Refresh `/admin` and verify that the role stays authorized.
4. Staff assignments in Phase 1 also require a privileged manual operation. There is no self-service promotion endpoint, role-editing screen or default administrator.

## Security and permissions
- `user_roles` links to authenticated accounts and has RLS. Customers cannot insert, update or delete roles. Staff can read their own roles; super administrators can read the role directory.
- All five specified roles can open the admin overview and unconnected modules. Only super administrators, administrators and support managers can read customer directory details. Only super administrators and administrators can read staff and audit records.
- The role gate checks a verified session and a server function; server handlers validate the bearer independently. The database functions also enforce the caller's stored roles. Browser-supplied roles or user IDs never decide access.
- Bounded security-definer functions are intentional: they read protected account records only after checking `auth.uid()` and stored roles, have a fixed search path, and have no anonymous execute grant. The database linter flags this intentional callable-function pattern; these are not unguarded operations.
- Administrative sign-ins are recorded by a role-checked function. Audit rows are read-only to clients; no sensitive record mutations are implemented in this phase.
- Active users means accounts signed in during the last 30 days. Registration charts use actual account creation dates. Financial statistics remain unavailable, not zero.

## Modules
`/admin`, `/admin/users`, `/admin/staff` and `/admin/audit-logs` read real stored records. `/admin/deposits`, `/admin/withdrawals`, `/admin/investments`, `/admin/plans`, `/admin/transactions`, `/admin/referrals`, `/admin/support`, `/admin/notifications` and `/admin/settings` explicitly identify their missing live source. There are no fake approvals, invented balances, payment integrations or financial writes.

## Technical conventions
Administration uses a separate client-only pathless role gate, keeping the dedicated login public and SSR-safe. Protected data comes from bearer-authenticated server functions and role-checked database RPCs; no service-role client is needed. Tables, roles, query results and reporting schemas are separate from investor fixtures. URL search state preserves directory filters, ordering and pagination.

## Verification results
- All 13 protected admin URLs reject signed-out visitors and ordinary accounts.
- A temporary super administrator opened every module, retained authorization after refresh, used directory filters and details, collapsed the sidebar, navigated on a phone, signed out and was denied afterward.
- A temporary viewer opened the overview but was denied customer/staff directories and audit details, including a direct RPC request.
- A real role-checked audit call produced dashboard activity. Direct browser role assignment and forged audit insertion were rejected. Test roles and test audit rows were removed.
- All 116 tests pass, including login rules (mocked provider), permission rules and the existing investor tests. Type checks report build OK. The production build passes. New admin code passes ESLint with no errors or warnings.
- Full project ESLint still fails on pre-existing formatting and a hook-naming issue in the existing account route; no broad formatting rewrite was made.
- Actual administrator password login was not verified end to end: the temporary sign-in service refused password preparation. The password form logic is covered by tests; the owner must verify real login after manual assignment. The owner's email has no account yet and no production administrator was assigned.
