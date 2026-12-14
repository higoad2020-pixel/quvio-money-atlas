import { createFileRoute } from "@tanstack/react-router";
import { adminHead } from "@/lib/admin";
import { adminDashboardOptions } from "@/lib/admin.queries";
import { AdminDashboard } from "@/components/admin/dashboard";
import { AdminError, AdminNotFound, AdminPending } from "@/components/admin/states";
export const Route = createFileRoute("/_admin/admin")({
  head: () => adminHead("Dashboard"),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminDashboardOptions()),
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: AdminDashboard,
});
