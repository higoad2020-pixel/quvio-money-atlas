import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@tanstack/react-router";
import terminalDocument from "./arbitrage-terminal-document.html?raw";

export function ArbitrageTerminal() {
  const hydrated = useHydrated();
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1);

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

  return (
    <section className="overview-scanner" aria-label="Live arbitrage terminal">
      {hydrated ? (
        <iframe
          ref={frame}
          title="Live Crypto Arbitrage Terminal"
          className="scanner-frame"
          style={{ height }}
          srcDoc={terminalDocument}
          sandbox="allow-scripts"
          onLoad={() => frame.current?.contentWindow?.postMessage(
            { type: "quvio-terminal-measure" }, "*",
          )}
        />
      ) : <p role="status">Loading terminal…</p>}
    </section>
  );
}