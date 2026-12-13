import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { TransactionsPage } from "@/components/dashboard/pages";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/transactions")({
  validateSearch: z.object({
    from: z.string().optional(),
    to: z.string().optional(),
    type: z.string().optional(),
    q: z.string().optional(),
    page: z.number().optional(),
  }),
  head: () => pageHead("Transactions"),
  component: TransactionsPage,
});
