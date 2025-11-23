const API_KEY = process.env.TWELVE_DATA_API_KEY || "demo";
const BASE_URL = "https://api.twelvedata.com";

// Rate Limiter Configuration
const RATE_LIMIT = 8; // requests
const RATE_WINDOW = 60 * 1000; // 1 minute
const requestTimestamps: number[] = [];

const waitForRateLimit = async () => {
  const now = Date.now();
  // Remove timestamps older than the window
  while (
    requestTimestamps.length > 0 &&
    requestTimestamps[0] < now - RATE_WINDOW
  ) {
    requestTimestamps.shift();
  }

  if (requestTimestamps.length >= RATE_LIMIT) {
    const oldest = requestTimestamps[0];
    const waitTime = RATE_WINDOW - (now - oldest) + 1000; // +1s buffer
    console.warn(`Twelve Data Rate limit reached. Waiting ${waitTime}ms...`);
    await new Promise((resolve) => setTimeout(resolve, waitTime));
    return waitForRateLimit(); // Re-check after waiting
  }

  requestTimestamps.push(Date.now());
};

const fetchTwelveData = async (url: string) => {
  await waitForRateLimit();

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Twelve Data request failed: ${response.status}`);
  }

  const data = await response.json();

  if (data.code && data.code !== 200) {
    console.error("Twelve Data API Error:", data.message);
    return null;
  }

  return data;
};

export interface TwelveDataQuote {
  symbol: string;
  name: string;
  exchange: string;
  mic_code: string;
  currency: string;
  datetime: string;
  timestamp: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  previous_close: string;
  change: string;
  percent_change: string;
  average_volume: string;
  is_market_open: boolean;
  fifty_two_week: {
    low: string;
    high: string;
    low_change: string;
    high_change: string;
    low_change_percent: string;
    high_change_percent: string;
    range: string;
  };
}

export interface TwelveDataProfile {
  symbol: string;
  name: string;
  exchange: string;
  mic_code: string;
  sector: string;
  industry: string;
  employees: string;
  website: string;
  description: string;
  type: string;
  CEO: string;
  address: string;
  city: string;
  zip: string;
  state: string;
  country: string;
  phone: string;
}

export interface TwelveDataTimeSeries {
  meta: {
    symbol: string;
    interval: string;
    currency: string;
    exchange_timezone: string;
    exchange: string;
    mic_code: string;
    type: string;
  };
  values: {
    datetime: string;
    open: string;
    high: string;
    low: string;
    close: string;
    volume: string;
  }[];
}

export const fetchStockQuote = async (
  ticker: string
): Promise<TwelveDataQuote | null> => {
  const params = new URLSearchParams({
    symbol: ticker,
    apikey: API_KEY,
  });

  try {
    const data = await fetchTwelveData(`${BASE_URL}/quote?${params.toString()}`);
    return data;
  } catch (error) {
    console.error("Failed to fetch stock quote:", error);
    return null;
  }
};

export const fetchCompanyProfile = async (
  ticker: string
): Promise<TwelveDataProfile | null> => {
  const params = new URLSearchParams({
    symbol: ticker,
    apikey: API_KEY,
  });

  try {
    const data = await fetchTwelveData(
      `${BASE_URL}/profile?${params.toString()}`
    );
    return data;
  } catch (error) {
    console.error("Failed to fetch company profile:", error);
    return null;
  }
};

export const fetchTimeSeries = async (
  ticker: string,
  interval: string = "5min",
  outputsize: number = 30
): Promise<TwelveDataTimeSeries | null> => {
  const params = new URLSearchParams({
    symbol: ticker,
    interval: interval,
    outputsize: outputsize.toString(),
    apikey: API_KEY,
  });

  try {
    const data = await fetchTwelveData(
      `${BASE_URL}/time_series?${params.toString()}`
    );
    return data;
  } catch (error) {
    console.error("Failed to fetch time series:", error);
    return null;
  }
};
