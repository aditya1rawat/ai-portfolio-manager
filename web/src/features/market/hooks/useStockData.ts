import { useState, useEffect } from "react";
import {
  fetchStockQuote,
  fetchTimeSeries,
  TwelveDataQuote,
  TwelveDataTimeSeries,
} from "../api/twelveData";
import { fetchCompanyOverview } from "../api/alphaVantage";
import { AssetDetails } from "../utils/mockData";

export interface StockData extends AssetDetails {
  chartData?: { x: number; y: number }[];
}

export const useStockData = (ticker: string, timeRange: string = "1D") => {
  const [data, setData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Determine interval and outputsize based on timeRange
        let interval = "5min";
        let outputsize = 78; // 1 day of 5min bars (approx 6.5 hours)

        switch (timeRange) {
          case "1D":
            interval = "5min";
            outputsize = 78;
            break;
          case "5D":
            interval = "30min";
            outputsize = 65; // 5 days * 13 bars/day
            break;
          case "1M":
            interval = "2h"; // 1 month
            outputsize = 60;
            break;
          case "6M":
            interval = "1day";
            outputsize = 130; // ~21 trading days * 6
            break;
          case "YTD":
          case "1Y":
            interval = "1day";
            outputsize = 260;
            break;
          case "5Y":
            interval = "1week";
            outputsize = 260;
            break;
          case "MAX":
            interval = "1month";
            outputsize = 120; // 10 years
            break;
          default:
            interval = "5min";
            outputsize = 78;
        }

        // Fetch data in parallel
        // Use Twelve Data for Price/Chart (Better Realtime/History)
        // Use Alpha Vantage for Overview (Better Fundamentals: Market Cap, PE, etc.)
        const [quote, overview, timeSeries] = await Promise.all([
          fetchStockQuote(ticker),
          fetchCompanyOverview(ticker),
          fetchTimeSeries(ticker, interval, outputsize),
        ]);

        if (!quote) {
          throw new Error("Failed to fetch stock data");
        }

        // Process Chart Data
        let chartData: { x: number; y: number }[] = [];
        if (timeSeries && timeSeries.values) {
          // Twelve Data returns values in reverse chronological order (newest first)
          // We want chronological for the chart (oldest first)
          const sortedValues = [...timeSeries.values].reverse();
          chartData = sortedValues.map((val, index) => ({
            x: index,
            y: parseFloat(val.close),
          }));
        }

        // Combine data
        const combinedData: StockData = {
          symbol: ticker,
          name: quote.name || ticker,
          exchange: quote.exchange || "NASDAQ",
          currency: quote.currency || "USD",
          price: parseFloat(quote.close).toFixed(2),
          change: parseFloat(quote.change).toFixed(2),
          changePercent: quote.percent_change + "%",
          trend: parseFloat(quote.change) >= 0 ? "up" : "down",
          afterHours: "0.00", // Not available directly
          marketCap: overview
            ? (parseInt(overview.MarketCapitalization) / 1000000000000).toFixed(
                2
              ) + "T"
            : "-",
          peRatio: overview?.PERatio || "-",
          dividend: overview?.DividendYield
            ? (parseFloat(overview.DividendYield) * 100).toFixed(2) + "%"
            : "-",
          volume: (parseInt(quote.volume) / 1000000).toFixed(1) + "M",
          avgVolume:
            (parseInt(quote.average_volume) / 1000000).toFixed(1) + "M",
          high52: quote.fifty_two_week?.high || "-",
          low52: quote.fifty_two_week?.low || "-",
          open: parseFloat(quote.open).toFixed(2),
          prevClose: parseFloat(quote.previous_close).toFixed(2),
          description: overview?.Description || "No description available.",
          sector: overview?.Sector || "-",
          industry: overview?.Industry || "-",
          employees: "N/A", // Not in AV Overview directly (SharesOutstanding is different)
          ceo: "N/A", // Not in AV Overview
          website: "N/A",
          chartData,
        };

        setData(combinedData);
      } catch (err) {
        console.error(err);
        setError("Failed to load stock data");
      } finally {
        setLoading(false);
      }
    };

    if (ticker) {
      loadData();
    }
  }, [ticker, timeRange]);

  return { data, loading, error };
};
