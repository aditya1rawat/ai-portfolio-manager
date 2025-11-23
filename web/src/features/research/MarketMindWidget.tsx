import { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import {
  BrainCircuit,
  Share2,
  History,
  Minimize2,
  Maximize2,
  Activity,
  Search,
  ShieldAlert,
  LayoutGrid,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Info,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { ANALYSTS, ANALYST_SCHEMA, MANAGER_SCHEMA } from '@/config/constants';
import { Gauge, SentimentBar } from '@/components/ui';

type Holding = {
  ticker: string;
  name: string;
  shares: number;
  costBasis: number;
  currentPrice: number;
  context: string;
};

const CURRENT_HOLDINGS: Holding[] = [
  {
    ticker: 'NVDA',
    name: 'NVIDIA Corp.',
    shares: 80,
    costBasis: 108.45,
    currentPrice: 124.88,
    context: 'Core AI compute anchor; monitoring supply chain tightness and China mix.'
  },
  {
    ticker: 'MSFT',
    name: 'Microsoft',
    shares: 55,
    costBasis: 418.40,
    currentPrice: 498.12,
    context: 'Copilot adoption + cloud backlog; watch FX drag and Azure margin cadence.'
  },
  {
    ticker: 'JPM',
    name: 'JPMorgan Chase',
    shares: 110,
    costBasis: 190.50,
    currentPrice: 184.32,
    context: 'Balance sheet hedge vs. credit; NIM compression creating drawdown risk.'
  },
  {
    ticker: 'TSLA',
    name: 'Tesla',
    shares: 45,
    costBasis: 272.10,
    currentPrice: 261.04,
    context: 'Tactical trade around deliveries / IR updates; margin reset still in play.'
  }
];

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
});

const formatPrice = (value: number) => priceFormatter.format(value);
const formatShares = (value: number) => value.toLocaleString('en-US');
const formatSignedCurrency = (value: number) => {
  const formatted = currencyFormatter.format(Math.abs(value));
  return value >= 0 ? `+${formatted}` : `-${formatted}`;
};
const formatSignedPercent = (value: number) => {
  const formatted = Math.abs(value).toFixed(1);
  return value >= 0 ? `+${formatted}%` : `-${formatted}%`;
};
const getPnlValue = (holding: Holding) => (holding.currentPrice - holding.costBasis) * holding.shares;
const getPnlPercent = (holding: Holding) => ((holding.currentPrice - holding.costBasis) / holding.costBasis) * 100;

