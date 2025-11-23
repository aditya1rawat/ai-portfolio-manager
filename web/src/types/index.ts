import type { ElementType } from 'react';

export interface AnalystConfig {
  id: string;
  name: string;
  role: string;
  icon: ElementType;
  color: string;
  prompt: string;
}

export interface Watchlist {
  id: string;
  name: string;
  items: string[]; // Ticker symbols or Names
  isSystem?: boolean; // If true, list cannot be deleted
  isExpanded?: boolean;
}