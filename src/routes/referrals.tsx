import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ReferralsPage } from "@/components/dashboard/pages";
import { pageHead, teamLevelParams } from "@/data/demo";
export const Route = createFileRoute("/referrals")({
  validateSearch: z.object({
    level: z.enum(teamLevelParams).optional(),
    q: z.string().optional(),
  }),
  head: () => pageHead("Referrals"),
  component: ReferralsPage,
});
