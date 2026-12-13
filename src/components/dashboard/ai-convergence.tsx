import { useState } from "react";
import { Button, Panel } from "./shared";

/** Static presentation from the supplied HTML; no agents or trading are connected. */
export function AIConvergence() {
  const [activationRequested, setActivationRequested] = useState(false);
  return (
    <Panel className="ai-convergence">
      <div className="section-heading">
        <h2>Crypto AI Convergence</h2>
        <Button size="sm" onClick={() => setActivationRequested(true)}>
          Activate bot
        </Button>
      </div>
      <div
        className="pipeline-scroll"
        role="region"
        aria-label="Crypto AI Convergence Linear Pipeline"
        tabIndex={0}
      >
        <div className="pipeline-track">
          <div className="agent-card">
            <span className="port-dot port-out"></span>
            <div className="agent-top">
              <div className="agent-icon" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="4.8" />
                  <circle cx="12" cy="12" r="1.4" fill="currentColor" />
                  <path d="M12 12L17.6 6.4" />
                </svg>
              </div>
              <span className="lock-pill">
                <span className="lock-dot"></span>
                <span>IDLE</span>
              </span>
            </div>
            <div>
              <div className="agent-title">Signal</div>
              <div className="agent-sub">Scans 300+ metrics</div>
            </div>
          </div>

          <div className="connector-line" aria-hidden="true"></div>

          <div className="agent-card">
            <span className="port-dot port-in"></span>
            <span className="port-dot port-out"></span>
            <div className="agent-top">
              <div className="agent-icon" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </div>
              <span className="lock-pill">
                <span className="lock-dot"></span>
                <span>IDLE</span>
              </span>
            </div>
            <div>
              <div className="agent-title">Risk</div>
              <div className="agent-sub">Portfolio heat map</div>
            </div>
          </div>

          <div className="connector-line" aria-hidden="true"></div>

          <div className="agent-card">
            <span className="port-dot port-in"></span>
            <span className="port-dot port-out"></span>
            <div className="agent-top">
              <div className="agent-icon" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M13 2L4.5 13.5H12L11 22L19.5 10.5H12L13 2Z" />
                </svg>
              </div>
              <span className="lock-pill">
                <span className="lock-dot"></span>
                <span>IDLE</span>
              </span>
            </div>
            <div>
              <div className="agent-title">Execution</div>
              <div className="agent-sub">9 exchange routes</div>
            </div>
          </div>

          <div className="connector-line" aria-hidden="true"></div>

          <div className="agent-card">
            <span className="port-dot port-in"></span>
            <span className="port-dot port-out"></span>
            <div className="agent-top">
              <div className="agent-icon" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 17v-4" />
                  <path d="M9.6 17V7" />
                  <path d="M14.4 17v-6" />
                  <path d="M19 17V9" />
                </svg>
              </div>
              <span className="lock-pill">
                <span className="lock-dot"></span>
                <span>IDLE</span>
              </span>
            </div>
            <div>
              <div className="agent-title">Sentiment</div>
              <div className="agent-sub">Market mood &amp; flow</div>
            </div>
          </div>

          <div className="connector-line" aria-hidden="true"></div>

          <div className="consensus-node">
            <span className="port-dot port-in"></span>
            <span className="port-dot port-out port-inactive"></span>
            <svg className="consensus-svg" viewBox="0 0 158 158" fill="none">
              <circle
                cx="79"
                cy="79"
                r="76"
                stroke="rgba(52, 211, 153, 0.16)"
                strokeWidth="1.4"
                strokeDasharray="18 10 6 10"
              />

              <circle cx="79" cy="79" r="67" stroke="rgba(34, 197, 94, 0.16)" strokeWidth="1.8" />
            </svg>

            <div className="consensus-label">CONSENSUS</div>
            <div className="consensus-count">0/0 AGREE</div>

            <div className="consensus-checks" aria-label="Module agreement checks">
              <div className="mini-check">
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="mini-check">
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="mini-check">
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="mini-check">
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>

          <div className="connector-line is-inactive" aria-hidden="true"></div>

          <div className="trade-pill" aria-label="Trading is not active">
            <span className="port-dot port-in port-inactive"></span>
            <div className="trade-kicker">TRADING</div>
            <div className="trade-main">NOT ACTIVE</div>
            <div className="trade-status-tag">
              <span className="inactive-dot"></span>
              <span>OFFLINE</span>
            </div>
          </div>
        </div>
      </div>
      <p className="pipeline-disclaimer">
        Illustrative pipeline only. No AI modules or trading are connected.
      </p>
      {activationRequested && (
        <p className="pipeline-disclaimer" role="status">
          Bot activation is unavailable in this demo. No bot has been activated and no trades will
          be placed.
        </p>
      )}
    </Panel>
  );
}
