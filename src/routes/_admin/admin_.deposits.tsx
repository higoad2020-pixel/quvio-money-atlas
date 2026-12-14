import { createFileRoute } from "@tanstack/react-router";
import { adminHead } from "@/lib/admin";
import { AdminDeposits } from "@/components/admin/finance";
import { adminDepositsOptions } from "@/lib/admin.queries";
import { canManageFinance, financialInput, financialSearchSchema } from "@/lib/admin-finance";
import { AdminError, AdminNotFound, AdminPending } from "@/components/admin/states";
export const Route = createFileRoute("/_admin/admin_/deposits")({
  validateSearch: financialSearchSchema,
  loaderDeps: ({ search }) => financialInput(search),
  head: () => adminHead("Deposits"),
  loader: ({ context, deps }) =>
    canManageFinance(context.adminAccess.roles)
      ? context.queryClient.ensureQueryData(adminDepositsOptions(deps))
      : undefined,
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: AdminDeposits,
});