export const MarketMindWidget = ({ isExpanded, onToggleExpand }: { isExpanded: boolean, onToggleExpand: () => void }) => {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStep, setCurrentStep] = useState<string>('');
  
  // Results
  const [analystResults, setAnalystResults] = useState<Record<string, any>>({});
  const [managerResult, setManagerResult] = useState<any>(null);
  const [expandedAnalyst, setExpandedAnalyst] = useState<string | null>(null);

  // Initialize AI
  const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Helper to safely parse JSON from potentially messy LLM output
  const safeParseJSON = (text: string) => {
    try {
        // First try: direct parse
        return JSON.parse(text);
    } catch (e) {
        // Second try: extract from code blocks or find braces
        // Remove markdown code blocks if present
        let clean = text.replace(/```json\s*/g, '').replace(/```\s*/g, '');
        
        // Find the first '{' and last '}'
        const firstOpen = clean.indexOf('{');
        const lastClose = clean.lastIndexOf('}');
        
        if (firstOpen !== -1 && lastClose !== -1) {
            clean = clean.substring(firstOpen, lastClose + 1);
            return JSON.parse(clean);
        }
        throw new Error("Could not extract JSON from response");
    }
  };

  const handleAnalyze = async (customPrompt?: string) => {
    const prompt = (customPrompt ?? input).trim();
    if (!prompt) return;
    setIsAnalyzing(true);
    setAnalystResults({});
    setManagerResult(null);
    setExpandedAnalyst(null);

    const ai = getAI();

    // 1. Analysts
    setCurrentStep('Researching...');
    
    const resultsMap: Record<string, any> = {};
    
    await Promise.all(ANALYSTS.map(async (analyst) => {
        try {
            const schemaJson = JSON.stringify(ANALYST_SCHEMA, null, 2);
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Analyze "${prompt}". ${analyst.prompt}\n\nIMPORTANT: Return only valid JSON matching this schema. Do not use Markdown.\n${schemaJson}`,
                config: {
                    systemInstruction: `You are the ${analyst.name}. Be critical, concise, and professional. Return raw JSON only.`,
                    tools: [{ googleSearch: {} }],
                }
            });
            
            const text = response.text || "{}";
            const data = safeParseJSON(text);

            const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
            if (chunks && chunks.length > 0) {
              const webChunk = chunks.find((c: any) => c.web?.uri);
              if (webChunk) {
                data.groundingUrl = webChunk.web.uri;
              }
            }

            resultsMap[analyst.id] = data;
            setAnalystResults(prev => ({...prev, [analyst.id]: data}));
        } catch (e) {
            console.error(`Analyst ${analyst.id} failed`, e);
            const errorData = {
                verdict: "Error",
                sentimentScore: 50,
                evidence: "Failed to fetch data",
                reasoning: "Agent encountered an API error or timeout."
            };
            resultsMap[analyst.id] = errorData;
            setAnalystResults(prev => ({...prev, [analyst.id]: errorData}));
        }
    }));

    // 2. Manager
    setCurrentStep('Synthesizing...');
    
    try {
        const briefing = JSON.stringify(resultsMap, null, 2);
        const managerPrompt = `
            You are the Portfolio Manager of a top-tier hedge fund.
            Review the following reports from your 6 specialized analysts regarding: "${prompt}".
            
            Analyst Reports:
            ${briefing}
            
            Synthesize these conflicting viewpoints into a final investment decision.
            Use your 'Thinking' capability to weigh the evidence. 
            If Macro and Fundamentals disagree, which is more important right now?
            
            Return a JSON response.
        `;

        const managerResponse = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: managerPrompt,
            config: {
                // Reduced thinking budget for stability
                thinkingConfig: { thinkingBudget: 2048 },
                // Max Output tokens must be > thinking budget
                maxOutputTokens: 4096,
                responseMimeType: "application/json",
                responseSchema: MANAGER_SCHEMA
            }
        });

        if (managerResponse.text) {
             setManagerResult(safeParseJSON(managerResponse.text));
        } else {
             throw new Error("Empty response from manager");
        }

    } catch (e) {
        console.error("Manager failed", e);
        // Fallback UI to prevent app crash on API error
        setManagerResult({
            decision: "HOLD",
            riskLevel: "HIGH",
            summary: "Manager unavailable due to high volatility (API Error).",
            why: "System failed to synthesize analyst reports.",
            actionPlan: "Review analyst reports manually above."
        });
    }

    setIsAnalyzing(false);
  };

  const toggleAnalyst = (id: string) => {
    setExpandedAnalyst(expandedAnalyst === id ? null : id);
  };

  const buildPositionPrompt = (holding: Holding) => {
    const pnlValue = getPnlValue(holding);
    const pnlPercent = getPnlPercent(holding);
    return `We currently hold ${formatShares(holding.shares)} shares of ${holding.ticker} (${holding.name}). Cost basis ${formatPrice(holding.costBasis)}, trading ${formatPrice(holding.currentPrice)}, net P&L ${formatSignedCurrency(pnlValue)} (${formatSignedPercent(pnlPercent)}). Context: ${holding.context}. Provide an updated risk view, catalysts, and actionable plan.`;
  };

  const handleAnalyzePosition = async (holding: Holding) => {
    const prompt = buildPositionPrompt(holding);
    setInput(prompt);
    await handleAnalyze(prompt);
  };

  return (
    <div className={`h-full flex flex-col bg-slate-950/30 border-l border-slate-800/50 backdrop-blur-sm transition-all duration-300 ${isExpanded ? 'shadow-2xl shadow-black/50' : ''}`}>
      
      {/* Current Holdings */}
      <div className="px-5 pt-5 pb-4 border-b border-slate-800/50">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-slate-500">
                Positions
              </p>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-3">
          {CURRENT_HOLDINGS.map((holding) => {
            const pnlValue = getPnlValue(holding);
            const pnlPercent = getPnlPercent(holding);
            const pnlPositive = pnlValue >= 0;
            const TrendIcon = pnlPositive ? ArrowUpRight : ArrowDownRight;
            const marketValue = holding.currentPrice * holding.shares;
            return (
              <div
                key={holding.ticker}
                className="rounded-xl border border-slate-800/70 bg-slate-950/60 p-4 shadow-inner shadow-black/20 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-sm font-semibold text-white tracking-wide">{holding.ticker}</p>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{holding.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAnalyzePosition(holding)}
                    className="p-2 rounded-full border border-slate-700/80 text-slate-400 hover:text-primary hover:border-primary/60 bg-slate-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label={`Analyze ${holding.ticker}`}
                    title="Analyze position"
                    disabled={isAnalyzing}
                  >
                    <Sparkles size={14} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-400">
                  <div>
                    <p className="uppercase tracking-[0.25em] text-[9px] text-slate-500">Mkt val</p>
                    <p className="font-mono text-sm text-white">{formatPrice(marketValue)}</p>
                    <p className="text-[10px]">{formatShares(holding.shares)} sh</p>
                  </div>
                  <div>
                    <p className="uppercase tracking-[0.25em] text-[9px] text-slate-500">Avg cost</p>
                    <p className="font-mono text-sm text-white">{formatPrice(holding.costBasis)}</p>
                    <p className="text-[10px] text-slate-500">per share</p>
                  </div>
                  <div>
                    <p className="uppercase tracking-[0.25em] text-[9px] text-slate-500">1D P&amp;L</p>
                    <p className={`flex items-center gap-1 text-sm font-semibold ${pnlPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                      <TrendIcon size={12} />
                      {formatSignedCurrency(pnlValue)}
                    </p>
                    <p className={`text-[10px] ${pnlPositive ? 'text-emerald-300' : 'text-red-300'}`}>
                      {formatSignedPercent(pnlPercent)}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase tracking-[0.25em] text-[9px] text-slate-500">Mark</p>
                    <p className="font-mono text-[12px] text-white">{formatPrice(holding.currentPrice)}</p>
                    <p className="text-[10px] text-slate-500">last trade</p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 mt-3 leading-relaxed">{holding.context}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/50">
        <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary/10 rounded-md">
                <BrainCircuit className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-sm font-semibold text-white tracking-wide">Investment Committee</h2>
        </div>
        
        <div className="flex items-center gap-2">
             {!isExpanded && (
                <div className="flex gap-1 text-slate-500">
                    <button className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"><Share2 size={14} /></button>
                    <button className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"><History size={14} /></button>
                </div>
            )}
            <button 
                onClick={onToggleExpand}
                className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                title={isExpanded ? "Collapse" : "Expand"}
            >
                {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
        </div>
      </div>

      {/* Input Area */}
      <div className={`px-5 py-6 ${isExpanded ? 'max-w-3xl mx-auto w-full' : ''}`}>
        <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-500 group-focus-within:text-primary transition-colors" />
            </div>
            <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about any asset, event, or market trend..."
                className="block w-full pl-10 pr-4 py-3 bg-slate-900/80 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 transition-all shadow-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
            />
        </div>
        
        {isAnalyzing && (
            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-primary animate-pulse">
                <BrainCircuit className="w-3 h-3" />
                <span className="font-mono">{currentStep}</span>
            </div>
        )}
      </div>

      {/* Results Area */}
      <div className="flex-1 overflow-y-auto px-5 pb-8 custom-scrollbar space-y-6">
        
        {/* Manager Decision Hero Card */}
        {managerResult && (
            <div className={`relative overflow-hidden rounded-2xl border border-slate-800/60 bg-gradient-to-br from-slate-900 to-slate-950 p-6 shadow-xl ${isExpanded ? 'flex flex-row gap-8 max-w-5xl mx-auto' : 'flex flex-col'}`}>
                 <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none"></div>
                 
                 {/* Left side (Gauge) */}
                 <div className={`${isExpanded ? 'w-64 shrink-0 flex flex-col items-center justify-center border-r border-slate-800/50 pr-8' : 'flex flex-col items-center mb-6'}`}>
                    <div className="flex items-center gap-2 mb-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide border ${
                                managerResult.riskLevel.includes('HIGH') || managerResult.riskLevel === 'CRITICAL' 
                                ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            }`}>
                            {managerResult.riskLevel} Risk
                        </span>
                    </div>
                    
                    <Gauge score={managerResult.decision === 'STRONG BUY' ? 95 : managerResult.decision === 'BUY' ? 75 : managerResult.decision === 'HOLD' ? 50 : 25} label="" size={isExpanded ? "normal" : "small"} />
                    
                    <div className="mt-4 text-center">
                        <div className="text-2xl font-bold text-white tracking-tight">{managerResult.decision}</div>
                        <div className="text-xs text-slate-500 mt-1">Consensus Rating</div>
                    </div>
                 </div>

                 {/* Right side (Content) */}
                 <div className="flex-1 min-w-0 flex flex-col justify-center">
                     <div className="relative bg-slate-800/30 rounded-xl p-4 border border-slate-700/30 mb-4">
                        <Sparkles className="absolute -top-2 -left-2 w-5 h-5 text-yellow-400 drop-shadow-sm" />
                        <p className={`${isExpanded ? 'text-lg' : 'text-sm'} text-slate-200 italic font-light leading-relaxed`}>
                            "{managerResult.summary}"
                        </p>
                     </div>

                     <div className="space-y-3">
                        <div className="flex items-start gap-3">
                            <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase mb-1">Action Plan</h4>
                                <p className="text-sm text-slate-300 leading-snug">{managerResult.actionPlan}</p>
                            </div>
                        </div>
                        {isExpanded && (
                            <div className="flex items-start gap-3 mt-4 pt-4 border-t border-slate-800/50">
                                <Activity className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-1">Key Conflict</h4>
                                    <p className="text-sm text-slate-400 leading-snug">{managerResult.why}</p>
                                </div>
                            </div>
                        )}
                     </div>
                 </div>
            </div>
        )}

        {/* Analyst List/Grid */}
        {Object.keys(analystResults).length > 0 && (
            <div className={isExpanded ? "max-w-6xl mx-auto w-full" : ""}>
                <div className="flex items-center justify-between mb-4 mt-2">
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Analyst Reports</h3>
                    {isExpanded && <div className="text-xs text-slate-500 flex items-center gap-1"><LayoutGrid size={12}/> Grid View</div>}
                </div>

                <div className={isExpanded ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" : "space-y-3"}>
                    {ANALYSTS.map(analyst => {
                        const data = analystResults[analyst.id];
                        if (!data) return null;
                        const Icon = analyst.icon;
                        const isExpandedItem = expandedAnalyst === analyst.id;
                        const score = data.sentimentScore;
                        const statusColor = score > 60 ? 'text-emerald-400' : score < 40 ? 'text-red-400' : 'text-yellow-400';

                        // EXPANDED CARD VIEW
                        if (isExpanded) {
                            return (
                                <div key={analyst.id} className="bg-slate-900/40 rounded-xl border border-slate-800/60 p-5 flex flex-col h-full hover:bg-slate-900/60 hover:border-slate-700/60 transition-all group">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg bg-slate-950 border border-slate-800 ${analyst.color}`}>
                                                <Icon size={18} />
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-200 text-sm">{analyst.name}</div>
                                                <div className="text-[10px] text-slate-500 uppercase tracking-wide">{analyst.role}</div>
                                            </div>
                                        </div>
                                        <div className={`px-2 py-1 rounded text-[10px] font-bold bg-slate-950 border border-slate-800 ${statusColor}`}>
                                            {data.verdict}
                                        </div>
                                    </div>

                                    <div className="mb-5">
                                        <SentimentBar score={score} expanded={true} />
                                    </div>

                                    <div className="flex-1 flex flex-col gap-4">
                                        <div className="bg-slate-950/50 rounded-lg p-3 border border-slate-800/30">
                                            <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1.5">Key Evidence</span>
                                            <p className="text-sm text-slate-300 leading-snug">
                                                {data.evidence}
                                                {data.groundingUrl && (
                                                     <a href={data.groundingUrl} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors">
                                                        <ExternalLink className="w-3 h-3" />
                                                     </a>
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Analysis</span>
                                            <p className="text-xs text-slate-400 italic leading-relaxed">
                                                "{data.reasoning}"
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        // COMPACT ACCORDION VIEW
                        return (
                            <div key={analyst.id} className="bg-slate-900/60 rounded-xl border border-slate-800/60 overflow-hidden transition-all hover:border-slate-700 hover:bg-slate-900">
                                <button 
                                    onClick={() => toggleAnalyst(analyst.id)}
                                    className="w-full flex items-center p-3 text-left"
                                >
                                    <div className={`p-1.5 rounded-md bg-slate-950 border border-slate-800 ${analyst.color} mr-3 shadow-sm`}>
                                        <Icon size={14} />
                                    </div>
                                    <div className="flex-1 min-w-0 mr-4">
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="text-xs font-semibold text-slate-200 truncate">{analyst.name}</span>
                                            <span className={`text-[10px] font-bold ${statusColor}`}>{data.verdict}</span>
                                        </div>
                                        <SentimentBar score={score} />
                                    </div>
                                    <div className="ml-2 text-slate-600">
                                        {isExpandedItem ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                    </div>
                                </button>
                                
                                {isExpandedItem && (
                                    <div className="px-3 pb-4 pt-0 animate-fade-in">
                                        <div className="h-px w-full bg-slate-800/50 mb-3"></div>
                                        <div className="space-y-3 pl-1">
                                            <div>
                                                <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Evidence</span>
                                                <p className="text-xs text-slate-300 leading-relaxed">
                                                    {data.evidence}
                                                    {data.groundingUrl && (
                                                         <a href={data.groundingUrl} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-baseline text-blue-400 hover:text-blue-300">
                                                            <ExternalLink className="w-2 h-2 mr-0.5 self-center" />
                                                            Source
                                                         </a>
                                                    )}
                                                </p>
                                            </div>
                                            <div>
                                                <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Reasoning</span>
                                                <p className="text-xs text-slate-400 italic">
                                                    "{data.reasoning}"
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        )}
        
        {!isAnalyzing && Object.keys(analystResults).length === 0 && (
            <div className="h-48 flex flex-col items-center justify-center text-center p-4 opacity-50">
                <BrainCircuit className="w-8 h-8 text-slate-600 mb-3" />
                <p className="text-xs text-slate-500 max-w-[200px]">
                    Enter a ticker, event, or question above to convene the AI committee.
                </p>
            </div>
        )}
      </div>
    </div>
  );
};