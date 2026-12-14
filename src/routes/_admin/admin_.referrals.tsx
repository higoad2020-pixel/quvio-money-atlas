import { createFileRoute } from "@tanstack/react-router";
import { adminHead, canReadDirectory } from "@/lib/admin";
import { AdminReferrals } from "@/components/admin/referrals";
import { adminReferralsOptions, adminReferralStatsOptions } from "@/lib/admin.queries";
import { referralInput, referralSearchSchema } from "@/lib/admin-referrals";
import { AdminError, AdminNotFound, AdminPending } from "@/components/admin/states";
export const Route = createFileRoute("/_admin/admin_/referrals")({
  validateSearch: referralSearchSchema,
  loaderDeps: ({ search }) => referralInput(search),
  head: () => adminHead("Referrals"),
  loader: async ({ context, deps }) => {
    if (!canReadDirectory(context.adminAccess.roles, false)) return undefined;
    await context.queryClient.ensureQueryData(adminReferralStatsOptions());
    return context.queryClient.ensureQueryData(adminReferralsOptions(deps));
  },
  pendingComponent: AdminPending,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: AdminReferrals,
});
