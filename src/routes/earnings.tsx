import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { EarningsPage } from "@/components/dashboard/pages";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/earnings")({
  validateSearch: z.object({ from: z.string().optional(), to: z.string().optional() }),
  head: () => pageHead("Earnings"),
  component: EarningsPage,
});
