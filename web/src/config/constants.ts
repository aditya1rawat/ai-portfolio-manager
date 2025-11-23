import { Type } from "@google/genai";
import { 
  LineChart, 
  Activity, 
  Users, 
  History, 
  BarChart3, 
  Globe
} from 'lucide-react';
import type { AnalystConfig } from '@/types';

export const ANALYSTS: AnalystConfig[] = [
  { 
    id: 'fundamental', 
    name: 'Fundamental', 
    role: 'Value Hunter', 
    icon: BarChart3, 
    color: 'text-blue-400',
    prompt: "Analyze the financial fundamentals. If the input is an asset, analyze its balance sheet, debt, cash flow, and earnings growth. If it is an event or sector, analyze the financial impact on related companies. Look for value traps or strong fundamentals."
  },
  { 
    id: 'technical', 
    name: 'Technical', 
    role: 'Chartist', 
    icon: LineChart, 
    color: 'text-purple-400',
    prompt: "Analyze price action and trends. If the input is an asset, look for key support/resistance levels and chart patterns. If it is an event, analyze historical market volatility patterns and technical reactions during similar past events."
  },
  { 
    id: 'macro', 
    name: 'Macro', 
    role: 'Fed Watcher', 
    icon: Activity, 
    color: 'text-green-400',
    prompt: "Analyze the macroeconomic context. Is the current environment (rates, inflation, GDP) favorable? If this is an event, how does it impact global macroeconomics (oil, inflation, supply chains, interest rates)?"
  },
  { 
    id: 'geopolitical', 
    name: 'Geopolitical', 
    role: 'Strategist', 
    icon: Globe, 
    color: 'text-orange-400',
    prompt: "Assess geopolitical risks. If it's a company, check for supply chain dependency, sanctions, or regional conflict exposure. If it's an event, assess the likelihood, severity, and potential escalation of the conflict or situation."
  },
  { 
    id: 'sentiment', 
    name: 'Sentiment', 
    role: 'Hype Hunter', 
    icon: Users, 
    color: 'text-pink-400',
    prompt: "Analyze social and market sentiment. Is there FOMO, panic, or complacency? Check media reaction and 'fear gauge' indicators. If it's an asset, are insiders buying or selling?"
  },
  { 
    id: 'cycles', 
    name: 'Cycle', 
    role: 'Historian', 
    icon: History, 
    color: 'text-yellow-400',
    prompt: "Place this in historical context. Where does it fit in the current market cycle? Compare this situation to historical precedents and describe what happened to markets in similar situations in the past."
  }
];

export const ANALYST_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: { type: Type.STRING, enum: ["Bullish", "Bearish", "Neutral", "High Risk", "Low Risk"], description: "The high level stance." },
    sentimentScore: { type: Type.NUMBER, description: "0 to 100. 0 is extremely bearish/risk, 100 is extremely bullish/safe." },
    evidence: { type: Type.STRING, description: "A specific data point found (e.g. 'Revenue up 20%')." },
    reasoning: { type: Type.STRING, description: "A succinct paragraph explaining the stance (max 50 words)." },
    groundingUrl: { type: Type.STRING, description: "URL of the primary source found, if any." }
  },
  required: ["verdict", "sentimentScore", "evidence", "reasoning"]
};

export const MANAGER_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    decision: { type: Type.STRING, enum: ["STRONG BUY", "BUY", "HOLD", "SELL", "STRONG SELL", "RISK OFF", "HEDGE"], description: "Final executive decision." },
    riskLevel: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] },
    summary: { type: Type.STRING, description: "One distinct sentence summarizing the committee's view." },
    why: { type: Type.STRING, description: "Synthesize the conflict between analysts. e.g. 'While Fundamental loves the debt, Technical sees a reversal.'." },
    actionPlan: { type: Type.STRING, description: "Specific instruction. e.g. 'Set limit order at $120'." }
  },
  required: ["decision", "riskLevel", "summary", "why", "actionPlan"]
};