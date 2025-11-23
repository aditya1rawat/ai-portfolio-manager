export interface NewsArticle {
  title: string;
  url: string;
  time_published: string;
  authors: string[];
  summary: string;
  banner_image: string;
  source: string;
  category_within_source: string;
  source_domain: string;
  topics: { topic: string; relevance_score: string }[];
  overall_sentiment_score: number;
  overall_sentiment_label: string;
  ticker_sentiment: {
    ticker: string;
    relevance_score: string;
    ticker_sentiment_score: string;
    ticker_sentiment_label: string;
  }[];
}

export interface NewsSentimentResponse {
  items: string;
  sentiment_score_definition: string;
  relevance_score_definition: string;
  feed: NewsArticle[];
}

export interface GlobalQuote {
  "01. symbol": string;
  "02. open": string;
  "03. high": string;
  "04. low": string;
  "05. price": string;
  "06. volume": string;
  "07. latest trading day": string;
  "08. previous close": string;
  "09. change": string;
  "10. change percent": string;
}

export interface CompanyOverview {
  Symbol: string;
  AssetType: string;
  Name: string;
  Description: string;
  CIK: string;
  Exchange: string;
  Currency: string;
  Country: string;
  Sector: string;
  Industry: string;
  Address: string;
  FiscalYearEnd: string;
  LatestQuarter: string;
  MarketCapitalization: string;
  EBITDA: string;
  PERatio: string;
  PEGRatio: string;
  BookValue: string;
  DividendPerShare: string;
  DividendYield: string;
  EPS: string;
  RevenuePerShareTTM: string;
  ProfitMargin: string;
  OperatingMarginTTM: string;
  ReturnOnAssetsTTM: string;
  ReturnOnEquityTTM: string;
  RevenueTTM: string;
  GrossProfitTTM: string;
  DilutedEPSTTM: string;
  QuarterlyEarningsGrowthYOY: string;
  QuarterlyRevenueGrowthYOY: string;
  AnalystTargetPrice: string;
  TrailingPE: string;
  ForwardPE: string;
  PriceToSalesRatioTTM: string;
  PriceToBookRatio: string;
  EVToRevenue: string;
  EVToEBITDA: string;
  Beta: string;
  "52WeekHigh": string;
  "52WeekLow": string;
  "50DayMovingAverage": string;
  "200DayMovingAverage": string;
  SharesOutstanding: string;
  DividendDate: string;
  ExDividendDate: string;
}

export interface IntradaySeries {
  [key: string]: {
    "1. open": string;
    "2. high": string;
    "3. low": string;
    "4. close": string;
    "5. volume": string;
  };
}

const API_KEY = process.env.ALPHA_VANTAGE_API_KEY || "demo";
const BASE_URL = "https://www.alphavantage.co/query";
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

// Rate Limiter Configuration
const RATE_LIMIT = 5; // requests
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
    console.warn(`Rate limit reached. Waiting ${waitTime}ms...`);
    await new Promise((resolve) => setTimeout(resolve, waitTime));
    return waitForRateLimit(); // Re-check after waiting
  }

  requestTimestamps.push(Date.now());
};

const fetchWithCache = async (url: string) => {
  const cacheKey = `av_cache_${url}`;
  const cachedItem = localStorage.getItem(cacheKey);

  if (cachedItem) {
    try {
      const { timestamp, data } = JSON.parse(cachedItem);
      if (Date.now() - timestamp < CACHE_DURATION) {
        return data;
      }
    } catch (e) {
      console.warn("Error parsing cache", e);
      localStorage.removeItem(cacheKey);
    }
  }

  // Apply rate limiting before network request
  await waitForRateLimit();

  const response = await fetch(url);
  const data = await response.json();

  // Don't cache error responses or rate limit messages
  if (data.Information || data.Note || data["Error Message"]) {
    return data;
  }

  try {
    localStorage.setItem(
      cacheKey,
      JSON.stringify({
        timestamp: Date.now(),
        data,
      })
    );
  } catch (e) {
    console.warn("Failed to cache data", e);
  }

  return data;
};

const getTimeFrom = () => {
  const date = new Date();
  date.setDate(date.getDate() - 3);
  return date
    .toISOString()
    .replace(/[^0-9T]/g, "")
    .slice(0, 13);
};

export const fetchStockQuote = async (
  ticker: string
): Promise<GlobalQuote | null> => {
  const params = new URLSearchParams({
    function: "GLOBAL_QUOTE",
    symbol: ticker,
    apikey: API_KEY,
  });

  try {
    const data = await fetchWithCache(`${BASE_URL}?${params.toString()}`);
    if (data["Global Quote"]) {
      return data["Global Quote"];
    }
    return null;
  } catch (error) {
    console.error("Failed to fetch stock quote:", error);
    return null;
  }
};

export const fetchCompanyOverview = async (
  ticker: string
): Promise<CompanyOverview | null> => {
  const params = new URLSearchParams({
    function: "OVERVIEW",
    symbol: ticker,
    apikey: API_KEY,
  });

  try {
    const data = await fetchWithCache(`${BASE_URL}?${params.toString()}`);
    if (data.Symbol) {
      return data;
    }
    return null;
  } catch (error) {
    console.error("Failed to fetch company overview:", error);
    return null;
  }
};

export const fetchIntradaySeries = async (
  ticker: string
): Promise<IntradaySeries | null> => {
  const params = new URLSearchParams({
    function: "TIME_SERIES_INTRADAY",
    symbol: ticker,
    interval: "5min",
    apikey: API_KEY,
  });

  try {
    const data = await fetchWithCache(`${BASE_URL}?${params.toString()}`);
    if (data["Time Series (5min)"]) {
      return data["Time Series (5min)"];
    }
    return null;
  } catch (error) {
    console.error("Failed to fetch intraday series:", error);
    return null;
  }
};

export const fetchMarketNews = async (
  tickers?: string,
  topics?: string,
  limit: number = 50
): Promise<NewsArticle[]> => {
  const params = new URLSearchParams({
    function: "NEWS_SENTIMENT",
    apikey: API_KEY,
    limit: limit.toString(),
    sort: "RELEVANCE",
    time_from: getTimeFrom(),
  });

  if (tickers) params.append("tickers", tickers);
  if (topics) params.append("topics", topics);

  try {
    const data = await fetchWithCache(`${BASE_URL}?${params.toString()}`);

    if (data.Information) {
      console.warn("Alpha Vantage API Information:", data.Information);
    }
    if (data.Note) {
      console.warn("Alpha Vantage API Note:", data.Note);
    }
    if (data["Error Message"]) {
      console.error("Alpha Vantage API Error:", data["Error Message"]);
    }

    if (!data.feed) {
      console.warn("No feed data found in response", data);
      return [];
    }

    return data.feed;
  } catch (error) {
    console.error("Failed to fetch market news:", error);
    return [];
  }
};
