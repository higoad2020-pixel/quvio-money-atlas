import { z } from "zod";

export const scannerViewSchema = z.object({
  tab: z.string().optional(),
  q: z.string().optional(),
  sort: z.string().optional(),
  spread: z.number().optional(),
  watch: z.boolean().optional(),
  capital: z.number().optional(),
  fee: z.number().optional(),
  slip: z.number().optional(),
  alert: z.number().optional(),
  venues: z.array(z.string()).optional(),
  stars: z.array(z.string()).optional(),
  webhook: z.string().optional(),
});