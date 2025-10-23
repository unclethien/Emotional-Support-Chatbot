// Dashboard-specific types

export interface KpiMetric {
  label: string;
  value: string | number;
  change?: number; // Percentage change
  trend?: "up" | "down" | "neutral";
  icon?: string;
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  joinedAt: number;
  lastActive: number;
  totalSessions: number;
  totalMessages: number;
  totalCost: number;
  avgSessionDuration?: number; // in minutes
  preferredPersona?: string;
  status: "active" | "inactive" | "new";
}

export interface UserDetail extends UserSummary {
  sessions: SessionDetail[];
  messageHistory: MessageStats[];
  costBreakdown: CostBreakdown;
}

export interface SessionDetail {
  id: string;
  createdAt: number;
  updatedAt: number;
  persona: string;
  messageCount: number;
  totalCost: number;
  inputTokens: number;
  outputTokens: number;
  preview?: string;
}

export interface MessageStats {
  date: string; // YYYY-MM-DD
  count: number;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  [key: string]: unknown;
}

export interface CostBreakdown {
  total: number;
  byPersona: Record<string, number>;
  byDate: { date: string; cost: number }[];
  inputTokensCost: number;
  outputTokensCost: number;
}

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
  [key: string]: unknown;
}

export interface PersonaUsage {
  persona: string;
  sessions: number;
  messages: number;
  avgDuration: number;
}

export interface InsightMetrics {
  totalUsers: number;
  activeUsers: number; // Last 7 days
  newUsers: number; // Last 30 days
  totalSessions: number;
  totalMessages: number;
  totalCost: number;
  avgSessionDuration: number;
  avgMessagesPerSession: number;
  avgCostPerSession: number;
  peakUsageHours: number[];
  personaDistribution: PersonaUsage[];
  userRetention: number; // Percentage
  dailyActiveUsers: ChartDataPoint[];
  messageTrends: ChartDataPoint[];
  costTrends: ChartDataPoint[];
}

export interface AdminSettings {
  systemName: string;
  maintenanceMode: boolean;
  maxSessionsPerUser: number;
  costAlertThreshold: number;
  sessionTimeoutMinutes: number;
  allowedDomains: string[];
  features: {
    personalityToggle: boolean;
    modelUsageDisplay: boolean;
    sessionHistory: boolean;
  };
}

export interface DashboardFilter {
  dateRange: {
    start: Date;
    end: Date;
  };
  userStatus?: "all" | "active" | "inactive" | "new";
  persona?: "all" | string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface ExportData {
  users?: UserSummary[];
  sessions?: SessionDetail[];
  messages?: MessageStats[];
  format: "csv" | "json";
  filename: string;
}
