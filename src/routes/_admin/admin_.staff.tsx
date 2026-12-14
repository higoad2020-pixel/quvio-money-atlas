import { adminDirectoryOptions } from "@/lib/admin.queries";
import { createFileRoute } from "@tanstack/react-router";
import {
  adminHead,
  adminSearchSchema,
  directoryInput,
  canReadAudit,
  canReadDirectory,
} from "@/lib/admin";
import { AdminDirectory } from "@/components/admin/directory";
import { AdminError, AdminNotFound, AdminPending } from "@/components/admin/states";
export const Route = createFileRoute("/_admin/admin_/staff")({
  validateSearch: adminSearchSchema,
  loaderDeps: ({ search }) => directoryInput(search),
  head: () => adminHead("Admin Staff"),
  loader: ({ context, deps }) => {
    if (canReadDirectory(context.adminAccess.roles, true))
      return context.queryClient.ensureQueryData(adminDirectoryOptions(deps, true));
    return undefined;
  },
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: () => <AdminDirectory staff={true} />,
});
