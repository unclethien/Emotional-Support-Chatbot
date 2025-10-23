// Unit tests for KpiCard component
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import KpiCard from "@/components/dashboard/KpiCard";
import { TrendingUp } from "lucide-react";

describe("KpiCard", () => {
  it("renders title and value correctly", () => {
    render(
      <KpiCard
        title="Total Users"
        value={1250}
        change={12.5}
        trend="up"
        icon={<TrendingUp className="w-6 h-6" />}
      />
    );

    expect(screen.getByText("Total Users")).toBeInTheDocument();
    expect(screen.getByText("1250")).toBeInTheDocument();
  });

  it("displays positive change with up trend", () => {
    render(
      <KpiCard
        title="Active Users"
        value={450}
        change={8.2}
        trend="up"
        icon={<TrendingUp className="w-6 h-6" />}
      />
    );

    const changeText = screen.getByText(/8\.2%/);
    expect(changeText).toBeInTheDocument();
    expect(changeText.parentElement).toHaveClass("text-green-600");
  });

  it("displays negative change with down trend", () => {
    render(
      <KpiCard
        title="Cost"
        value="$10.50"
        change={-3.1}
        trend="down"
        icon={<TrendingUp className="w-6 h-6" />}
      />
    );

    const changeText = screen.getByText(/3\.1%/);
    expect(changeText).toBeInTheDocument();
    expect(changeText.parentElement).toHaveClass("text-red-600");
  });

  it("displays neutral change correctly", () => {
    render(
      <KpiCard
        title="Sessions"
        value={100}
        change={0}
        trend="neutral"
        icon={<TrendingUp className="w-6 h-6" />}
      />
    );

    const changeText = screen.getByText(/0%/);
    expect(changeText).toBeInTheDocument();
    expect(changeText.parentElement).toHaveClass("text-gray-600");
  });

  it("renders optional description", () => {
    render(
      <KpiCard
        title="Total Messages"
        value={5000}
        description="Last 7 days"
        change={15.3}
        trend="up"
        icon={<TrendingUp className="w-6 h-6" />}
      />
    );

    expect(screen.getByText("Last 7 days")).toBeInTheDocument();
  });

  it("renders icon when provided", () => {
    render(
      <KpiCard
        title="Users"
        value={100}
        change={5}
        trend="up"
        icon={<TrendingUp data-testid="trend-icon" className="w-6 h-6" />}
      />
    );

    expect(screen.getByTestId("trend-icon")).toBeInTheDocument();
  });

  it("handles string values", () => {
    render(
      <KpiCard
        title="Cost"
        value="$125.50"
        change={10}
        trend="up"
        icon={<TrendingUp className="w-6 h-6" />}
      />
    );

    expect(screen.getByText("$125.50")).toBeInTheDocument();
  });

  it("handles large numbers correctly", () => {
    render(
      <KpiCard
        title="Total Messages"
        value={1000000}
        change={20}
        trend="up"
        icon={<TrendingUp className="w-6 h-6" />}
      />
    );

    expect(screen.getByText("1000000")).toBeInTheDocument();
  });
});
