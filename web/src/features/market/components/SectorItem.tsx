import { X } from 'lucide-react';

type TrendDirection = 'up' | 'down';

interface SectorItemProps {
  name: string;
  change: string;
  trend: TrendDirection;
  sparkline: string;
  onRemove?: () => void;
  onClick?: () => void;
}

export const SectorItem = ({ name, change, trend, sparkline, onRemove, onClick }: SectorItemProps) => (
  <div onClick={onClick} className="flex items-center justify-between py-3 border-b border-slate-800/50 hover:bg-slate-800/30 px-3 cursor-pointer group rounded-lg transition-colors relative mx-1">
    <div className="flex flex-col">
      <span className="text-sm font-medium text-slate-300 group-hover:text-white truncate max-w-[120px] transition-colors" title={name}>
        {name}
      </span>
      <span className="text-[10px] uppercase text-slate-600 font-semibold tracking-wider">Asset</span>
    </div>
    <div className="flex items-center gap-4">
      <svg width="60" height="24" className="opacity-50 group-hover:opacity-100 transition-opacity" strokeWidth="1.5" fill="none">
        <path d={sparkline} stroke={trend === 'up' ? '#10b981' : '#ef4444'} />
      </svg>
      <div className={`text-xs font-bold font-mono w-16 text-right ${trend === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>{change}</div>
    </div>

    {onRemove && (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-slate-900 border border-slate-700 text-slate-400 hover:text-red-400 hover:border-red-400/50 rounded-full shadow-xl opacity-0 group-hover:opacity-100 transition-all z-10 scale-90 hover:scale-100"
        title="Remove from list"
      >
        <X size={12} />
      </button>
    )}
  </div>
);

