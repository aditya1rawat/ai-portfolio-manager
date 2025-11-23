import { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
import { Search, ChevronDown, BrainCircuit } from 'lucide-react';
import { Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom';
import { MarketMindWidget } from '@/features/research/MarketMindWidget';
import { WatchlistSidebar } from '@/features/watchlist/WatchlistSidebar';
import { StockView } from '@/features/stock/StockView';
import { DashboardView } from '@/features/dashboard/DashboardView';
import { topTickers } from '@/data/topTickers';

const StockRouteView = () => {
  const { ticker } = useParams<{ ticker: string }>();
  const navigate = useNavigate();

  if (!ticker) {
    return <Navigate to="/" replace />;
  }

  return <StockView ticker={ticker} onBack={() => navigate('/')} />;
};

const App = () => {
  const [isResearchExpanded, setIsResearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const navigate = useNavigate();
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const filteredTickers = useMemo(() => {
    if (!searchQuery.trim()) {
      return topTickers;
    }

    const query = searchQuery.trim().toLowerCase();
    return topTickers.filter(
      (ticker) =>
        ticker.symbol.toLowerCase().includes(query) ||
        ticker.name.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const visibleSuggestions = filteredTickers.slice(0, 8);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleTickerSelect = (symbol: string) => {
    setSearchQuery('');
    setIsSearchFocused(false);
    navigate(`/stocks/${symbol}`);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const firstMatch = filteredTickers[0];
    if (firstMatch) {
      handleTickerSelect(firstMatch.symbol);
    }
  };

  return (
    <div className="min-h-screen bg-black text-slate-300 font-sans selection:bg-primary selection:text-white flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center justify-between px-6 h-16 max-w-[1920px] mx-auto w-full">
            <div className="flex items-center gap-12">
                <div 
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-white group cursor-pointer"
                >
                     <div className="p-1.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all">
                        <BrainCircuit size={20} className="text-white" />
                     </div>
                     <div className="flex flex-col">
                        <span className="font-bold text-lg leading-none tracking-tight">MarketMind</span>
                        <span className="text-[10px] text-slate-400 font-medium tracking-widest uppercase">AI Hedge Fund</span>
                     </div>
                </div>
            </div>

            <div className="flex items-center gap-6">
                <div ref={searchContainerRef} className="relative hidden md:flex w-96">
                    <form
                        onSubmit={handleSearchSubmit}
                        className="bg-slate-900/50 rounded-xl items-center border border-slate-800 w-full px-4 py-2 focus-within:border-slate-700 focus-within:bg-slate-900 transition-all flex gap-3"
                    >
                        <Search className="w-4 h-4 text-slate-500" aria-hidden="true" />
                        <input
                            type="text"
                            placeholder="Search markets, news, or symbols..."
                            className="bg-transparent border-none text-sm w-full text-white placeholder-slate-600 focus:outline-none"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            onFocus={() => setIsSearchFocused(true)}
                            autoComplete="off"
                            aria-label="Search for a ticker"
                        />
                    </form>
                    {isSearchFocused && (
                        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl shadow-black/40 max-h-80 overflow-y-auto z-50">
                            <div className="px-4 py-2 text-[11px] uppercase tracking-[0.3em] text-slate-500">
                                Top tickers
                            </div>
                            {visibleSuggestions.length > 0 ? (
                                visibleSuggestions.map((ticker) => (
                                    <button
                                        key={ticker.symbol}
                                        type="button"
                                        onMouseDown={(event) => event.preventDefault()}
                                        onClick={() => handleTickerSelect(ticker.symbol)}
                                        className="w-full px-4 py-2 flex items-center justify-between text-left hover:bg-slate-900"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-white">{ticker.symbol}</p>
                                            <p className="text-xs text-slate-400">{ticker.name}</p>
                                        </div>
                                        <span className="text-[11px] text-slate-500">View</span>
                                    </button>
                                ))
                            ) : (
                                <div className="px-4 py-3 text-sm text-slate-500">
                                    No matches. Try another symbol.
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <div className="h-8 w-px bg-slate-800"></div>
                <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-900/50 p-1.5 rounded-lg transition-colors">
                    <div className="w-8 h-8 rounded-full bg-[#C5050C] flex items-center justify-center text-white font-bold text-xs shadow-inner">
                       BB
                    </div>
                </div>
            </div>
        </div>
      </header>

      <div className="flex-1 flex max-w-[1920px] mx-auto w-full px-4 pt-6 gap-6 overflow-hidden">
        
        {/* Left Sidebar: Lists */}
        <div className="hidden xl:block pb-6">
            <WatchlistSidebar onSelectAsset={(ticker) => navigate(`/stocks/${ticker}`)} />
        </div>

        {/* Dynamic Main Area */}
        <div className="flex-1 flex gap-0 rounded-2xl border border-slate-800/50 bg-slate-900/20 overflow-hidden shadow-2xl shadow-black">
            
            {/* Middle Column: Market Data OR Stock View */}
            <div className={`transition-all duration-300 ease-in-out h-full overflow-hidden flex flex-col ${isResearchExpanded ? 'w-0 opacity-0' : 'flex-1 min-w-0'}`}>
                <Routes>
                    <Route path="/" element={<DashboardView />} />
                    <Route path="/stocks/:ticker" element={<StockRouteView />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </div>

            {/* Right Sidebar: Research (MarketMind) - Expandable */}
            <div className={`transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] flex flex-col ${isResearchExpanded ? 'flex-1 w-full' : 'hidden lg:flex w-[380px] shrink-0'}`}>
                <MarketMindWidget isExpanded={isResearchExpanded} onToggleExpand={() => setIsResearchExpanded(!isResearchExpanded)} />
            </div>

        </div>
      </div>
    </div>
  );
};

export default App;