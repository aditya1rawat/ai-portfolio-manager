import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Clock3 } from "lucide-react";
import { MarketCard, NewsItem, useMarketNews } from "@/features/market";

type ImpactLevel = "High" | "Medium" | "Low";

const focusThemes = [
  {
    title: "AI supply chain",
    detail: "Add cooling + substrate names while spreads tighten.",
    allocation: "30%",
  },
  {
    title: "Rate-cut receivers",
    detail: "Lean into quality growth / software pairs, fade banks.",
    allocation: "25%",
  },
  {
    title: "Reshoring + infra",
    detail: "Stagger entries into industrial automation + power grids.",
    allocation: "20%",
  },
];

const eventWatchlist: {
  title: string;
  schedule: string;
  impact: ImpactLevel;
  note: string;
}[] = [
  {
    title: "FOMC Minutes",
    schedule: "Wed • 2:00 PM ET",
    impact: "High",
    note: "Tone on cuts will steer risk appetite.",
  },
  {
    title: "Global PMI Flash",
    schedule: "Thu • 9:45 AM ET",
    impact: "Medium",
    note: "Focus on services momentum vs manufacturing drag.",
  },
  {
    title: "Semis earnings call",
    schedule: "Fri • After close",
    impact: "High",
    note: "Guides AI supply chain outlook into Q1.",
  },
];

type HighlightCard = {
  name: string;
  value: string;
  change: string;
  percent: string;
  trend: "up" | "down";
};

const signalTabs = [
  "Markets",
  "Sectors",
  "Events",
  "Earnings",
  "Crypto",
  "Futures",
];

const tabDescriptions: Record<string, string> = {
  Markets: "Major index snapshots with intraday performance.",
  Sectors: "Heatmap of equity sectors vs. 5-day trend.",
  Events: "Macro catalysts priced into risk assets.",
  Earnings: "Key call-outs from current earnings season.",
  Crypto: "Digital assets with notable volatility.",
  Futures: "Overnight signals from commodities and rates.",
};

const tabHighlightMap: Record<string, HighlightCard[]> = {
  Markets: [
    { name: "Dow Jones", value: "46,245.41", change: "+493.15", percent: "+1.08%", trend: "up" },
    { name: "S&P 500", value: "6,602.99", change: "+64.23", percent: "+0.98%", trend: "up" },
    { name: "Nasdaq", value: "22,273.08", change: "+195.03", percent: "+0.88%", trend: "up" },
    { name: "Russell 2000", value: "2,369.59", change: "+64.48", percent: "+2.80%", trend: "up" },
    { name: "VIX", value: "23.43", change: "-2.99", percent: "-11.32%", trend: "down" },
  ],
  Sectors: [
    { name: "Tech", value: "1,843.2", change: "+28.4", percent: "+1.56%", trend: "up" },
    { name: "Energy", value: "912.5", change: "-10.2", percent: "-1.11%", trend: "down" },
    { name: "Industrials", value: "640.3", change: "+6.1", percent: "+0.97%", trend: "up" },
    { name: "Financials", value: "1,204.8", change: "+4.4", percent: "+0.37%", trend: "up" },
  ],
  Events: [
    { name: "US CPI Breakevens", value: "2.30%", change: "-6 bps", percent: "-0.26%", trend: "down" },
    { name: "10Y Auction", value: "4.11%", change: "+3 bps", percent: "+0.07%", trend: "up" },
    { name: "ECB Minutes", value: "Risk-on", change: "+0.4σ", percent: "+0.40%", trend: "up" },
    { name: "BOJ Watch", value: "YCC intact", change: "Flat", percent: "0.00%", trend: "up" },
  ],
  Earnings: [
    { name: "NVDA", value: "$124.88", change: "+3.21", percent: "+2.64%", trend: "up" },
    { name: "MSFT", value: "$498.12", change: "+2.08", percent: "+0.42%", trend: "up" },
    { name: "JPM", value: "$184.32", change: "-1.18", percent: "-0.64%", trend: "down" },
    { name: "TSLA", value: "$261.04", change: "+5.44", percent: "+2.13%", trend: "up" },
  ],
  Crypto: [
    { name: "Bitcoin", value: "$94,120", change: "+1,240", percent: "+1.34%", trend: "up" },
    { name: "Ether", value: "$3,420", change: "-85", percent: "-2.42%", trend: "down" },
    { name: "Solana", value: "$212", change: "+9", percent: "+4.43%", trend: "up" },
    { name: "Avalanche", value: "$64", change: "-1.4", percent: "-2.14%", trend: "down" },
  ],
  Futures: [
    { name: "WTI Crude", value: "$78.44", change: "-0.82", percent: "-1.04%", trend: "down" },
    { name: "Gold", value: "$2,394", change: "+18", percent: "+0.76%", trend: "up" },
    { name: "Nat Gas", value: "$2.31", change: "+0.05", percent: "+2.21%", trend: "up" },
    { name: "US 10Y", value: "4.11%", change: "-0.03%", percent: "-0.72%", trend: "down" },
  ],
};

const impactStyles: Record<ImpactLevel, string> = {
  High: "border-red-500/30 bg-red-500/10 text-red-400",
  Medium: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  Low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
};

const formatTime = (timeStr: string) => {
  if (!timeStr) return "";
  const year = parseInt(timeStr.substring(0, 4));
  const month = parseInt(timeStr.substring(4, 6)) - 1;
  const day = parseInt(timeStr.substring(6, 8));
  const hour = parseInt(timeStr.substring(9, 11));
  const minute = parseInt(timeStr.substring(11, 13));

  // Parse as UTC to handle timezone correctly
  const date = new Date(Date.UTC(year, month, day, hour, minute));
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
};

