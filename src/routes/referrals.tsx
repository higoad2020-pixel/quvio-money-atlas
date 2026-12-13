import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ReferralsPage } from "@/components/dashboard/pages";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/referrals")({
  validateSearch: z.object({
    level: z.enum(["all", "l1", "l2", "l3", "l4", "l5"]).optional(),
    q: z.string().optional(),
  }),
  head: () => pageHead("Referrals"),
  component: ReferralsPage,
});
