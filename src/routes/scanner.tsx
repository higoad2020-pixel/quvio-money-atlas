import { createFileRoute } from "@tanstack/react-router";
import { ScannerPage } from "@/components/dashboard/scanner";
import { scannerViewSchema } from "@/components/dashboard/scanner-view";
import { pageHead } from "@/data/demo";

export const Route = createFileRoute("/scanner")({
  validateSearch: scannerViewSchema,
  head: () => pageHead("Scanner"),
  component: ScannerPage,
});