import { createFileRoute } from "@tanstack/react-router";
import { WithdrawPage } from "@/components/dashboard/pages";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/withdraw")({
  head: () => pageHead("Withdraw"),
  component: WithdrawPage,
});
