import { createFileRoute } from "@tanstack/react-router";
import { adminHead } from "@/lib/admin";
import { AdminSupport } from "@/components/admin/support";
import { adminSupportTicketsOptions } from "@/lib/admin.queries";
import { canManageSupport, supportInput, supportSearchSchema } from "@/lib/support";
import { AdminError, AdminNotFound, AdminPending } from "@/components/admin/states";
export const Route = createFileRoute("/_admin/admin_/support")({
  validateSearch: supportSearchSchema,
  loaderDeps: ({ search }) => supportInput(search),
  head: () => adminHead("Support Tickets"),
  loader: ({ context, deps }) =>
    canManageSupport(context.adminAccess.roles)
      ? context.queryClient.ensureQueryData(adminSupportTicketsOptions(deps))
      : undefined,
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: AdminSupport,
});
