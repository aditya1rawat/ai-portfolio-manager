type TrendDirection = 'up' | 'down';

interface MarketCardProps {
  name: string;
  value: string;
  change: string;
  percent: string;
  trend: TrendDirection;
}

export const MarketCard = ({ name, value, change, percent, trend }: MarketCardProps) => (
  <div className="relative group bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/60 rounded-xl p-4 min-w-[180px] flex-1 hover:border-slate-700/80 transition-all duration-300 shadow-lg shadow-black/20">
    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
      <div
        className={`w-1.5 h-1.5 rounded-full ${
          trend === 'up' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]'
        }`}
      ></div>
    </div>

    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{name}</div>
    <div className="text-xl font-bold text-white mb-2 tracking-tight">{value}</div>
    <div className={`flex items-center gap-1.5 text-xs font-medium ${trend === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>
      <span className="bg-slate-900/50 px-1.5 py-0.5 rounded border border-white/5">{percent}</span>
      <span className="opacity-75">{change}</span>
    </div>

    <div className="mt-4 h-10 w-full opacity-40 group-hover:opacity-60 transition-opacity">
      <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none" fill="none">
        <path
          d={trend === 'up' ? 'M0 35 Q 20 30, 40 20 T 100 5' : 'M0 5 Q 20 15, 40 25 T 100 35'}
          stroke={trend === 'up' ? '#10b981' : '#ef4444'}
          strokeWidth="2"
          fill={`url(#grad-${name.replace(/\s/g, '')})`}
        />
        <defs>
          <linearGradient id={`grad-${name.replace(/\s/g, '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={trend === 'up' ? '#10b981' : '#ef4444'} stopOpacity="0.2" />
            <stop offset="100%" stopColor={trend === 'up' ? '#10b981' : '#ef4444'} stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  </div>
);

