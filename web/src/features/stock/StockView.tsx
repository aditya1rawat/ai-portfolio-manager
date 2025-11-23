import { Fragment, useEffect, useRef, useState, type FC } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Globe,
  Building2,
  Users,
  DollarSign,
  BarChart2,
  Search,
  BrainCircuit,
  Wand2,
  Share2,
  MoreHorizontal,
} from "lucide-react";
import { NewsItem, useMarketNews, useStockData } from "@/features/market";
import type { Watchlist } from "@/types";

const formatTime = (timeStr: string) => {
  if (!timeStr) return "";
  const year = parseInt(timeStr.substring(0, 4));
  const month = parseInt(timeStr.substring(4, 6)) - 1;
  const day = parseInt(timeStr.substring(6, 8));
  const hour = parseInt(timeStr.substring(9, 11));
  const minute = parseInt(timeStr.substring(11, 13));

  const date = new Date(year, month, day, hour, minute);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
};

type WatchlistStatus = "idle" | "added" | "exists" | "error";

const WATCHLIST_STORAGE_KEY = "hivance_watchlists";
const SUMMARY_COLLAPSE_LENGTH = 360;
const FALLBACK_WATCHLIST: Watchlist = {
  id: "quick-captures",
  name: "Quick Captures",
  items: [],
  isExpanded: true,
};

const SkeletonLine: FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`animate-pulse rounded-md bg-slate-800/60 ${className}`} />
);

