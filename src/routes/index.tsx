import { createFileRoute } from "@tanstack/react-router";
import { OverviewPage } from "@/components/dashboard/overview";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/")({
  head: () => pageHead("Overview"),
  component: OverviewPage,
});
