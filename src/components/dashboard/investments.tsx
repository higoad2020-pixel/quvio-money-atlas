import { useState } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { PageHeading, Button } from "./shared";
import { money, type VaultPlan } from "@/data/demo";
import { VaultCards } from "./vault-cards";
import { YourPositions, type ActivePosition } from "./your-positions";
import { YieldCalculator } from "./yield-calculator";

const route = getRouteApi("/investments");

export function InvestmentsPage() {
  const search = route.useSearch();
  const tab = search.tab === "completed" ? "completed" : "active";
  const [activeBot, setActiveBot] = useState<ActivePosition | null>(null);
  const navigate = route.useNavigate();
  function activate(plan: VaultPlan, amount: number, reinvest: number) {
    setActiveBot({ plan, amount, reinvest, startedAt: new Date() });
    void navigate({ search: (prev) => ({ ...prev, tab: "active" }), replace: true, resetScroll: false });
  }
  return (
    <div className="investments-page">
      <PageHeading
        title="Activate Bot"
        description="Select investment term, enter the amount and Activate your AI-managed Arbitrage trading bot."
      />
      <VaultCards onActivate={activate} />
      <YieldCalculator />
      {activeBot && (
        <div className="investment-activation-status" role="status">
          <span><CheckCircle2 size={17} /> Paper bot active</span>
          <strong>{activeBot.plan.name} · {activeBot.plan.days}-day plan · {money(activeBot.amount)} paper principal</strong>
          <p>This session-only preview places no real orders, moves no funds, and creates no real investment position. Estimated profits are not earnings.</p>
          <Button variant="outline" onClick={() => setActiveBot(null)}>Stop demo bot</Button>
        </div>
      )}
      <YourPositions
        position={activeBot}
        tab={tab}
        onReinvestChange={(value) => setActiveBot((current) => current ? { ...current, reinvest: value } : current)}
      />
    </div>
  );
}
