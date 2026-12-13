import { useState, type ReactNode } from "react";
import { Link, useRouterState, useHydrated } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  Layers,
  ChartNoAxesCombined,
  ArrowLeftRight,
  Users,
  Repeat2,
  LifeBuoy,
  Settings,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ArrowUpRight,
  ShieldCheck,
  FlaskConical,
  Search,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "./shared";
const navigation = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "Deposit", to: "/deposit", icon: ArrowDownToLine },
  { label: "Withdraw", to: "/withdraw", icon: ArrowUpFromLine },
  { label: "Investments", to: "/investments", icon: Layers },
  { label: "Earnings", to: "/earnings", icon: ChartNoAxesCombined },
  { label: "Transactions", to: "/transactions", icon: ArrowLeftRight },
  { label: "Referrals", to: "/referrals", icon: Users },
  { label: "Swap", to: "/swap", icon: Repeat2 },
  { label: "Support", to: "/support", icon: LifeBuoy },
  { label: "Settings", to: "/settings", icon: Settings },
] as const;
export function Sidebar({
  collapsed,
  onCollapse,
  mobileOpen,
  onClose,
}: {
  collapsed: boolean;
  onCollapse: () => void;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <>
      <div className={`sidebar-backdrop ${mobileOpen ? "is-open" : ""}`} onClick={onClose} />
      <aside
        className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}
      >
        <Link to="/" className="brand" aria-label="Quvio home">
          <span className="brand-symbol">
            q<span />
          </span>
          <span className="brand-name">
            quvio<span>®</span>
          </span>
        </Link>
        <div className="nav-caption">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {navigation.slice(0, 8).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              title={item.label}
              className={`nav-item ${path === item.to ? "active" : ""}`}
            >
              <item.icon size={19} />
              <span>{item.label}</span>
              {path === item.to && <span className="active-dot" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="nav-caption">GENERAL</div>
          {navigation.slice(8).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              title={item.label}
              className={`nav-item ${path === item.to ? "active" : ""}`}
            >
              <item.icon size={19} />
              <span>{item.label}</span>
            </Link>
          ))}
          <div className="sidebar-help">
            <span className="help-symbol">
              <ShieldCheck size={22} />
            </span>
            <h3>A little help goes a long way.</h3>
            <p>We're here when you need us.</p>
            <Link to="/support" onClick={onClose}>
              Get in touch <ArrowUpRight size={14} />
            </Link>
          </div>
          <button
            className="collapse-control"
            onClick={onCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
            <span>Collapse sidebar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
export function MobileNavigation() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="mobile-bottom" aria-label="Mobile navigation">
      {[navigation[0], navigation[1], navigation[3], navigation[5], navigation[9]].map((item) => (
        <Link key={item.to} to={item.to} className={path === item.to ? "active" : ""}>
          <item.icon size={20} />
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
export function Topbar({ onMenu }: { onMenu: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const current = navigation.find((item) => item.to === path)?.label ?? "Overview";
  const [notifications, setNotifications] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  return (
    <>
      <header className="topbar">
        <Link to="/" className="terminal-header-brand" aria-label="Quvio dashboard">
          <span className="brand-symbol">q</span>
          <span>
            quvio<small>®</small>
          </span>
        </Link>
        <div className="breadcrumb">
          <button className="icon-button mobile-menu" onClick={onMenu} aria-label="Open navigation">
            <Menu size={21} />
          </button>
          <span>Workspace</span>
          <ChevronRight size={13} />
          <strong>{current}</strong>
        </div>
        <div className="topbar-actions">
          <button
            className="icon-button search-trigger"
            aria-label="Search dashboard"
            onClick={() => setSearch(true)}
          >
            <Search size={14} />
            <span>Search anything</span>
            <kbd>/</kbd>
          </button>
          <span className="topbar-divider" />
          <button
            className="icon-button notification-button"
            aria-label="Notifications"
            onClick={() => setNotifications(true)}
          >
            <Bell size={19} />
            <span />
          </button>
          <span className="topbar-divider" />
          <Link to="/settings" className="profile">
            <span className="avatar">JD</span>
            <span className="profile-text">
              <strong>Jamie Davis</strong>
              <small>Demo account</small>
            </span>
            <ChevronDown size={15} />
          </Link>
        </div>
      </header>
      <Dialog open={notifications} onOpenChange={setNotifications}>
        <DialogContent>
          <DialogTitle>Notifications</DialogTitle>
          <DialogDescription>Your demo workspace updates.</DialogDescription>
          <div className="notice">
            <FlaskConical size={20} />
            <span>
              Welcome to Quvio. You’re exploring a demo account; no real funds are connected.
            </span>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={search} onOpenChange={setSearch}>
        <DialogContent>
          <DialogTitle>Search dashboard</DialogTitle>
          <DialogDescription>Find a page in your workspace.</DialogDescription>
          <input
            className="field-input"
            aria-label="Search pages"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for deposits, settings…"
          />
          <div>
            {navigation
              .filter((item) => item.label.toLowerCase().includes(query.toLowerCase()))
              .map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="nav-item"
                  onClick={() => setSearch(false)}
                >
                  <item.icon size={18} />
                  {item.label}
                  <ChevronRight className="ml-auto" size={16} />
                </Link>
              ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function DashboardLayout({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const hydrated = useHydrated();
  return (
    <div
      className={`dashboard terminal-theme ${collapsed ? "is-collapsed" : ""}`}
      data-testid={hydrated ? "dashboard-ready" : "dashboard-loading"}
    >
      <Sidebar
        collapsed={collapsed}
        onCollapse={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="main-shell">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <div
          className="terminal-asset-strip"
          aria-label="Asset watchlist, live prices not connected"
        >
          <span className="terminal-market-label">
            ASSETS <span>OFFLINE</span>
          </span>
          {[
            "BTC",
            "ETH",
            "SOL",
            "AVAX",
            "XRP",
            "DOGE",
            "TRX",
            "ADA",
            "BNB",
            "USDT",
            "LINK",
            "DOT",
            "LTC",
          ].map((asset, index) => (
            <span className="terminal-ticker-item" key={asset}>
              <span className={`ticker-dot ticker-color-${index % 3}`} />
              <strong>{asset}</strong>
              <small>—</small>
              <span>Not connected</span>
            </span>
          ))}
        </div>
        <main className="main-content">
          {children}
          <footer className="page-footer">
            <span>© 2026 Quvio. Your portfolio, in perspective.</span>
            <span>
              <ShieldCheck size={13} /> Demo workspace · No real funds
            </span>
          </footer>
          <div className="terminal-disclosure">
            <span>RISK & DEMO DISCLOSURE</span>
            <p>
              This is a visual demo, not investment advice. Balances and activity are illustrative,
              and no real funds are connected. Cryptocurrency investments involve risk, including
              loss of principal. Returns are not guaranteed.
            </p>
            <div>
              <Link to="/support">Support</Link>
              <Link to="/settings">Account settings</Link>
              <Link to="/support">Contact</Link>
            </div>
          </div>
        </main>
      </div>
      <div className="demo-ribbon">
        <FlaskConical size={13} />
        <strong>DEMO MODE</strong>
        <span>Illustrative data. No real funds.</span>
      </div>
      <MobileNavigation />
    </div>
  );
}
