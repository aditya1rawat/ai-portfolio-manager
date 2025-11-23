import { useState, useEffect } from "react";
import { fetchStockQuote, fetchTimeSeries } from "../api/twelveData";

export interface WatchlistAssetData {
  price: string;
  change: string;
  changePercent: string;
  trend: "up" | "down";
  sparklineData?: number[];
}

export const useWatchlistData = (tickers: string[]) => {
  const [data, setData] = useState<Record<string, WatchlistAssetData>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const newData: Record<string, WatchlistAssetData> = { ...data };

      // We fetch sequentially to be nice to the rate limiter
      for (const ticker of tickers) {
        if (newData[ticker]) continue; // Skip if already loaded

        try {
          // Fetch quote for price info
          const quote = await fetchStockQuote(ticker);

          // Fetch a small amount of history for sparkline (e.g. last 10 points of 1day or 1h)
          // To save API calls, we might skip this or do it very sparingly.
          // But user requested "smaller version of the graph".
          // Let's try to fetch it.
          const timeSeries = await fetchTimeSeries(ticker, "1day", 10);

          if (quote) {
            let sparklineData: number[] = [];
            if (timeSeries && timeSeries.values) {
              sparklineData = timeSeries.values
                .map((v) => parseFloat(v.close))
                .reverse();
            }

            newData[ticker] = {
              price: parseFloat(quote.close).toFixed(2),
              change: parseFloat(quote.change).toFixed(2),
              changePercent: parseFloat(quote.percent_change).toFixed(3) + "%",
              trend: parseFloat(quote.change) >= 0 ? "up" : "down",
              sparklineData,
            };
            // Update state incrementally
            setData((prev) => ({ ...prev, [ticker]: newData[ticker] }));
          }
        } catch (error) {
          console.error(`Failed to fetch data for ${ticker}`, error);
        }
      }
      setLoading(false);
    };

    if (tickers.length > 0) {
      loadData();
    }
  }, [tickers]);

  return { data, loading };
};
