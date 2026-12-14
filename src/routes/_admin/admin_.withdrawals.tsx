import { createFileRoute } from "@tanstack/react-router";
import { adminHead } from "@/lib/admin";
import { AdminWithdrawals } from "@/components/admin/finance";
import { adminWithdrawalsOptions } from "@/lib/admin.queries";
import { canManageFinance, financialInput, financialSearchSchema } from "@/lib/admin-finance";
import { AdminError, AdminNotFound, AdminPending } from "@/components/admin/states";
export const Route = createFileRoute("/_admin/admin_/withdrawals")({
  validateSearch: financialSearchSchema,
  loaderDeps: ({ search }) => financialInput(search),
  head: () => adminHead("Withdrawals"),
  loader: ({ context, deps }) =>
    canManageFinance(context.adminAccess.roles)
      ? context.queryClient.ensureQueryData(adminWithdrawalsOptions(deps))
      : undefined,
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: AdminWithdrawals,
});
