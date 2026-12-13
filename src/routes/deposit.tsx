import { createFileRoute } from "@tanstack/react-router";
import { DepositPage } from "@/components/dashboard/pages";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/deposit")({
  head: () => pageHead("Deposit"),
  component: DepositPage,
});
