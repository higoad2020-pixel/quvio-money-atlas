import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@tanstack/react-router";
import terminalDocument from "./arbitrage-terminal-document.html?raw";

export function ArbitrageTerminal() {
  const hydrated = useHydrated();
  const container = useRef<HTMLElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1);
  const [width, setWidth] = useState<number>();

  const measure = () => frame.current?.contentWindow?.postMessage(
    { type: "quvio-terminal-measure" }, "*",
  );

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type !== "quvio-terminal-height") return;
      const next: unknown = event.data.height;
      if (typeof next === "number" && Number.isFinite(next) && next > 0) {
        setHeight(Math.ceil(next));
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  useEffect(() => {
    if (!hydrated || !container.current) return;
    let pending = 0;
    const update = () => {
      const available = container.current?.getBoundingClientRect().width;
      if (available && available > 0) setWidth(available);
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(update);
    observer.observe(container.current);
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(pending);
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, [hydrated]);

  useEffect(measure, [width]);

  return (
    <section ref={container} className="overview-scanner arbitrage-terminal" aria-label="Live arbitrage terminal">
      {hydrated ? (
        <iframe
          ref={frame}
          title="Live Crypto Arbitrage Terminal"
          className="scanner-frame"
          style={{ height, width }}
          srcDoc={terminalDocument}
          sandbox="allow-scripts"
          onLoad={measure}
        />
      ) : <p role="status">Loading terminal…</p>}
    </section>
  );
}