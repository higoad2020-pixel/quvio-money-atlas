import { createFileRoute } from "@tanstack/react-router";
import { adminHead } from "@/lib/admin";
import { AdminTransactions } from "@/components/admin/transactions";
import { adminTransactionsOptions } from "@/lib/admin.queries";
import { canManageFinance, transactionInput, transactionSearchSchema } from "@/lib/admin-finance";
import { AdminError, AdminNotFound, AdminPending } from "@/components/admin/states";
export const Route = createFileRoute("/_admin/admin_/transactions")({
  validateSearch: transactionSearchSchema,
  loaderDeps: ({ search }) => transactionInput(search),
  head: () => adminHead("Transactions"),
  loader: ({ context, deps }) =>
    canManageFinance(context.adminAccess.roles)
      ? context.queryClient.ensureQueryData(adminTransactionsOptions(deps))
      : undefined,
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: AdminTransactions,
});
