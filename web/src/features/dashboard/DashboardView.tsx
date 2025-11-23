import { ChevronUp } from "lucide-react";
import { MarketCard, NewsItem, useMarketNews } from "@/features/market";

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

export const DashboardView = () => {
  const { news, loading, error } = useMarketNews(
    undefined,
    "financial_markets, technology, economy_macro"
  );

  return (
    <div className="flex-1 min-w-0 p-6 h-full overflow-y-auto custom-scrollbar">
      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 mb-8 no-scrollbar border-b border-slate-800/50">
        {["Markets", "Sectors", "Events", "Earnings", "Crypto", "Futures"].map(
          (tab, i) => (
            <button
              key={tab}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all border-b-2 ${
                i === 0
                  ? "text-white border-primary"
                  : "text-slate-500 border-transparent hover:text-slate-300"
              }`}
            >
              {tab}
            </button>
          )
        )}
      </div>

      {/* Market Indices */}
      <div className="flex gap-4 overflow-x-auto pb-4 mb-10 no-scrollbar pr-2">
        <MarketCard
          name="Dow Jones"
          value="46,245.41"
          change="+493.15"
          percent="+1.08%"
          trend="up"
        />
        <MarketCard
          name="S&P 500"
          value="6,602.99"
          change="+64.23"
          percent="+0.98%"
          trend="up"
        />
        <MarketCard
          name="Nasdaq"
          value="22,273.08"
          change="+195.03"
          percent="+0.88%"
          trend="up"
        />
        <MarketCard
          name="Russell 2000"
          value="2,369.59"
          change="+64.48"
          percent="+2.80%"
          trend="up"
        />
        <MarketCard
          name="VIX"
          value="23.43"
          change="-2.99"
          percent="-11.32%"
          trend="down"
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Latest Updates */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Market Feed</h2>
            <button className="text-xs text-primary font-medium hover:text-blue-400">
              View All
            </button>
          </div>

          <div className="space-y-2">
            {loading ? (
              <div className="text-slate-500 text-sm">
                Loading market news...
              </div>
            ) : error ? (
              <div className="text-red-500 text-sm">{error}</div>
            ) : news.length > 0 ? (
              news
                .slice(0, 5)
                .map((item, index) => (
                  <NewsItem
                    key={index}
                    source={item.source}
                    time={formatTime(item.time_published)}
                    title={item.title}
                    url={item.url}
                    badge={getSentimentBadge(item.overall_sentiment_label)}
                  />
                ))
            ) : (
              <div className="text-slate-500 text-sm">No news available.</div>
            )}
          </div>
        </div>

        {/* US Market Summary */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Daily Briefing</h2>
            <div className="flex -space-x-2">
              <div className="w-6 h-6 rounded-full bg-slate-700 border border-slate-900 flex items-center justify-center text-[8px] text-white">
                AI
              </div>
              <div className="w-6 h-6 rounded-full bg-slate-600 border border-slate-900 flex items-center justify-center text-[8px] text-white">
                WSJ
              </div>
            </div>
          </div>

          <div className="flex-1 bg-gradient-to-br from-slate-900 to-slate-900/50 rounded-xl p-6 border border-slate-800/80 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

            <h4 className="font-semibold text-slate-100 text-lg mb-3 leading-snug">
              Volatility precedes surge as markets eye Fed policy shift
            </h4>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              US stock markets saw significant volatility throughout the week,
              with major indices closing Friday with gains after a mid-week
              sell-off. The rebound was sparked by comments from a New York Fed
              official suggesting a potential December rate cut.
            </p>

            <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-800/50">
              <span className="text-xs text-slate-500">
                Generated by MarketMind AI • 15 min ago
              </span>
              <button className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors">
                <ChevronUp size={16} className="rotate-45" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
