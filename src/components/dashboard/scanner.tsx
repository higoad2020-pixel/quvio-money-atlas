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
        void navigate({ search: view, replace: true, resetScroll: false });
      }}
    />
  );
}

const overviewRoute = getRouteApi("/overview");

export function OverviewScanner() {
  const search = overviewRoute.useSearch();
  const navigate = overviewRoute.useNavigate();
  return (
    <ScannerEmbed
      document={overviewScannerDocument}
      search={search}
      overview
      onView={(view) => {
        void navigate({ search: view, replace: true, resetScroll: false });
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
  const container = useRef<HTMLElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [contentHeight, setContentHeight] = useState(1);
  const [contentWidth, setContentWidth] = useState<number>();
  const currentSearch = useRef(search);
  currentSearch.current = search;

  function publishViewport() {
    const element = frame.current;
    if (!element) return;
    element.contentWindow?.postMessage({ type: "quvio-scanner-measure" }, "*");
    const bounds = element.getBoundingClientRect();
    const navigation = window.document.querySelector('.mobile-bottom');
    const navigationBounds = navigation?.getBoundingClientRect();
    const visibleBottom = navigationBounds && navigationBounds.height > 0
      ? Math.min(window.innerHeight, navigationBounds.top)
      : window.innerHeight;
    const top = Math.max(0, 12 - bounds.top);
    const bottom = Math.min(bounds.height, visibleBottom - 12 - bounds.top);
    if (bottom <= top) return;
    element.contentWindow?.postMessage(
      { type: "quvio-scanner-viewport", top, height: bottom - top },
      "*",
    );
  }

  function restoreView() {
    frame.current?.contentWindow?.postMessage(
      { type: "quvio-scanner-restore", view: currentSearch.current },
      "*",
    );
  }

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "quvio-scanner-dialog" && typeof event.data.open === "boolean") {
        if (event.data.open) frame.current?.scrollIntoView({ block: event.data.full === true ? "start" : "center", behavior: "instant" });
        publishViewport();
        return;
      }
      if (event.data?.type === "quvio-scanner-height") {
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
  }, [onView]);

  useEffect(() => {
    if (!hydrated) return;
    let pending = 0;
    const update = () => {
      const available = container.current?.getBoundingClientRect().width;
      if (available && available > 0) setContentWidth(available);
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(publishViewport);
    };
    const observer = new ResizeObserver(update);
    if (container.current) observer.observe(container.current);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(pending);
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [hydrated, contentHeight]);

  useEffect(restoreView, [search]);

  return (
    <section
      ref={container}
      className={overview ? "scanner-page overview-scanner" : "scanner-page"}
      aria-label="Scanner"
    >
      {hydrated ? (
        <iframe
          ref={frame}
          title="Crypto Arbitrage Scanner"
          className="scanner-frame"
          style={{ height: contentHeight, width: contentWidth }}
          srcDoc={document}
          sandbox="allow-scripts allow-downloads"
          onLoad={() => {
            restoreView();
            publishViewport();
          }}
        />
      ) : (
        <p role="status">Loading Scanner…</p>
      )}
    </section>
  );
}
