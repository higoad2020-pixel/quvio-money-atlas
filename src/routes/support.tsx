import { createFileRoute } from "@tanstack/react-router";
import { SupportPage } from "@/components/dashboard/support";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/support")({
  head: () => pageHead("Support"),
  component: SupportPage,
});
