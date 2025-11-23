interface SentimentBarProps {
  score: number;
  expanded?: boolean;
}

export const SentimentBar = ({ score, expanded = false }: SentimentBarProps) => {
  let colorClass = 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.4)]';
  let textClass = 'text-yellow-400';

  if (score > 60) {
    colorClass = 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]';
    textClass = 'text-emerald-400';
  }
  if (score < 40) {
    colorClass = 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]';
    textClass = 'text-red-400';
  }

  return (
    <div className="flex items-center gap-3 w-full group">
      <div className={`h-1 flex-1 bg-slate-800 rounded-full overflow-hidden ${expanded ? 'h-1.5' : ''}`}>
        <div className={`h-full rounded-full transition-all duration-1000 ${colorClass}`} style={{ width: `${score}%` }}></div>
      </div>
      <span className={`text-[10px] font-mono font-bold w-6 text-right ${textClass}`}>{score}</span>
    </div>
  );
};

