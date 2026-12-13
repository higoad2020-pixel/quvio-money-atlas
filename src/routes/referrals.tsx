import { createFileRoute } from "@tanstack/react-router";
import { ReferralsPage } from "@/components/dashboard/pages";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/referrals")({
  head: () => pageHead("Referrals"),
  component: ReferralsPage,
});
