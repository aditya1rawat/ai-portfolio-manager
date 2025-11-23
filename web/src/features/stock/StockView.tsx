import { useState, useEffect } from 'react';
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
    MoreHorizontal
} from 'lucide-react';
import { NewsItem, getAssetDetails, type AssetDetails } from '@/features/market';

export const StockView = ({ ticker, onBack }: { ticker: string, onBack: () => void }) => {
    const [data, setData] = useState<AssetDetails | null>(null);
    const [timeRange, setTimeRange] = useState('1D');

    useEffect(() => {
        setData(getAssetDetails(ticker));
    }, [ticker]);

    if (!data) return <div className="p-8 text-slate-500">Loading...</div>;

    const isPositive = data.trend === 'up';
    const accentColor = isPositive ? 'text-emerald-400' : 'text-red-400';
    const accentBg = isPositive ? 'bg-emerald-500/10' : 'bg-red-500/10';
    const accentBorder = isPositive ? 'border-emerald-500/20' : 'border-red-500/20';

    // Generate mock chart data path based on ticker
    const generateChartPath = (width: number, height: number, steps: number) => {
        // Pseudo-random consistent path
        const seed = ticker.length; 
        const points = [];
        let y = height / 2;
        const dx = width / steps;
        
        points.push(`M0,${y}`);
        
        for (let i = 1; i <= steps; i++) {
            const r = Math.sin(i * seed) * (Math.cos(i) * 20); 
            y = Math.min(Math.max(10, y + r), height - 10);
            points.push(`L${i * dx},${y}`);
        }
        
        return points.join(' ');
    };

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
                                <h1 className="text-xl font-bold text-white tracking-tight leading-none">{data.name}</h1>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs font-mono text-slate-400">{data.symbol}</span>
                                    <span className="text-xs text-slate-600">•</span>
                                    <span className="text-xs text-slate-500">{data.exchange}</span>
                                    <span className="text-xs text-slate-600">•</span>
                                    <span className="text-xs text-slate-500 flex items-center gap-1">
                                        <img src={`https://flagcdn.com/w20/us.png`} className="w-4 h-3 rounded-[2px]" alt="US" />
                                        USD
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-2">
                     <button className="px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-medium text-slate-300 transition-colors">
                        Add to Watchlist
                     </button>
                     <button className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
                        <Share2 size={18} />
                     </button>
                     <button className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
                        <MoreHorizontal size={18} />
                     </button>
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
                                    <div className="text-6xl font-bold text-white tracking-tighter">${data.price}</div>
                                    <div className={`flex items-center gap-3 mt-2 text-lg font-medium ${accentColor}`}>
                                        <span className="flex items-center">
                                            {isPositive ? <ArrowUpRight size={24} className="mr-1"/> : <ArrowDownRight size={24} className="mr-1"/>}
                                            {data.change} ({data.changePercent})
                                        </span>
                                        <span className="text-sm text-slate-500 font-normal">Today</span>
                                    </div>
                                </div>
                                <div className="mb-2 pl-6 border-l border-slate-800">
                                    <div className="text-sm text-slate-500 mb-1">After Hours</div>
                                    <div className="text-xl font-mono text-slate-300">${data.afterHours} <span className="text-xs text-emerald-500 ml-1">+0.12%</span></div>
                                </div>
                            </div>

                            {/* Chart Container */}
                            <div className="bg-slate-900/30 border border-slate-800/60 rounded-2xl p-6 relative overflow-hidden group">
                                <div className="flex items-center justify-between mb-4">
                                     <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800/50">
                                        {['1D', '5D', '1M', '6M', 'YTD', '1Y', '5Y', 'MAX'].map(t => (
                                            <button 
                                                key={t}
                                                onClick={() => setTimeRange(t)}
                                                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${timeRange === t ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                                            >
                                                {t}
                                            </button>
                                        ))}
                                     </div>
                                     <div className="text-xs text-slate-500 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                        Market Open
                                     </div>
                                </div>
                                
                                <div className="h-[300px] w-full relative">
                                    <svg width="100%" height="100%" viewBox="0 0 800 300" preserveAspectRatio="none" className="overflow-visible">
                                        <defs>
                                            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity="0.1" />
                                                <stop offset="100%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity="0" />
                                            </linearGradient>
                                        </defs>
                                        <path 
                                            d={`${generateChartPath(800, 300, 100)} L800,300 L0,300 Z`} 
                                            fill="url(#chartGradient)"
                                        />
                                        <path 
                                            d={generateChartPath(800, 300, 100)} 
                                            fill="none" 
                                            stroke={isPositive ? '#10b981' : '#ef4444'} 
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            vectorEffect="non-scaling-stroke"
                                        />
                                        
                                        {/* Mock Grid Lines */}
                                        <line x1="0" y1="75" x2="800" y2="75" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" opacity="0.2" />
                                        <line x1="0" y1="150" x2="800" y2="150" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" opacity="0.2" />
                                        <line x1="0" y1="225" x2="800" y2="225" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" opacity="0.2" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div>
                        <h3 className="text-lg font-semibold text-white mb-4">Key Statistics</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-px bg-slate-800/50 rounded-xl overflow-hidden border border-slate-800/50">
                            {[
                                { label: 'Prev Close', value: data.prevClose },
                                { label: 'Open', value: data.open },
                                { label: 'Market Cap', value: data.marketCap },
                                { label: 'P/E Ratio', value: data.peRatio },
                                { label: 'Div Yield', value: data.dividend },
                                { label: '52W High', value: data.high52 },
                                { label: '52W Low', value: data.low52 },
                                { label: 'Volume', value: data.volume },
                                { label: 'Avg Volume', value: data.avgVolume },
                                { label: 'Employees', value: data.employees },
                            ].map((stat) => (
                                <div key={stat.label} className="bg-slate-900/60 p-4 hover:bg-slate-800/60 transition-colors">
                                    <div className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">{stat.label}</div>
                                    <div className="text-sm font-semibold text-slate-200">{stat.value}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                         {/* Company Profile */}
                        <div className="col-span-1">
                            <h3 className="text-lg font-semibold text-white mb-4">About {data.name}</h3>
                            <div className="bg-slate-900/40 rounded-xl p-6 border border-slate-800/60">
                                <p className="text-sm text-slate-400 leading-relaxed mb-6">
                                    {data.description}
                                </p>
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
                                        <a href={`https://${data.website}`} className="text-blue-400 hover:underline">{data.website}</a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Developments */}
                        <div className="col-span-1 lg:col-span-2">
                            <h3 className="text-lg font-semibold text-white mb-4">Recent Developments</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-slate-900/40 rounded-xl p-5 border border-slate-800/60 hover:bg-slate-800/40 transition-colors cursor-pointer group">
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                                            <Globe size={12} className="text-slate-400" />
                                        </div>
                                        <span className="text-xs text-slate-500">6 hours ago</span>
                                    </div>
                                    <h4 className="text-sm font-semibold text-slate-200 leading-snug mb-2 group-hover:text-primary transition-colors">
                                        Regulatory Hurdle Threatens {data.name}'s New Product Rollout
                                    </h4>
                                    <p className="text-xs text-slate-500 line-clamp-2">
                                        The agency has raised concerns regarding safety protocols, potentially delaying the Q4 launch...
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
                                        While top-line growth beat expectations, rising operational costs have squeezed margins significantly this quarter...
                                    </p>
                                </div>
                            </div>
                            
                            <div className="mt-4">
                                <NewsItem source="Bloomberg" time="2h ago" title={`Analyst upgrades ${data.symbol} to Overweight citing strong demand`} />
                                <NewsItem source="Reuters" time="5h ago" title={`${data.name} announces strategic partnership with major competitor`} />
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
                            <button className="p-1.5 hover:bg-slate-800 rounded-lg hover:text-white transition-colors"><BrainCircuit size={16}/></button>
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

const NewspaperIcon = ({ size, className }: { size: number, className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
        <path d="M18 14h-8" />
        <path d="M15 18h-5" />
        <path d="M10 6h8v4h-8V6Z" />
    </svg>
);
