import { adminAuditOptions } from "@/lib/admin.queries";
import { createFileRoute } from "@tanstack/react-router";
import {
  adminHead,
  adminSearchSchema,
  directoryInput,
  canReadAudit,
  canReadDirectory,
} from "@/lib/admin";
import { AdminAudit } from "@/components/admin/directory";
import { AdminError, AdminNotFound, AdminPending } from "@/components/admin/states";
export const Route = createFileRoute("/_admin/admin_/audit-logs")({
  validateSearch: adminSearchSchema,
  loaderDeps: ({ search }) => directoryInput(search),
  head: () => adminHead("Audit Logs"),
  loader: ({ context, deps }) => {
    if (canReadAudit(context.adminAccess.roles))
      return context.queryClient.ensureQueryData(adminAuditOptions(deps));
    return undefined;
  },
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: AdminAudit,
});
