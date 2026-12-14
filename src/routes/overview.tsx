import { createFileRoute } from "@tanstack/react-router";
import { OverviewPage } from "@/components/dashboard/overview";
import { pageHead } from "@/data/demo";
import { scannerViewSchema } from "@/components/dashboard/scanner-view";
export const Route = createFileRoute("/overview")({
  validateSearch: scannerViewSchema,
  head: () => pageHead("Overview"),
  component: OverviewPage,
});