export const StockView = ({
  ticker,
  onBack,
}: {
  ticker: string;
  onBack: () => void;
}) => {
  const [timeRange, setTimeRange] = useState("YTD");
  const [isSummaryExpanded, setSummaryExpanded] = useState(false);
  const {
    data,
    loading: stockLoading,
    error: stockError,
  } = useStockData(ticker, timeRange);
  const { news, loading: newsLoading } = useMarketNews(ticker);
  const [watchlistStatus, setWatchlistStatus] =
    useState<WatchlistStatus>("idle");
  const statusResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (statusResetRef.current) {
        clearTimeout(statusResetRef.current);
      }
    };
  }, []);

  if (stockLoading)
    return <StockViewSkeleton onBack={onBack} ticker={ticker} />;
  if (stockError || !data)
    return (
      <div className="p-8 text-red-500">
        Error loading stock data. Please try again later.
      </div>
    );

  const isPositive = data.trend === "up";
  const accentColor = isPositive ? "text-emerald-400" : "text-red-400";
  const accentBg = isPositive ? "bg-emerald-500/10" : "bg-red-500/10";
  const accentBorder = isPositive
    ? "border-emerald-500/20"
    : "border-red-500/20";

  // Generate chart path from real data
  const generateChartPath = (width: number, height: number) => {
    if (!data.chartData || data.chartData.length === 0) return "";

    const points = data.chartData;
    const minX = points[0].x;
    const maxX = points[points.length - 1].x;
    const minY = Math.min(...points.map((p) => p.y));
    const maxY = Math.max(...points.map((p) => p.y));

    const rangeX = maxX - minX;
    const rangeY = maxY - minY;

    // Add some padding to Y range
    const paddingY = rangeY * 0.1;
    const effectiveMinY = minY - paddingY;
    const effectiveMaxY = maxY + paddingY;
    const effectiveRangeY = effectiveMaxY - effectiveMinY;

    const pathPoints = points.map((p) => {
      const x = ((p.x - minX) / rangeX) * width;
      const y = height - ((p.y - effectiveMinY) / effectiveRangeY) * height;
      return `${x},${y}`;
    });

    return "M" + pathPoints.join(" L");
  };

  const chartPath = generateChartPath(800, 300);

  const scheduleWatchlistStatus = (status: WatchlistStatus) => {
    setWatchlistStatus(status);
    if (statusResetRef.current) {
      clearTimeout(statusResetRef.current);
    }
    if (status !== "idle") {
      statusResetRef.current = setTimeout(() => {
        setWatchlistStatus("idle");
      }, 2500);
    }
  };

  const handleAddToWatchlist = () => {
    if (typeof window === "undefined") {
      scheduleWatchlistStatus("error");
      return;
    }

    try {
      const storedLists = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
      let lists: Watchlist[] = [];

      if (storedLists) {
        const parsed = JSON.parse(storedLists);
        if (Array.isArray(parsed)) {
          lists = parsed;
        }
      }

      if (!lists.length) {
        lists = [{ ...FALLBACK_WATCHLIST, id: `quick-${Date.now()}` }];
      }

      let targetIndex = lists.findIndex((list) => !list.isSystem);
      if (targetIndex === -1) {
        targetIndex = 0;
      }

      const targetList = lists[targetIndex] ?? lists[0];
      const normalizedSymbol = data.symbol.toUpperCase();
      const currentItems = targetList.items ?? [];

      if (currentItems.includes(normalizedSymbol)) {
        scheduleWatchlistStatus("exists");
        return;
      }

      const updatedList: Watchlist = {
        ...targetList,
        items: [normalizedSymbol, ...currentItems],
      };

      const updatedLists = [...lists];
      updatedLists[targetIndex] = updatedList;

      window.localStorage.setItem(
        WATCHLIST_STORAGE_KEY,
        JSON.stringify(updatedLists)
      );
      scheduleWatchlistStatus("added");
    } catch (error) {
      console.error("Failed to update watchlist", error);
      scheduleWatchlistStatus("error");
    }
  };

  const addButtonLabel =
    watchlistStatus === "added"
      ? "Added"
      : watchlistStatus === "exists"
      ? "In Watchlist"
      : watchlistStatus === "error"
      ? "Try again"
      : "Add to Watchlist";
  const addButtonDisabled =
    watchlistStatus === "added" || watchlistStatus === "exists";
  const watchlistMessage =
    watchlistStatus === "added"
      ? `${data.symbol} added to your lists.`
      : watchlistStatus === "exists"
      ? `${data.symbol} already lives in your lists.`
      : watchlistStatus === "error"
      ? "Unable to update watchlist. Please retry."
      : "";
  const watchlistMessageClass =
    watchlistStatus === "error"
      ? "text-red-400"
      : watchlistStatus === "exists"
      ? "text-amber-300"
      : "text-emerald-400";
  const websiteUrl =
    data.website && data.website !== "N/A"
      ? data.website.startsWith("http")
        ? data.website
        : `https://${data.website}`
      : null;
  const websiteLabel = websiteUrl
    ? websiteUrl.replace(/^https?:\/\//i, "").replace(/\/$/, "")
    : "N/A";
  const summaryText =
    data.description?.trim() || "No company overview available.";
  const shouldTruncateSummary = summaryText.length > SUMMARY_COLLAPSE_LENGTH;
  const displayedSummary =
    shouldTruncateSummary && !isSummaryExpanded
      ? `${summaryText.slice(0, SUMMARY_COLLAPSE_LENGTH).trimEnd()}…`
      : summaryText;

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-950/20">
      {/* Header / Nav */}
      <div className="px-6 py-4 border-b border-slate-800/50 flex items-center justify-between sticky top-0 bg-black/40 backdrop-blur-xl z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-slate-800 flex items-center justify-center font-bold text-white text-lg shadow-inner">
                {data.symbol[0]}
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight leading-none">
                  {data.name}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-mono text-slate-400">
                    {data.symbol}
                  </span>
                  <span className="text-xs text-slate-600">•</span>
                  <span className="text-xs text-slate-500">
                    {data.exchange}
                  </span>
                  <span className="text-xs text-slate-600">•</span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <img
                      src={`https://flagcdn.com/w20/us.png`}
                      className="w-4 h-3 rounded-[2px]"
                      alt="US"
                    />
                    USD
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddToWatchlist}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                addButtonDisabled
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-slate-700 hover:bg-slate-800 text-slate-300"
              }`}
              disabled={addButtonDisabled}
            >
              {addButtonLabel}
            </button>
            <button className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
              <Share2 size={18} />
            </button>
            <button className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
              <MoreHorizontal size={18} />
            </button>
          </div>
          {watchlistStatus !== "idle" && (
            <span
              className={`text-[11px] font-medium ${watchlistMessageClass}`}
            >
              {watchlistMessage}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-8 max-w-7xl mx-auto space-y-8">
          {/* Top Row: Price & Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Price Info */}
            <div className="col-span-1 lg:col-span-3 xl:col-span-3">
              <div className="flex items-end gap-6 mb-8">
                <div>
                  <div className="text-6xl font-bold text-white tracking-tighter">
                    ${data.price}
                  </div>
                  <div
                    className={`flex items-center gap-3 mt-2 text-lg font-medium ${accentColor}`}
                  >
                    <span className="flex items-center">
                      {isPositive ? (
                        <ArrowUpRight size={24} className="mr-1" />
                      ) : (
                        <ArrowDownRight size={24} className="mr-1" />
                      )}
                      {data.change} ({data.changePercent})
                    </span>
                    <span className="text-sm text-slate-500 font-normal">
                      Today
                    </span>
                  </div>
                </div>
                <div className="mb-2 pl-6 border-l border-slate-800">
                  <div className="text-sm text-slate-500 mb-1">After Hours</div>
                  <div className="text-xl font-mono text-slate-300">
                    ${data.afterHours}{" "}
                    <span
                      className="text-xs ml-1"
                      style={{
                        color:
                          Number(data.afterHoursChange) >= 0
                            ? "#10b981"
                            : "#ef4444",
                      }}
                    >
                      {Number(data.afterHoursChange) >= 0 ? "+" : ""}
                      {0.0}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Chart Container */}
              <div className="bg-slate-900/30 border border-slate-800/60 rounded-2xl p-6 relative overflow-hidden group">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800/50">
                    {["1D", "5D", "1M", "6M", "YTD", "1Y", "5Y", "MAX"].map(
                      (t) => (
                        <button
                          key={t}
                          onClick={() => setTimeRange(t)}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                            timeRange === t
                              ? "bg-slate-700 text-white shadow-sm"
                              : "text-slate-500 hover:text-slate-300"
                          }`}
                        >
                          {t}
                        </button>
                      )
                    )}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    {(() => {
                      // NYSE hours: 9:30am - 4:00pm ET, Monday to Friday
                      const now = new Date();
                      // Convert to US Eastern Time
                      const nowEST = new Date(
                        now.toLocaleString("en-US", {
                          timeZone: "America/New_York",
                        })
                      );
                      const day = nowEST.getDay(); // 0=Sunday, 6=Saturday
                      const hours = nowEST.getHours();
                      const minutes = nowEST.getMinutes();
                      const openMinutes = 9 * 60 + 30; // 9:30am
                      const closeMinutes = 16 * 60; // 4:00pm
                      const nowMinutes = hours * 60 + minutes;
                      const isWeekday = day >= 1 && day <= 5;
                      const isOpen =
                        isWeekday &&
                        nowMinutes >= openMinutes &&
                        nowMinutes < closeMinutes;

                      return (
                        <span
                          className={`w-2 h-2 rounded-full animate-pulse ${
                            isOpen ? "bg-emerald-500" : "bg-red-500"
                          }`}
                        ></span>
                      );
                    })()}
                    {(() => {
                      // NYSE hours: 9:30am - 4:00pm ET, Monday to Friday
                      const now = new Date();
                      // Convert to US Eastern Time
                      const nowEST = new Date(
                        now.toLocaleString("en-US", {
                          timeZone: "America/New_York",
                        })
                      );
                      const day = nowEST.getDay(); // 0=Sunday, 6=Saturday
                      const hours = nowEST.getHours();
                      const minutes = nowEST.getMinutes();
                      const openMinutes = 9 * 60 + 30; // 9:30am
                      const closeMinutes = 16 * 60; // 4:00pm
                      const nowMinutes = hours * 60 + minutes;
                      const isWeekday = day >= 1 && day <= 5;
                      const isOpen =
                        isWeekday &&
                        nowMinutes >= openMinutes &&
                        nowMinutes < closeMinutes;
                      return isOpen ? "Market Open" : "Market Closed";
                    })()}
                  </div>
                </div>

                <div className="h-[300px] w-full relative">
                  <svg
                    width="100%"
                    height="100%"
                    viewBox="0 0 800 300"
                    preserveAspectRatio="none"
                    className="overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id="chartGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={isPositive ? "#10b981" : "#ef4444"}
                          stopOpacity="0.1"
                        />
                        <stop
                          offset="100%"
                          stopColor={isPositive ? "#10b981" : "#ef4444"}
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    <path
                      d={`${chartPath} L800,300 L0,300 Z`}
                      fill="url(#chartGradient)"
                    />
                    <path
                      d={chartPath}
                      fill="none"
                      stroke={isPositive ? "#10b981" : "#ef4444"}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />

                    {/* Mock Grid Lines */}
                    <line
                      x1="0"
                      y1="75"
                      x2="800"
                      y2="75"
                      stroke="#334155"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      opacity="0.2"
                    />
                    <line
                      x1="0"
                      y1="150"
                      x2="800"
                      y2="150"
                      stroke="#334155"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      opacity="0.2"
                    />
                    <line
                      x1="0"
                      y1="225"
                      x2="800"
                      y2="225"
                      stroke="#334155"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      opacity="0.2"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">
              Key Statistics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-px bg-slate-800/50 rounded-xl overflow-hidden border border-slate-800/50">
              {[
                { label: "Prev Close", value: data.prevClose },
                { label: "Open", value: data.open },
                { label: "Market Cap", value: data.marketCap },
                { label: "P/E Ratio", value: data.peRatio },
                { label: "Div Yield", value: data.dividend },
                { label: "52W High", value: data.high52 },
                { label: "52W Low", value: data.low52 },
                { label: "Volume", value: data.volume },
                { label: "Avg Volume", value: data.avgVolume },
                { label: "Employees", value: data.employees },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-slate-900/60 p-4 hover:bg-slate-800/60 transition-colors"
                >
                  <div className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">
                    {stat.label}
                  </div>
                  <div className="text-sm font-semibold text-slate-200">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Developments */}
            <div className="col-span-1 lg:col-span-3">
              <h3 className="text-lg font-semibold text-white mb-4">
                Recent Developments
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/40 rounded-xl p-5 border border-slate-800/60 hover:bg-slate-800/40 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                      <Globe size={12} className="text-slate-400" />
                    </div>
                    <span className="text-xs text-slate-500">6 hours ago</span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-200 leading-snug mb-2 group-hover:text-primary transition-colors">
                    Regulatory Hurdle Threatens {data.name}'s New Product
                    Rollout
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    The agency has raised concerns regarding safety protocols,
                    potentially delaying the Q4 launch...
                  </p>
                </div>
                <div className="bg-slate-900/40 rounded-xl p-5 border border-slate-800/60 hover:bg-slate-800/40 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                      <NewspaperIcon size={12} className="text-slate-400" />
                    </div>
                    <span className="text-xs text-slate-500">1 day ago</span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-200 leading-snug mb-2 group-hover:text-primary transition-colors">
                    Quarterly Revenue Climbs Despite Profit Decline
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    While top-line growth beat expectations, rising operational
                    costs have squeezed margins significantly this quarter...
                  </p>
                </div>
              </div>

              <div className="mt-4">
                {newsLoading ? (
                  <NewsListSkeleton />
                ) : news.length > 0 ? (
                  news.slice(0, 3).map((item, index) => (
                    <Fragment key={item.url ?? index}>
                      <NewsItem
                        source={item.source}
                        time={formatTime(item.time_published)}
                        title={item.title}
                        url={item.url}
                      />
                    </Fragment>
                  ))
                ) : (
                  <div className="text-slate-500 text-xs">No recent news.</div>
                )}
              </div>
            </div>

            {/* Company Profile */}
            <div className="col-span-1 lg:col-span-3">
              <h3 className="text-lg font-semibold text-white mb-4">
                About {data.name}
              </h3>
              <div className="bg-slate-900/40 rounded-xl p-6 border border-slate-800/60">
                <div className="space-y-3 mb-6">
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {displayedSummary}
                  </p>
                  {shouldTruncateSummary && (
                    <button
                      type="button"
                      onClick={() => setSummaryExpanded((prev) => !prev)}
                      className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                    >
                      {isSummaryExpanded ? "Show less" : "Show more"}
                    </button>
                  )}
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <Building2 className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-500">Sector:</span>
                    <span className="font-medium">{data.sector}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <BarChart2 className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-500">Industry:</span>
                    <span className="font-medium">{data.industry}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <Users className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-500">CEO:</span>
                    <span className="font-medium">{data.ceo}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <Globe className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-500">Website:</span>
                    {websiteUrl ? (
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-400 hover:underline"
                      >
                        {websiteLabel}
                      </a>
                    ) : (
                      <span className="font-medium text-slate-400">N/A</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Assistant Prompt Bar */}
      <div className="p-6 border-t border-slate-800/50 bg-slate-900/30">
        <div className="relative group max-w-4xl mx-auto">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-purple-600 rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
          <div className="relative flex items-center bg-slate-900 rounded-xl border border-slate-800 px-4 py-3 shadow-xl">
            <Wand2 className="w-5 h-5 text-primary mr-3 animate-pulse" />
            <input
              type="text"
              placeholder={`Ask anything about ${data.name}...`}
              className="bg-transparent border-none text-sm text-white placeholder-slate-500 focus:outline-none flex-1"
            />
            <div className="flex items-center gap-2 text-slate-500">
              <button className="p-1.5 hover:bg-slate-800 rounded-lg hover:text-white transition-colors">
                <BrainCircuit size={16} />
              </button>
              <div className="w-px h-4 bg-slate-800 mx-1"></div>
              <button className="p-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors">
                <ArrowLeft size={16} className="rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function StockViewSkeleton({
  onBack,
  ticker,
}: {
  onBack: () => void;
  ticker?: string;
}) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-950/20">
      <div className="px-6 py-4 border-b border-slate-800/50 flex items-center justify-between sticky top-0 bg-black/40 backdrop-blur-xl z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-slate-900 animate-pulse" />
            <div>
              <SkeletonLine className="h-5 w-40 mb-2" />
              <div className="flex items-center gap-2">
                <SkeletonLine className="h-3 w-14" />
                <SkeletonLine className="h-3 w-10" />
                <SkeletonLine className="h-3 w-16" />
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <SkeletonLine className="h-9 w-32" />
            <SkeletonLine className="h-9 w-9" />
            <SkeletonLine className="h-9 w-9" />
          </div>
          <SkeletonLine className="h-3 w-28" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-8 max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col gap-6">
            <div className="flex items-end gap-6">
              <div>
                <SkeletonLine className="h-12 w-48 mb-3" />
                <SkeletonLine className="h-4 w-32" />
              </div>
              <div className="mb-2 pl-6 border-l border-slate-800">
                <SkeletonLine className="h-3 w-20 mb-2" />
                <SkeletonLine className="h-6 w-32" />
              </div>
            </div>
            <div className="bg-slate-900/30 border border-slate-800/60 rounded-2xl p-6 relative overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <SkeletonLine key={idx} className="h-8 w-10" />
                  ))}
                </div>
                <SkeletonLine className="h-3 w-24" />
              </div>
              <div className="h-[300px] w-full rounded-xl bg-slate-900/60 animate-pulse" />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white mb-4">
              Key Statistics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-px bg-slate-800/50 rounded-xl overflow-hidden border border-slate-800/50">
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900/60 p-4 hover:bg-slate-800/60 transition-colors"
                >
                  <SkeletonLine className="h-3 w-20 mb-2" />
                  <SkeletonLine className="h-5 w-24" />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="col-span-1 lg:col-span-3 space-y-4">
              <h3 className="text-lg font-semibold text-white">
                Recent Developments
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.from({ length: 2 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-900/40 rounded-xl p-5 border border-slate-800/60"
                  >
                    <SkeletonLine className="h-3 w-24 mb-3" />
                    <SkeletonLine className="h-4 w-3/4 mb-2" />
                    <SkeletonLine className="h-3 w-full" />
                  </div>
                ))}
              </div>
              <NewsListSkeleton />
            </div>

            <div className="col-span-1 lg:col-span-3">
              <h3 className="text-lg font-semibold text-white mb-4">
                About {ticker?.toUpperCase() || "this company"}
              </h3>
              <div className="bg-slate-900/40 rounded-xl p-6 border border-slate-800/60">
                <div className="space-y-3 mb-6">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <SkeletonLine key={idx} className="h-3 w-full" />
                  ))}
                </div>
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 text-sm text-slate-300"
                    >
                      <SkeletonLine className="w-5 h-5 rounded-full" />
                      <SkeletonLine className="h-3 w-24" />
                      <SkeletonLine className="h-3 flex-1" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 border-t border-slate-800/50 bg-slate-900/30">
        <div className="relative group max-w-4xl mx-auto">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-purple-600 rounded-xl opacity-20 transition duration-500 blur"></div>
          <div className="relative flex items-center bg-slate-900 rounded-xl border border-slate-800 px-4 py-3 shadow-xl">
            <SkeletonLine className="w-5 h-5 rounded-full mr-3" />
            <SkeletonLine className="h-4 flex-1 mr-4" />
            <div className="flex items-center gap-2">
              <SkeletonLine className="h-8 w-8 rounded-lg" />
              <SkeletonLine className="h-8 w-10 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NewsListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 border border-slate-800/60 rounded-xl bg-slate-900/40"
        >
          <SkeletonLine className="h-3 w-24 mb-2" />
          <SkeletonLine className="h-4 w-3/4 mb-2" />
          <SkeletonLine className="h-3 w-full" />
        </div>
      ))}
    </div>
  );
}

const NewspaperIcon = ({
  size,
  className,
}: {
  size: number;
  className?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
    <path d="M18 14h-8" />
    <path d="M15 18h-5" />
    <path d="M10 6h8v4h-8V6Z" />
  </svg>
);
