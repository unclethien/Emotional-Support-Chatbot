// Metrics utility functions for dashboard calculations

/**
 * Calculate percentage change between two values
 */
export function calculatePercentageChange(
  current: number,
  previous: number
): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

/**
 * Format percentage for display
 */
export function formatPercentage(value: number, decimals = 1): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(decimals)}%`;
}

/**
 * Calculate rolling average
 */
export function calculateRollingAverage(
  data: number[],
  windowSize: number
): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const window = data.slice(start, i + 1);
    const avg = window.reduce((sum, val) => sum + val, 0) / window.length;
    result.push(avg);
  }
  return result;
}

/**
 * Bin data by time period (day, week, month)
 */
export function binByTimePeriod<T extends { ts: string; value: number }>(
  data: T[],
  period: "day" | "week" | "month"
): T[] {
  if (period === "day") return data;

  const bins = new Map<string, number[]>();

  for (const point of data) {
    const date = new Date(point.ts);
    let key: string;

    if (period === "week") {
      // Get Monday of the week
      const day = date.getDay();
      const diff = date.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(date.setDate(diff));
      key = monday.toISOString().split("T")[0];
    } else {
      // month
      key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
    }

    if (!bins.has(key)) {
      bins.set(key, []);
    }
    bins.get(key)!.push(point.value);
  }

  return Array.from(bins.entries())
    .map(([ts, values]) => ({
      ts,
      value: values.reduce((sum, v) => sum + v, 0) / values.length,
    }))
    .sort((a, b) => a.ts.localeCompare(b.ts)) as T[];
}

/**
 * Calculate sentiment score on 0-100 scale from -1 to 1
 */
export function normalizeSentiment(sentiment: number): number {
  return ((sentiment + 1) / 2) * 100;
}

/**
 * Get sentiment label
 */
export function getSentimentLabel(
  sentiment: number
): "positive" | "neutral" | "negative" {
  if (sentiment > 0.2) return "positive";
  if (sentiment < -0.2) return "negative";
  return "neutral";
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number, decimals = 2): string {
  return `$${amount.toFixed(decimals)}`;
}

/**
 * Format large numbers with K/M suffixes
 */
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

/**
 * Calculate trend direction
 */
export function getTrend(change: number): "up" | "down" | "neutral" {
  if (Math.abs(change) < 0.1) return "neutral";
  return change > 0 ? "up" : "down";
}
