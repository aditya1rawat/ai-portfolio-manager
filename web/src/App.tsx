import { useState } from 'react';
import { Search, Settings, ChevronDown, BrainCircuit, Bell } from 'lucide-react';
import { MarketMindWidget } from '@/features/research/MarketMindWidget';
import { WatchlistSidebar } from '@/features/watchlist/WatchlistSidebar';
import { StockView } from '@/features/stock/StockView';
import { DashboardView } from '@/features/dashboard/DashboardView';

const App = () => {
  const [isResearchExpanded, setIsResearchExpanded] = useState(false);
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-black text-slate-300 font-sans selection:bg-primary selection:text-white flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center justify-between px-6 h-16 max-w-[1920px] mx-auto w-full">
            <div className="flex items-center gap-12">
                <div 
                    onClick={() => setSelectedTicker(null)}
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
                
                <div className="hidden md:flex bg-slate-900/50 rounded-xl items-center border border-slate-800 w-96 px-4 py-2 focus-within:border-slate-700 focus-within:bg-slate-900 transition-all">
                    <Search className="w-4 h-4 text-slate-500 mr-3" />
                    <input type="text" placeholder="Search markets, news, or symbols..." className="bg-transparent border-none text-sm w-full text-white placeholder-slate-600 focus:outline-none" />
                </div>
            </div>

            <div className="flex items-center gap-6">
                 <div className="flex items-center gap-4">
                     <button className="text-slate-400 hover:text-white transition-colors"><Bell size={20} /></button>
                     <button className="text-slate-400 hover:text-white transition-colors"><Settings size={20} /></button>
                 </div>
                 <div className="h-8 w-px bg-slate-800"></div>
                 <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-900/50 p-1.5 rounded-lg transition-colors">
                     <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold text-xs shadow-inner">
                        JD
                     </div>
                     <ChevronDown size={14} className="text-slate-500" />
                 </div>
            </div>
        </div>
      </header>

      <div className="flex-1 flex max-w-[1920px] mx-auto w-full px-4 pt-6 gap-6 overflow-hidden">
        
        {/* Left Sidebar: Lists */}
        <div className="hidden xl:block pb-6">
            <WatchlistSidebar onSelectAsset={setSelectedTicker} />
        </div>

        {/* Dynamic Main Area */}
        <div className="flex-1 flex gap-0 rounded-2xl border border-slate-800/50 bg-slate-900/20 overflow-hidden shadow-2xl shadow-black">
            
            {/* Middle Column: Market Data OR Stock View */}
            <div className={`transition-all duration-300 ease-in-out h-full overflow-hidden flex flex-col ${isResearchExpanded ? 'w-0 opacity-0' : 'flex-1 min-w-0'}`}>
                {selectedTicker ? (
                    <StockView ticker={selectedTicker} onBack={() => setSelectedTicker(null)} />
                ) : (
                    <DashboardView />
                )}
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