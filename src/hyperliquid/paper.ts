import { createDemoAdapter } from "../adapter/demo.ts";
import type { MarketDataSource, OpenChartsAdapter, Unsubscribe } from "../adapter/types.ts";
import { mark, registerPaperSymbols } from "../services/demo/engine.ts";
import { getEndpoints } from "./config.ts";
import { createInfoClient } from "./info.ts";
import { createHyperliquidMarketData } from "./marketData.ts";
import { HYPERLIQUID_PAPER_ADAPTER_NAME } from "./ui/mode.ts";
import { createHlSocket } from "./ws.ts";

export function createHyperliquidPaperAdapter(
  feed: MarketDataSource = createMainnetFeed(),
): OpenChartsAdapter {
  const paper = createDemoAdapter();
  const trading = paper.trading;
  let unsubscribe: Unsubscribe | undefined;

  return {
    name: HYPERLIQUID_PAPER_ADAPTER_NAME,
    marketData: {
      ...feed,
      async getSymbols() {
        const symbols = await feed.getSymbols();
        registerPaperSymbols(symbols);
        return symbols;
      },
      connect() {
        unsubscribe ??= feed.subscribe((event) => {
          if (event.type === "tick") mark(event.symbol, (event.bid + event.ask) / 2);
        });
        return feed.connect?.();
      },
      disconnect() {
        unsubscribe?.();
        unsubscribe = undefined;
        feed.disconnect?.();
      },
    },
    trading: {
      ...trading,
      async placeOrder(input) {
        const quote = await feed.getQuote?.(input.symbol);
        const price = quote ? (quote.bid + quote.ask) / 2 : NaN;
        if (!Number.isFinite(price) || price <= 0) {
          throw new Error(`No live quote for ${input.symbol} yet.`);
        }
        mark(input.symbol, price);
        return trading.placeOrder(input);
      },
    },
    storage: paper.storage,
  };
}

function createMainnetFeed() {
  const endpoints = getEndpoints("mainnet");
  return createHyperliquidMarketData({
    info: createInfoClient({ baseUrl: endpoints.rest }),
    socket: createHlSocket({ url: endpoints.ws }),
  });
}
