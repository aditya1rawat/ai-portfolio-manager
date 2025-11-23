interface GaugeProps {
  score: number;
  label: string;
  size?: 'small' | 'normal';
}

export const Gauge = ({ score, label, size = 'normal' }: GaugeProps) => {
  const strokeWidth = 10;
  let strokeColor = '#facc15';
  let shadowColor = 'rgba(250,204,21,0.2)';

  if (score > 60) {
    strokeColor = '#34d399';
    shadowColor = 'rgba(52,211,153,0.4)';
  } else if (score < 40) {
    strokeColor = '#f87171';
    shadowColor = 'rgba(248,113,113,0.4)';
  }

  const widthClass = size === 'small' ? 'w-24' : 'w-48';
  const fontSize = size === 'small' ? 'text-xl' : 'text-5xl';
  const labelMargin = size === 'small' ? '-mb-1' : '-mb-2';

  return (
    <div className={`relative flex flex-col items-center justify-center ${widthClass}`}>
      <svg viewBox="0 0 100 60" className="w-full overflow-visible">
        <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#1e293b" strokeWidth={strokeWidth} strokeLinecap="round" />

        <path
          d="M 10 50 A 40 40 0 0 1 90 50"
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${score} 100`}
          className="transition-[stroke-dasharray] duration-1000 ease-out"
          style={{ filter: `drop-shadow(0 0 4px ${shadowColor})` }}
        />
      </svg>

      <div className={`absolute bottom-0 left-0 right-0 flex flex-col items-center translate-y-1 ${labelMargin}`}>
        <span className={`${fontSize} font-bold font-mono text-white drop-shadow-md tracking-tighter leading-none`}>{score}</span>
        {label && <span className="text-slate-500 text-[10px] uppercase tracking-widest mt-1">{label}</span>}
      </div>
    </div>
  );
};

