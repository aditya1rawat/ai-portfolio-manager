const FALLBACK_API_KEY = "2ngD2x2kQLtTuF8H9wNIubr6POHCJqlJ";
const API_KEY = process.env.FMP_API_KEY || FALLBACK_API_KEY;
const BASE_URL = "https://financialmodelingprep.com/stable";

const fetchFromFMP = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`FMP request failed: ${response.status}`);
  }

  return response.json();
};

export interface FMPCompanyProfile {
  symbol: string;
  price: number;
  beta: string;
  volAvg: number;
  mktCap: number;
  lastDiv: number;
  range: string;
  changes: number;
  companyName: string;
  currency: string;
  cik: string;
  isin: string;
  cusip: string;
  exchange: string;
  industry: string;
  website: string;
  description: string;
  ceo: string;
  sector: string;
  country: string;
  fullTimeEmployees: string | number | null;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  image: string;
  ipoDate: string;
  defaultImage: boolean;
  isEtf: boolean;
  isActivelyTrading: boolean;
}

export const fetchCompanyProfile = async (
  ticker: string
): Promise<FMPCompanyProfile | null> => {
  if (!ticker) return null;

  const params = new URLSearchParams({
    symbol: ticker.toUpperCase(),
  });

  if (API_KEY) {
    params.append("apikey", API_KEY);
  }

  const url = `${BASE_URL}/profile?${params.toString()}`;

  try {
    const data = await fetchFromFMP(url);

    if (Array.isArray(data) && data.length > 0) {
      return data[0] as FMPCompanyProfile;
    }

    console.warn("FMP profile response missing data for", ticker);
    return null;
  } catch (error) {
    console.error("Failed to fetch FMP company profile:", error);
    return null;
  }
};

export interface FMPHistoricalPricePoint {
  symbol: string;
  date: string;
  price: number;
  volume?: number;
}

type FMPHistoricalPriceResponse = {
  symbol?: string;
  date?: string;
  price?: number | string;
  volume?: number | string;
}[];

export const fetchHistoricalPriceSeries = async (
  ticker: string
): Promise<FMPHistoricalPricePoint[]> => {
  if (!ticker) return [];

  const params = new URLSearchParams({
    symbol: ticker.toUpperCase(),
  });

  if (API_KEY) {
    params.append("apikey", API_KEY);
  }

  const url = `${BASE_URL}/historical-price-eod/light?${params.toString()}`;

  try {
    const raw = (await fetchFromFMP(url)) as FMPHistoricalPriceResponse;
    if (!Array.isArray(raw)) {
      console.warn("Unexpected FMP historical price response shape");
      return [];
    }

    return raw
      .map<FMPHistoricalPricePoint | null>((entry) => {
        const price = Number(entry.price);
        const volumeValue =
          entry.volume !== undefined && entry.volume !== null
            ? Number(entry.volume)
            : undefined;

        if (!entry.date || Number.isNaN(price)) {
          return null;
        }

        return {
          symbol: entry.symbol || ticker.toUpperCase(),
          date: entry.date,
          price,
          volume: Number.isFinite(volumeValue ?? NaN)
            ? volumeValue
            : undefined,
        };
      })
      .filter(
        (point): point is FMPHistoricalPricePoint => point !== null
      );
  } catch (error) {
    console.error("Failed to fetch FMP historical prices:", error);
    return [];
  }
};

