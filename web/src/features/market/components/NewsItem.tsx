import type { ReactNode } from "react";

interface NewsItemProps {
  source: string;
  time: string;
  title: string;
  url?: string;
  badge?: ReactNode;
}

export const NewsItem = ({
  source,
  time,
  title,
  url,
  badge,
}: NewsItemProps) => {
  const Content = () => (
    <>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[10px] font-bold text-primary bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">
          {source}
        </span>
        <span className="text-[10px] font-medium text-slate-500">{time}</span>
      </div>
      <h4 className="text-sm font-medium text-slate-300 leading-snug group-hover:text-white transition-colors">
        {title}
      </h4>
      {badge && <div className="mt-2">{badge}</div>}
    </>
  );

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="block py-4 border-b border-slate-800/50 hover:bg-slate-900/40 px-3 rounded-lg -mx-2 cursor-pointer transition-all group"
      >
        <Content />
      </a>
    );
  }

  return (
    <div className="py-4 border-b border-slate-800/50 hover:bg-slate-900/40 px-3 rounded-lg -mx-2 cursor-pointer transition-all group">
      <Content />
    </div>
  );
};
