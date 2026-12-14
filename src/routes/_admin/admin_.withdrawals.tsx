import { createFileRoute } from "@tanstack/react-router";
import { adminHead } from "@/lib/admin";
import { AdminModule } from "@/components/admin/module";
export const Route = createFileRoute("/_admin/admin_/withdrawals")({
  head: () => adminHead("Withdrawals"),
  component: () => <AdminModule module="withdrawals" />,
});
