// Enhanced overview types for admin dashboard
export type Personality = "default" | "friendly" | "calm" | "motivational";

export interface KPIBlock {
  totalUsers: number;
  activeUsers7d: number;
  totalMessages: number;
  totalCost: number; // USD
  totalSessions: number;
  avgMessagesPerSession: number;
  avgCostPerSession: number; // USD
  totalWords: number; // NEW
  avgWordsPerMessage: number; // NEW
}

export interface SeriesPoint {
  ts: string;
  value: number;
}

export interface OverviewSeries {
  dau: SeriesPoint[];
  wau: SeriesPoint[];
  mau: SeriesPoint[];
  messageVolume: SeriesPoint[];
  wordsVolume: SeriesPoint[]; // NEW
  dailyCost: SeriesPoint[];
}

export interface PersonaSummary {
  distribution: Array<{
    persona: Personality;
    count: number;
    percentage: number;
  }>; // for pie
}

export interface HealthSummary {
  avgSentiment: number; // -1..1
  moodImprovementPct: number; // 0..100
  escalations30d: number;
}

export interface DateRangeFilter {
  from?: string; // ISO date
  to?: string; // ISO date
  personas?: Personality[];
}
