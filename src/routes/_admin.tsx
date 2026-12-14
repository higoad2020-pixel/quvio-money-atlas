import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { getAdminAccess } from "@/lib/admin.functions";
import { AdminLayout } from "@/components/admin/layout";
import { AdminError, AdminNotFound, AdminPending } from "@/components/admin/states";
export const Route = createFileRoute("/_admin")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/admin/login" });
    const access = await getAdminAccess();
    if (!access.authorized) throw redirect({ to: "/admin/login" });
    return { adminAccess: access };
  },
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: () => (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  ),
});
