import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { InvestmentsPage } from "@/components/dashboard/investments";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/investments")({
  validateSearch: z.object({ tab: z.string().optional(), term: z.string().optional() }),
  head: () => pageHead("Activate Bot"),
  component: InvestmentsPage,
});
