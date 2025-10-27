import { describe, it, expect } from "vitest";
import {
  calculatePercentageChange,
  formatPercentage,
  calculateRollingAverage,
  normalizeSentiment,
  getSentimentLabel,
  formatCurrency,
  formatNumber,
  getTrend,
} from "../metrics";

describe("metrics utilities", () => {
  describe("calculatePercentageChange", () => {
    it("calculates positive percentage change", () => {
      expect(calculatePercentageChange(120, 100)).toBe(20);
    });

    it("calculates negative percentage change", () => {
      expect(calculatePercentageChange(80, 100)).toBe(-20);
    });

    it("handles zero previous value", () => {
      expect(calculatePercentageChange(50, 0)).toBe(100);
    });

    it("handles zero current value", () => {
      expect(calculatePercentageChange(0, 100)).toBe(-100);
    });
  });

  describe("formatPercentage", () => {
    it("formats positive percentage", () => {
      expect(formatPercentage(15.5)).toBe("+15.5%");
    });

    it("formats negative percentage", () => {
      expect(formatPercentage(-10.2)).toBe("-10.2%");
    });

    it("respects decimal places", () => {
      expect(formatPercentage(15.567, 2)).toBe("+15.57%");
    });
  });

  describe("calculateRollingAverage", () => {
    it("calculates rolling average with window size 3", () => {
      const data = [10, 20, 30, 40, 50];
      const result = calculateRollingAverage(data, 3);
      expect(result).toEqual([10, 15, 20, 30, 40]);
    });

    it("handles single element", () => {
      const data = [10];
      const result = calculateRollingAverage(data, 3);
      expect(result).toEqual([10]);
    });
  });

  describe("normalizeSentiment", () => {
    it("converts -1 to 0", () => {
      expect(normalizeSentiment(-1)).toBe(0);
    });

    it("converts 0 to 50", () => {
      expect(normalizeSentiment(0)).toBe(50);
    });

    it("converts 1 to 100", () => {
      expect(normalizeSentiment(1)).toBe(100);
    });

    it("converts 0.5 to 75", () => {
      expect(normalizeSentiment(0.5)).toBe(75);
    });
  });

  describe("getSentimentLabel", () => {
    it("returns positive for sentiment > 0.2", () => {
      expect(getSentimentLabel(0.5)).toBe("positive");
    });

    it("returns negative for sentiment < -0.2", () => {
      expect(getSentimentLabel(-0.5)).toBe("negative");
    });

    it("returns neutral for sentiment between -0.2 and 0.2", () => {
      expect(getSentimentLabel(0)).toBe("neutral");
      expect(getSentimentLabel(0.1)).toBe("neutral");
      expect(getSentimentLabel(-0.1)).toBe("neutral");
    });
  });

  describe("formatCurrency", () => {
    it("formats currency with default 2 decimals", () => {
      expect(formatCurrency(10.5)).toBe("$10.50");
    });

    it("formats currency with custom decimals", () => {
      expect(formatCurrency(10.5678, 4)).toBe("$10.5678");
    });
  });

  describe("formatNumber", () => {
    it("formats large numbers with K suffix", () => {
      expect(formatNumber(1500)).toBe("1.5K");
    });

    it("formats large numbers with M suffix", () => {
      expect(formatNumber(1500000)).toBe("1.5M");
    });

    it("formats small numbers without suffix", () => {
      expect(formatNumber(500)).toBe("500");
    });
  });

  describe("getTrend", () => {
    it("returns up for positive change", () => {
      expect(getTrend(5)).toBe("up");
    });

    it("returns down for negative change", () => {
      expect(getTrend(-5)).toBe("down");
    });

    it("returns neutral for small change", () => {
      expect(getTrend(0.05)).toBe("neutral");
      expect(getTrend(-0.05)).toBe("neutral");
    });
  });
});
