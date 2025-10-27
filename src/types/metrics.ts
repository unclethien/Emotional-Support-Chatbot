// User metrics and analytics types

export interface UserMetrics {
  userId: string;
  userName: string | null;
  userEmail: string;
  lastActive: string;

  // Activity & Usage
  totalSessions: number;
  avgSessionDuration: number; // in minutes
  messageCount: number;
  wordCount: number;
  avgWordsPerMessage: number;
  avgWordsPerSession: number;
  daysActivePerWeek: number;

  // Engagement & Quality
  sessionDropOffRate: number; // percentage
  highEngagementSessions: number;
  totalEngagementScore: number;
  avgEngagementScore: number;

  // Sentiment & Mood
  sentimentTrend: SentimentDataPoint[];
  avgSentiment: number;

  // Patterns
  timeOfDayActive: number[]; // 24 hour bins
  topicsDiscussed: string[];
  mostUsedPersonality: "default" | "friendly" | "calm" | "motivational";
  personalityDistribution: PersonalityStats[];

  // Trends over time
  weeklyActivity: WeeklyActivityData[];
  messageVolumeByWeek: WeeklyMessageData[];
}

export interface SentimentDataPoint {
  date: string;
  sentiment: number; // -1 to 1
  label: "positive" | "neutral" | "negative";
  messageCount: number;
}

export interface PersonalityStats {
  persona: string;
  sessions: number;
  messages: number;
  words: number;
  avgWordsPerMessage: number;
}

export interface WeeklyActivityData {
  weekStart: string;
  sessionsCount: number;
  messagesCount: number;
  wordsCount: number;
  avgEngagement: number;
  daysActive: number;
}

export interface WeeklyMessageData {
  weekStart: string;
  userMessages: number;
  assistantMessages: number;
  totalWords: number;
  avgWordsPerMessage: number;
}

export interface TimeOfDayData {
  hour: number;
  count: number;
  label: string; // "12 AM", "1 PM", etc.
}

// Engagement thresholds for classification
export const ENGAGEMENT_THRESHOLDS = {
  HIGH_MESSAGE_COUNT: 10,
  HIGH_WORD_COUNT: 200,
  HIGH_WORDS_PER_MESSAGE: 20,
  HIGH_ENGAGEMENT_SCORE: 70,
} as const;

// Helper type for chart data
export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}
