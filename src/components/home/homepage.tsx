import { useEffect, useRef } from "react";
import { useNavigate, useHydrated } from "@tanstack/react-router";
import documentSource from "./homepage-document.html?raw";
import homepageTheme from "./homepage-theme.css?raw";
import homepageRedesign from "./homepage-redesign.css?raw";
import { vaultPlans } from "@/data/demo";
import { useAccount } from "@/components/auth/account-context";

const homepageDocument = documentSource
  .replace("</head>", `<style>${homepageTheme}\n${homepageRedesign}</style></head>`)
  .replace("__QUVIO_PLANS__", JSON.stringify(vaultPlans.map(p => ({ name: p.name.toUpperCase(), days: p.days, dailyRate: p.rate / 100 }))));

export function HomePage() {
  const frame = useRef<HTMLIFrameElement>(null);
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const { user } = useAccount();
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow || event.data?.type !== "quvio-home-auth") return;
      if (user) void navigate({ to: "/overview" });
      else void navigate({ to: "/auth", search: { mode: event.data.mode === "signin" ? "signin" : "signup" } });
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [navigate, user]);
  return <iframe ref={frame} title="Quvio homepage" data-testid={hydrated ? "home-ready" : "home-loading"} srcDoc={homepageDocument.replace("__QUVIO_SIGNED_IN__", String(!!user))} sandbox="allow-scripts" className="quvio-home-frame" />;
}
