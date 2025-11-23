const API_KEY = process.env.FINNHUB_API_KEY;
const BASE_URL = "https://finnhub.io/api/v1";

const buildQueryString = (params: Record<string, string | number>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      search.append(key, String(value));
    }
  });
  if (API_KEY) {
    search.append("token", API_KEY);
  }
  return search.toString();
};

const requestFinnhub = async <T>(
  endpoint: string,
  params: Record<string, string | number>
): Promise<T> => {
  if (!API_KEY) {
    throw new Error("Missing FINNHUB_API_KEY");
  }

  const query = buildQueryString(params);
  const url = `${BASE_URL}${endpoint}?${query}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Finnhub request failed: ${response.status}`);
  }

  const data = await response.json();
  if (data?.error) {
    throw new Error(`Finnhub API error: ${data.error}`);
  }

  return data as T;
};

export interface FinnhubQuote {
  c: number; // Current price
  d: number; // Change
  dp: number; // Percent change
  h: number; // High
  l: number; // Low
  o: number; // Open
  pc: number; // Previous close
  t: number; // Timestamp
}

export interface FinnhubProfile {
  country?: string;
  currency?: string;
  exchange?: string;
  finnhubIndustry?: string;
  ipo?: string;
  logo?: string;
  marketCapitalization?: number;
  name?: string;
  phone?: string;
  shareOutstanding?: number;
  ticker?: string;
  weburl?: string;
}

export interface FinnhubCandle {
  c: number[];
  h: number[];
  l: number[];
  o: number[];
  s: "ok" | "no_data";
  t: number[];
  v: number[];
}

export const fetchQuote = async (
  symbol: string
): Promise<FinnhubQuote | null> => {
  if (!symbol) return null;
  try {
    return await requestFinnhub<FinnhubQuote>("/quote", {
      symbol: symbol.toUpperCase(),
    });
  } catch (error) {
    console.error("Failed to fetch Finnhub quote", error);
    return null;
  }
};

export const fetchCompanyProfile = async (
  symbol: string
): Promise<FinnhubProfile | null> => {
  if (!symbol) return null;
  try {
    return await requestFinnhub<FinnhubProfile>("/stock/profile2", {
      symbol: symbol.toUpperCase(),
    });
  } catch (error) {
    console.error("Failed to fetch Finnhub profile", error);
    return null;
  }
};

export const fetchStockCandles = async (
  symbol: string,
  resolution: string,
  from: number,
  to: number
): Promise<FinnhubCandle | null> => {
  if (!symbol) return null;
  try {
    return await requestFinnhub<FinnhubCandle>("/stock/candle", {
      symbol: symbol.toUpperCase(),
      resolution,
      from,
      to,
    });
  } catch (error) {
    console.error("Failed to fetch Finnhub candles", error);
    return null;
  }
};

