import { useEffect, useRef } from "react";
import { getRouteApi, useHydrated } from "@tanstack/react-router";
import scannerDocument from "./scanner-document.html?raw";
import { scannerViewSchema } from "./scanner-view";

const route = getRouteApi("/scanner");

export function ScannerPage() {
  const hydrated = useHydrated();
  const frame = useRef<HTMLIFrameElement>(null);
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const currentSearch = useRef(search);
  currentSearch.current = search;

  function restoreView() {
    frame.current?.contentWindow?.postMessage(
      { type: "quvio-scanner-restore", view: currentSearch.current },
      "*",
    );
  }

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type !== "quvio-scanner-view") return;
      const parsed = scannerViewSchema.safeParse(event.data.view);
      if (!parsed.success) return;
      if (JSON.stringify(parsed.data) === JSON.stringify(currentSearch.current)) return;
      void navigate({ search: parsed.data, replace: true });
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [navigate]);

  useEffect(restoreView, [search]);

  return (
    <section className="scanner-page" aria-label="Scanner">
      <p className="scanner-context">
        Market data depends on public exchange availability. Paper logs are temporary; no orders are placed.
      </p>
      {hydrated ? (
        <iframe
          ref={frame}
          title="Crypto Arbitrage Scanner"
          className="scanner-frame"
          srcDoc={scannerDocument}
          sandbox="allow-scripts allow-downloads"
          onLoad={restoreView}
        />
      ) : (
        <p role="status">Loading Scanner…</p>
      )}
    </section>
  );
}