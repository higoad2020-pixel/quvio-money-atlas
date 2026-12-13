import { createFileRoute } from "@tanstack/react-router";
import { SwapPage } from "@/components/dashboard/pages";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/swap")({
  head: () => pageHead("Swap"),
  component: SwapPage,
});
