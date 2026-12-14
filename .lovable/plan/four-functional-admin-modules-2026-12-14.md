# Four functional admin modules

Preserve the current Quvio admin design, investor pages and demo-only financial previews. Build only All Users, Financial Management, Referrals and Support Tickets.

## 1. All Users
- Extend the live directory with account status, real balances, profile details and paginated search/filtering.
- Add a detailed account view with deposit, withdrawal, transaction and referral history; identify unavailable investment records explicitly.
- Add server-authorized username editing, suspension/reactivation and secure deletion, with confirmation dialogs and audit records. Prevent self-deletion, staff deletion and permission changes.

## 2. Financial Management
- Add real deposit, withdrawal, balance and transaction tables with owner read access and staff-only administrative functions.
- Build searchable, filterable, paginated deposits and withdrawals with detail/history views.
- Make review operations atomic and idempotent: pending-only approval, rejection reasons, locked withdrawal funds, nonnegative balances and one ledger entry per financial event.
- Require rejection reasons and a genuine payment confirmation reference before withdrawal completion. With no provider connected, records remain empty until real submissions arrive.
- Add transaction filters, details and server-generated CSV export.

## 3. Referrals
- Add actual referral relationships and commission fields without seeding relationships, rates or commissions.
- Add real counts, search, filters, pagination, referral details and user-specific history. Leave commission editing unavailable because no existing calculation rules exist.

## 4. Support Tickets
- Add persistent tickets and conversation messages with owner-only customer access and role-checked staff operations.
- Replace the existing demo-ticket panel with signed-in ticket creation, conversation history and customer replies.
- Add admin search, status filters, pagination, assignment, replies, close/reopen controls and clear customer/staff message styling.

## Verification
- Test each module's permission and financial rules, including duplicate approvals, rejection, balance consistency and regular-user denial.
- Exercise real admin/customer support persistence and read-back, CSV output, refresh persistence and desktop/mobile layouts.
- Leave Investments, Plans, Notifications, Settings and unrelated investor functionality unchanged.

## Technical approach
Use four additive Lovable Cloud migrations, authenticated TanStack server functions, role-checked database functions and RLS. Keep filters in URL search state and admin queries in the existing query module. No service-role key reaches browser code; privileged auth deletion/suspension runs only after server-side role checks.