const getSentimentBadge = (sentiment: string) => {
  if (sentiment.includes("Bullish")) {
    return (
      <span className="text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-1.5 py-0.5 rounded">
        Bullish
      </span>
    );
  }
  if (sentiment.includes("Bearish")) {
    return (
      <span className="text-[10px] bg-red-500/10 text-red-500 border border-red-500/20 px-1.5 py-0.5 rounded">
        Bearish
      </span>
    );
  }
  return null;
};

const getImpactBadge = (impact: ImpactLevel) => (
  <span
    className={`text-[11px] font-semibold tracking-wide px-2 py-0.5 rounded-full border ${impactStyles[impact]}`}
  >
    {impact}
  </span>
);

export const DashboardView = () => {
  const { news, loading, error } = useMarketNews(
    undefined,
    "financial_markets, technology, economy_macro"
  );

  const [activeTab, setActiveTab] = useState<string>(signalTabs[0]);
  const [showAllNews, setShowAllNews] = useState(false);

  const highlightCards = useMemo(
    () => tabHighlightMap[activeTab] ?? tabHighlightMap.Markets,
    [activeTab]
  );
  const activeTabDescription = tabDescriptions[activeTab];
  const visibleNews = useMemo(() => {
    const limit = showAllNews ? 12 : 6;
    return news.slice(0, limit);
  }, [news, showAllNews]);

  useEffect(() => {
    if (news.length <= 6 && showAllNews) {
      setShowAllNews(false);
    }
  }, [news.length, showAllNews]);

  const handleTabSelect = (tab: string) => {
    setActiveTab(tab);
  };

  return (
    <div className="flex-1 min-w-0 p-6 h-full overflow-y-auto custom-scrollbar">
      <div className="space-y-10">
        {/* Tabs */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.4em] text-slate-500">
            <span>Signal layers</span>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-slate-800/50">
              {signalTabs.map((tab) => {
                const isActive = tab === activeTab;
                return (
                  <button
                    type="button"
                    key={tab}
                    onClick={() => handleTabSelect(tab)}
                    className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all border-b-2 rounded-t-lg ${
                      isActive
                        ? "text-white border-primary bg-slate-900/40 shadow-inner"
                        : "text-slate-500 border-transparent hover:text-slate-300 hover:bg-slate-900/30"
                    }`}
                    aria-pressed={isActive}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
            {activeTabDescription && (
              <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">
                {activeTabDescription}
              </p>
            )}
          </div>
        </div>

        {/* Market Indices */}
        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar pr-2">
          {highlightCards.map((card) => (
            <div key={card.name} className="flex-1 min-w-[180px]">
              <MarketCard
                name={card.name}
                value={card.value}
                change={card.change}
                percent={card.percent}
                trend={card.trend}
              />
            </div>
          ))}
        </div>

        {/* Content Grid */}
        <div className="flex flex-col gap-8">
          {/* Market Feed */}
          <div className="rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Real-time feed
                </p>
                <h2 className="text-lg font-semibold text-white">Market Feed</h2>
              </div>
              {news.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllNews((prev) => !prev)}
                  className="text-xs text-primary font-semibold hover:text-primary/80 disabled:text-slate-600"
                  disabled={news.length <= 6}
                >
                  {showAllNews ? "Show fewer" : "View all"}
                </button>
              )}
            </div>

            <div className="space-y-2">
              {loading ? (
                <div className="text-slate-500 text-sm">Loading market news...</div>
              ) : error ? (
                <div className="text-red-500 text-sm">{error}</div>
              ) : news.length > 0 ? (
                visibleNews.map((item, index) => (
                  <div key={`${item.time_published}-${index}`}>
                    <NewsItem
                      source={item.source}
                      time={formatTime(item.time_published)}
                      title={item.title}
                      url={item.url}
                      badge={getSentimentBadge(item.overall_sentiment_label)}
                    />
                  </div>
                ))
              ) : (
                <div className="text-slate-500 text-sm">No news available.</div>
              )}
            </div>
          </div>

          {/* Secondary Row */}
          <div className="flex flex-col gap-6 xl:flex-row">
            {/* AI Playbook */}
            <div className="flex-1 rounded-2xl border border-slate-800/60 bg-gradient-to-br from-slate-950/80 via-slate-900/60 to-slate-950/80 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    AI playbook
                  </p>
                  <h3 className="text-lg font-semibold text-white">
                    Weekly positioning grid
                  </h3>
                </div>
                <AlertTriangle size={18} className="text-amber-400" />
              </div>

              <div className="divide-y divide-slate-800 mt-4">
                {focusThemes.map((theme) => (
                  <div key={theme.title} className="py-4 flex items-center gap-4">
                    <div className="flex-1">
                      <p className="text-base font-medium text-white">
                        {theme.title}
                      </p>
                      <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                        {theme.detail}
                      </p>
                    </div>
                    <span className="text-sm font-mono tracking-tight text-slate-300">
                      {theme.allocation}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Event Watchlist */}
            <div className="flex-1 rounded-2xl border border-slate-800/60 bg-slate-900/40 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-full bg-primary/10 border border-primary/30">
                  <Clock3 className="text-primary" size={18} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Event watchlist
                  </p>
                  <h3 className="text-lg font-semibold text-white">72h ahead</h3>
                </div>
              </div>

              <div className="space-y-5">
                {eventWatchlist.map((event) => (
                  <div key={event.title} className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-white">
                        {event.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {event.schedule}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {event.note}
                      </p>
                    </div>
                    {getImpactBadge(event.impact)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
