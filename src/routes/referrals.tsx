import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ReferralsPage } from "@/components/dashboard/pages";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/referrals")({
  validateSearch: z.object({
    level: z.coerce.number().int().min(1).max(10).optional(),
    q: z.string().optional(),
  }),
  head: () => pageHead("Referrals"),
  component: ReferralsPage,
});
