import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/dashboard/pages";
import { pageHead } from "@/data/demo";
export const Route = createFileRoute("/settings")({
  head: () => pageHead("Settings"),
  component: SettingsPage,
});
