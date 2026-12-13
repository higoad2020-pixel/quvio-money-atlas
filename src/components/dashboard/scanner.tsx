import { useEffect, useRef, useState } from "react";
import { getRouteApi, useHydrated } from "@tanstack/react-router";
import scannerDocument from "./scanner-document.html?raw";
import overviewScannerDocument from "./overview-scanner-document.html?raw";
import type { z } from "zod";
import { scannerViewSchema } from "./scanner-view";

const route = getRouteApi("/scanner");

export function ScannerPage() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  return (
    <ScannerEmbed
      document={scannerDocument}
      search={search}
      onView={(view) => {
        void navigate({ search: view, replace: true });
      }}
    />
  );
}

const overviewRoute = getRouteApi("/");

export function OverviewScanner() {
  const search = overviewRoute.useSearch();
  const navigate = overviewRoute.useNavigate();
  return (
    <ScannerEmbed
      document={overviewScannerDocument}
      search={search}
      overview
      onView={(view) => {
        void navigate({ search: view, replace: true });
      }}
    />
  );
}

function ScannerEmbed({
  document,
  search,
  onView,
  overview = false,
}: {
  document: string;
  search: z.infer<typeof scannerViewSchema>;
  onView: (view: z.infer<typeof scannerViewSchema>) => void;
  overview?: boolean;
}) {
  const hydrated = useHydrated();
  const frame = useRef<HTMLIFrameElement>(null);
  const [contentHeight, setContentHeight] = useState(1);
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
      if (overview && event.data?.type === "quvio-scanner-height") {
        const height: unknown = event.data.height;
        if (typeof height === "number" && Number.isFinite(height) && height > 0) {
          setContentHeight(Math.ceil(height));
        }
        return;
      }
      if (event.data?.type !== "quvio-scanner-view") return;
      const parsed = scannerViewSchema.safeParse(event.data.view);
      if (!parsed.success) return;
      if (JSON.stringify(parsed.data) === JSON.stringify(currentSearch.current)) return;
      onView(parsed.data);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [onView, overview]);

  useEffect(restoreView, [search]);

  return (
    <section
      className={overview ? "scanner-page overview-scanner" : "scanner-page"}
      aria-label="Scanner"
    >
      {hydrated ? (
        <iframe
          ref={frame}
          title="Crypto Arbitrage Scanner"
          className="scanner-frame"
          style={overview ? { height: contentHeight, minHeight: 0 } : undefined}
          srcDoc={document}
          sandbox="allow-scripts allow-downloads"
          onLoad={restoreView}
        />
      ) : (
        <p role="status">Loading Scanner…</p>
      )}
    </section>
  );
}
