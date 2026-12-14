# Quvio administration — four functional modules

## Scope and audit

The existing charcoal-and-mint administration layout, investor pages, account system and demo financial previews were preserved. Before implementation, the live public schema contained only profiles, protected roles and administrative audit records. No live deposit, withdrawal, transaction, referral or support sources existed, and no commission calculation or payment provider was connected.

Only All Users, Financial Management, Referrals and Support Tickets were implemented. Investments, Plans, Notifications, Settings and unrelated investor workflows were not changed.

## Functional modules

### All Users
- Live account directory with username, email and exact user-ID search, active/suspended filters, sorting and pagination.
- Detailed account view with registration, last sign-in, actual currency balances, deposits, withdrawals, transactions and referrals. Live investments are explicitly unavailable; paper positions are excluded.
- Server-authorized username editing, suspension/reactivation and permanent deletion for super administrators and administrators.
- Self-actions and staff-account actions are blocked. Authentication credentials and roles are not editable.
- Suspension and reactivation also update the authentication ban state. Deletion removes the login/profile while retained financial, referral and support records remain visible to authorized staff.

### Financial Management
- Real deposit and withdrawal tables, currency balances and a linked transaction ledger. Customer read access is owner-only.
- Super administrators, administrators and finance managers can search, filter, paginate and inspect records.
- Deposit approval credits the balance once. Rejection requires an administrative reason.
- Withdrawal submission locks available funds in a database transaction. Approval does not mean paid; processing is separate. Rejection releases eligible locked funds once. Completion requires processing status and a real payment confirmation reference.
- Row locks, status checks, nonnegative balance constraints and one ledger event per deposit/withdrawal prevent duplicate processing.
- Transactions support user/ID search, type, status, date and amount filters, details and server-generated CSV export.
- Every administrative financial action is audited.

### Referrals
- Actual referral codes and one-to-one referral relationships, with no seeded relationships or invented commission rules.
- Live totals, 30-day registrations, active relationships, search, relationship/commission filters, pagination and details.
- Commission totals remain unavailable until genuine tracked commission records exist. Administrative commission editing is intentionally unavailable because no existing calculation rules were found.
- The separate illustrative investor referral presentation was not converted into administrative data.

### Support Tickets
- Persistent customer tickets and conversation messages with owner-only customer RLS.
- Signed-in customers can create tickets, read administrator replies and reply to non-closed tickets on the existing Support page. Signed-out visitors receive a sign-in prompt.
- Super administrators, administrators and support managers can search, filter, inspect and reply to conversations and change open, pending, answered and closed statuses.
- Super administrators and administrators can assign tickets to eligible administrators/support managers.
- Customer and staff messages have distinct conversation styling. Replies, assignments and status changes persist after refresh.

## Database migrations

1. `0002_admin_user_management` — account status, actual balances and protected account administration.
2. `0003_admin_financial_management` — deposits, withdrawals, ledger transactions and atomic financial reviews.
3. `0004_admin_referral_management` — real referral relationships and statistics.
4. `0005_admin_support_tickets` — persistent customer/staff conversations and support operations.
5. `0006_preserve_deleted_account_admin_history` — retained-record visibility after account deletion.

## Verification

- All 126 project tests pass. Type checking and targeted lint for the changed administration/support files pass.
- Temporary-account browser checks verified profile editing, suspension, reactivation, deletion and persisted account changes.
- Deposit approval/rejection and withdrawal approval/processing/rejection were exercised through the real admin screens.
- Duplicate deposit and withdrawal approvals were rejected at the database boundary. Regular users were denied financial and support administration.
- Balances reconciled to 110 USDT available and 10 USDT locked after the temporary review sequence; four ledger events and five financial audit actions were present.
- Withdrawal completion remained disabled without a payment reference, and the database rejected an empty confirmation.
- CSV download contained the four filtered temporary ledger events with escaped values.
- A temporary real referral appeared without invented commissions.
- A customer created a ticket; an administrator replied, assigned it, closed and reopened it; the customer read the administrator reply and saved a follow-up after refresh.
- Desktop and 390px mobile checks found no horizontal overflow in the tested support conversations.
- Deleted-account financial, referral and support records remained visible to authorized staff.
- Every temporary record and temporary role was removed. The four modules were verified back at zero test records; the owner's super-administrator role remains intact.

## Remaining limitations

- No payment provider is connected. The modules do not generate real deposit submissions, wallet addresses, payment confirmations or withdrawals. They process genuine stored records when a real integration supplies them.
- Actual external withdrawal payment and completion were not tested; no fabricated confirmation was used.
- No referral commission calculation or management is enabled without audited business rules.
- No live investment source exists, so investment history remains explicitly unavailable.
- The owner's actual password login was not tested in this task.
