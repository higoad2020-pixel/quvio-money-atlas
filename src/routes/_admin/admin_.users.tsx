import { adminUsersOptions } from "@/lib/admin.queries";
import { createFileRoute } from "@tanstack/react-router";
import { adminHead, canReadDirectory } from "@/lib/admin";
import { adminUserSearchSchema, userDirectoryInput } from "@/lib/admin-users";
import { AdminUsers } from "@/components/admin/users";
import { AdminError, AdminNotFound, AdminPending } from "@/components/admin/states";
export const Route = createFileRoute("/_admin/admin_/users")({
  validateSearch: adminUserSearchSchema,
  loaderDeps: ({ search }) => userDirectoryInput(search),
  head: () => adminHead("All Users"),
  loader: ({ context, deps }) => {
    if (canReadDirectory(context.adminAccess.roles, false))
      return context.queryClient.ensureQueryData(adminUsersOptions(deps));
    return undefined;
  },
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: AdminUsers,
});
