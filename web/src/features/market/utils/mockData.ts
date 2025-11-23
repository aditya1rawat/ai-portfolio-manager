const getHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
};

export interface AssetDetails {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  price: string;
  change: string;
  changePercent: string;
  trend: 'up' | 'down';
  afterHours: string;
  marketCap: string;
  peRatio: string;
  dividend: string;
  volume: string;
  avgVolume: string;
  high52: string;
  low52: string;
  open: string;
  prevClose: string;
  description: string;
  sector: string;
  industry: string;
  employees: string;
  ceo: string;
  website: string;
}

export const getMockAssetData = (ticker: string) => {
  const hash = getHash(ticker);
  const isUp = hash % 2 === 0;
  const changeVal = (Math.abs(hash % 200) / 100 + 0.01).toFixed(2);
  const trend: 'up' | 'down' = isUp ? 'up' : 'down';

  const points = [];
  let y = 20;
  for (let i = 0; i <= 60; i += 10) {
    const step = ((hash * (i + 1)) % 15) - 7;
    y = Math.max(5, Math.min(35, y + step));
    points.push(`${i} ${y}`);
  }
  const polyline = `M0 ${20 + (hash % 10)} ` + points.map((p) => `L${p}`).join(' ');

  return {
    name: ticker,
    change: `${isUp ? '+' : '-'}${changeVal}%`,
    trend,
    sparkline: polyline,
  };
};

export const getAssetDetails = (ticker: string): AssetDetails => {
  const hash = getHash(ticker);
  const basePrice = (hash % 500) + 50;
  const isUp = hash % 2 === 0;
  const changeAmount = (basePrice * (Math.abs(hash % 50) / 1000)).toFixed(2);
  const changePercent = ((parseFloat(changeAmount) / basePrice) * 100).toFixed(2);

  const names: Record<string, string> = {
    AAPL: 'Apple Inc.',
    GOOGL: 'Alphabet Inc.',
    MSFT: 'Microsoft Corporation',
    AMZN: 'Amazon.com, Inc.',
    TSLA: 'Tesla, Inc.',
    NVDA: 'NVIDIA Corporation',
    META: 'Meta Platforms, Inc.',
  };

  return {
    symbol: ticker,
    name: names[ticker] || `${ticker} Corp.`,
    exchange: 'NASDAQ',
    currency: 'USD',
    price: basePrice.toFixed(2),
    change: changeAmount,
    changePercent: `${changePercent}%`,
    trend: isUp ? 'up' : 'down',
    afterHours: (basePrice * 1.002).toFixed(2),
    marketCap: ((hash % 30) / 10 + 0.5).toFixed(2) + 'T',
    peRatio: (hash % 100 + 10).toFixed(2),
    dividend: hash % 3 === 0 ? `${(hash % 5 / 10).toFixed(2)}%` : '-',
    volume: ((hash % 50) + 10).toFixed(1) + 'M',
    avgVolume: ((hash % 50) + 12).toFixed(1) + 'M',
    high52: (basePrice * 1.2).toFixed(2),
    low52: (basePrice * 0.7).toFixed(2),
    open: (basePrice * 0.99).toFixed(2),
    prevClose: (basePrice - (isUp ? parseFloat(changeAmount) : -parseFloat(changeAmount))).toFixed(2),
    description: `${
      names[ticker] || ticker
    } is a technology leader driving innovation in its sector. The company focuses on expanding its global footprint through strategic R&D and market acquisitions. Recent quarterly reports suggest strong momentum despite macroeconomic headwinds.`,
    sector: 'Technology',
    industry: 'Consumer Electronics',
    employees: '150,000+',
    ceo: 'Jane Doe',
    website: `www.${ticker.toLowerCase()}.com`,
  };
};

