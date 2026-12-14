import { createFileRoute } from "@tanstack/react-router";
import { adminHead } from "@/lib/admin";
import { AdminModule } from "@/components/admin/module";
export const Route = createFileRoute("/_admin/admin_/transactions")({
  head: () => adminHead("Transactions"),
  component: () => <AdminModule module="transactions" />,
});
