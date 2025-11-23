import { useState, useEffect } from "react";
import { fetchCompanyOverview } from "../api/alphaVantage";
import {
  fetchCompanyProfile as fetchFmpCompanyProfile,
  fetchHistoricalPriceSeries,
  FMPHistoricalPricePoint,
} from "../api/fmp";
import { AssetDetails } from "../utils/mockData";
import {
  fetchCompanyProfile as fetchFinnhubCompanyProfile,
  fetchQuote as fetchFinnhubQuote,
} from "../api/finnhub";

export interface StockData extends AssetDetails {
  chartData?: { x: number; y: number }[];
  afterHoursChange?: string;
}

const toNumber = (value?: number | string | null) => {
  if (value === undefined || value === null) return null;
  const parsed = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isFinite(parsed)) {
    return parsed;
  }
  return null;
};

const formatLargeNumber = (value?: number | string | null) => {
  const numeric = toNumber(value);
  if (numeric === null) return "-";
  if (numeric >= 1e12) return `${(numeric / 1e12).toFixed(2)}T`;
  if (numeric >= 1e9) return `${(numeric / 1e9).toFixed(2)}B`;
  if (numeric >= 1e6) return `${(numeric / 1e6).toFixed(2)}M`;
  return numeric.toLocaleString();
};

const formatEmployees = (value?: number | string | null) => {
  const numeric = toNumber(value);
  if (numeric === null) return "N/A";
  return Math.round(numeric).toLocaleString();
};

const normalizeWebsite = (url?: string | null) => {
  if (!url) return "N/A";
  return url.trim();
};

const formatVolume = (value?: string | number | null) => {
  if (value === undefined || value === null) return "-";
  const numeric =
    typeof value === "string" ? parseFloat(value) : Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) return "-";
  if (numeric >= 1e9) return `${(numeric / 1e9).toFixed(1)}B`;
  if (numeric >= 1e6) return `${(numeric / 1e6).toFixed(1)}M`;
  return numeric.toLocaleString();
};

const formatNumberString = (value?: number | null, digits: number = 2) => {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return "0.00";
  }
  return value.toFixed(digits);
};

const MS_IN_DAY = 24 * 60 * 60 * 1000;

const RANGE_TO_DAYS: Record<string, number> = {
  "1D": 2,
  "5D": 5,
  "1M": 30,
  "6M": 180,
  "1Y": 365,
  "5Y": 365 * 5,
};

const filterHistoricalPriceData = (
  data: FMPHistoricalPricePoint[],
  timeRange: string
) => {
  if (!data?.length) return [];

  const sorted = [...data].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  if (timeRange === "MAX") {
    return sorted;
  }

  if (timeRange === "YTD") {
    const startOfYear = new Date(new Date().getFullYear(), 0, 1).getTime();
    const filtered = sorted.filter(
      (point) => new Date(point.date).getTime() >= startOfYear
    );
    return filtered.length > 1 ? filtered : sorted.slice(-30);
  }

  const days = RANGE_TO_DAYS[timeRange] ?? 30;
  const cutoff = Date.now() - days * MS_IN_DAY;

  let filtered = sorted.filter(
    (point) => new Date(point.date).getTime() >= cutoff
  );

  if (filtered.length < 2) {
    filtered = sorted.slice(-Math.min(sorted.length, Math.max(2, days)));
  }

  return filtered;
};

export const useStockData = (ticker: string, timeRange: string = "1D") => {
  const [data, setData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch data in parallel
        const [
          quote,
          overview,
          fmpProfile,
          finnhubProfile,
          historicalPrices,
        ] = await Promise.all([
          fetchFinnhubQuote(ticker),
          fetchCompanyOverview(ticker),
          fetchFmpCompanyProfile(ticker),
          fetchFinnhubCompanyProfile(ticker),
          fetchHistoricalPriceSeries(ticker),
        ]);

        if (!quote) {
          throw new Error("Failed to fetch stock data");
        }

        const filteredHistorical = filterHistoricalPriceData(
          historicalPrices,
          timeRange
        );

        const chartData =
          filteredHistorical.length > 1
            ? filteredHistorical.map((point) => ({
                x: new Date(point.date).getTime(),
                y: Number(point.price),
              }))
            : [];

        const latestDailyVolume =
          filteredHistorical.length > 0
            ? filteredHistorical[filteredHistorical.length - 1].volume ?? null
            : null;

        const marketCapValue =
          formatLargeNumber(
            fmpProfile?.mktCap ??
              overview?.MarketCapitalization ??
              (finnhubProfile?.marketCapitalization
                ? finnhubProfile.marketCapitalization * 1_000_000_000
                : null)
          ) ?? "-";
        const dividendYield = overview?.DividendYield
          ? (parseFloat(overview.DividendYield) * 100).toFixed(2) + "%"
          : fmpProfile?.lastDiv
          ? `$${Number(fmpProfile.lastDiv).toFixed(2)}`
          : "-";
        const description =
          fmpProfile?.description?.trim() ||
          overview?.Description ||
          "No description available.";
        const sector =
          fmpProfile?.sector || overview?.Sector || finnhubProfile?.finnhubIndustry || "-";
        const industry =
          fmpProfile?.industry ||
          overview?.Industry ||
          finnhubProfile?.finnhubIndustry ||
          "-";
        const employees = formatEmployees(fmpProfile?.fullTimeEmployees);
        const ceo = fmpProfile?.ceo || "N/A";
        const website = normalizeWebsite(
          fmpProfile?.website || finnhubProfile?.weburl
        );

        // Combine data
        const combinedData: StockData = {
          symbol: ticker.toUpperCase(),
          name:
            finnhubProfile?.name ||
            fmpProfile?.companyName ||
            ticker.toUpperCase(),
          exchange: finnhubProfile?.exchange || "NASDAQ",
          currency: finnhubProfile?.currency || "USD",
          price: formatNumberString(quote.c),
          change: formatNumberString(quote.d),
          changePercent: `${formatNumberString(quote.dp)}%`,
          trend: (quote.d ?? 0) >= 0 ? "up" : "down",
          afterHours: formatNumberString(quote.c),
          afterHoursChange: formatNumberString(quote.dp),
          marketCap: marketCapValue,
          peRatio: overview?.PERatio || "-",
          dividend: dividendYield,
          volume: formatVolume(latestDailyVolume),
          avgVolume: formatVolume(fmpProfile?.volAvg ?? null),
          high52: overview?.["52WeekHigh"] || "-",
          low52: overview?.["52WeekLow"] || "-",
          open: formatNumberString(quote.o),
          prevClose: formatNumberString(quote.pc),
          description,
          sector,
          industry,
          employees,
          ceo,
          website,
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
