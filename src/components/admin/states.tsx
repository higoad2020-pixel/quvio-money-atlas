import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Database, ShieldCheck } from "lucide-react";
export function AdminPending() {
  return (
    <div className="admin-state" role="status">
      <ShieldCheck size={30} />
      <h2>Verifying administration access…</h2>
      <p>Please wait while your session is checked.</p>
    </div>
  );
}
export function AdminError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="admin-state" role="alert">
      <h2>Administration is unavailable</h2>
      <p>Your session or permissions could not be verified. No private records are shown.</p>
      <button
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </button>
      <Link to="/admin/login">Administrator sign in</Link>
    </div>
  );
}
export function AdminNotFound() {
  return (
    <div className="admin-state">
      <h2>Administration page not found</h2>
      <Link to="/admin">Return to dashboard</Link>
    </div>
  );
}
export function EmptySource({ title, source }: { title: string; source: string }) {
  return (
    <div className="admin-empty">
      <Database size={30} />
      <h3>{title}</h3>
      <p>No live data source is connected.</p>
      <span>
        Required source: <code>{source}</code>
      </span>
      <p>Phase 1 is read-only. Investor previews are not administrative records.</p>
    </div>
  );
}
