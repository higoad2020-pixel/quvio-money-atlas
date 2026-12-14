import { createFileRoute } from "@tanstack/react-router";
import { AdminLogin } from "@/components/admin/login";
import { adminHead } from "@/lib/admin";
export const Route = createFileRoute("/admin/login")({
  head: () => adminHead("Administrator sign in"),
  component: AdminLogin,
});
