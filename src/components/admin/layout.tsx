import { useState, type ReactNode } from "react";
import { Link, getRouteApi, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  ArrowLeft,
  ChevronLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { adminModules } from "@/lib/admin";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
const adminRoute = getRouteApi("/_admin");
export function AdminLayout({ children }: { children: ReactNode }) {
  const { adminAccess } = adminRoute.useRouteContext();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [logout, setLogout] = useState(false);
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const current = adminModules.find((item) => item.path === path);
  async function signOut() {
    setBusy(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Could not sign out. Please try again.");
      setBusy(false);
      return;
    }
    await navigate({ to: "/admin/login", replace: true });
  }
  return (
    <div
      className={`admin-shell ${collapsed ? "admin-collapsed" : ""} ${mobile ? "admin-mobile-open" : ""}`}
    >
      {mobile && (
        <button
          className="admin-nav-backdrop"
          aria-label="Close administration navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Link to="/admin">
            <ShieldCheck size={23} />
            <strong>
              Quvio<span>ADMINISTRATION</span>
            </strong>
          </Link>
          <button
            className="admin-mobile-close"
            aria-label="Close menu"
            onClick={() => setMobile(false)}
          >
            <X size={19} />
          </button>
        </div>
        <nav aria-label="Administration navigation">
          {Array.from(new Set(adminModules.map((item) => item.group))).map((group) => (
            <div className="admin-nav-group" key={group}>
              <h2>{group}</h2>
              {adminModules
                .filter((item) => item.group === group)
                .map((item) => (
                  <Link
                    key={item.key}
                    to={item.path}
                    onClick={() => setMobile(false)}
                    title={item.label}
                    className={path === item.path ? "active" : ""}
                  >
                    <span className="admin-nav-icon">
                      {item.key === "dashboard" ? (
                        <LayoutDashboard size={17} />
                      ) : (
                        <Activity size={15} />
                      )}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                ))}
            </div>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div>
            <ShieldCheck size={16} />
            <span>Server-verified access</span>
          </div>
          <Link to="/overview">
            <ArrowLeft size={16} />
            <span>Investor dashboard</span>
          </Link>
          <button
            className="admin-collapse"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed(!collapsed)}
          >
            <ChevronLeft size={16} />
            <span>Collapse sidebar</span>
          </button>
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <button
            className="admin-mobile-toggle"
            aria-label="Open administration navigation"
            onClick={() => setMobile(true)}
          >
            <Menu size={20} />
          </button>
          <div className="admin-breadcrumb">
            Administration <span>/</span> <strong>{current?.label ?? "Dashboard"}</strong>
          </div>
          <div className="admin-session">
            <span className="admin-role">{adminAccess.roles.join(" · ").replaceAll("_", " ")}</span>
            <button onClick={() => setLogout(true)} aria-label="Sign out of administration">
              <LogOut size={17} />
              <span>Sign out</span>
            </button>
          </div>
        </header>
        <main className="admin-main">{children}</main>
        <footer className="admin-footer">
          <span>Quvio administration</span>
          <span>Phase 1 · Read-only foundation</span>
        </footer>
      </div>
      <Dialog open={logout} onOpenChange={setLogout}>
        <DialogContent>
          <DialogTitle>Sign out of administration?</DialogTitle>
          <DialogDescription>
            Your account session will end. Sign in again to return to protected pages.
          </DialogDescription>
          <div className="admin-dialog-actions">
            <button onClick={() => setLogout(false)}>Cancel</button>
            <button
              disabled={busy}
              className="admin-primary"
              onClick={() => {
                void signOut();
              }}
            >
              {busy ? "Signing out…" : "Confirm sign out"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
