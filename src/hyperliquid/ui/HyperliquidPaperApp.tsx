import { useState } from "react";
import { OpenChartsProvider } from "../../adapter/provider.tsx";
import { Terminal } from "../../terminal/Terminal.tsx";
import { createHyperliquidPaperAdapter } from "../paper.ts";

export default function HyperliquidPaperApp() {
  const [adapter] = useState(createHyperliquidPaperAdapter);

  return (
    <OpenChartsProvider adapter={adapter}>
      <div className="flex h-full flex-col">
        <div className="shrink-0 border-b border-border bg-muted px-3 py-1 text-xs text-foreground">
          Paper trading · Live Hyperliquid prices · Simulated orders
        </div>
        <div className="min-h-0 flex-1">
          <Terminal />
        </div>
      </div>
    </OpenChartsProvider>
  );
}
