import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/home/homepage";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/")({
  head: () => pageHead("AI Arbitrage & Quantitative Vaults"),
  component: HomePage,
});
