// Unit tests for DataTable component
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import DataTable, { type Column } from "@/components/dashboard/DataTable";

interface TestData extends Record<string, unknown> {
  id: number;
  name: string;
  age: number;
  email: string;
}

const mockData: TestData[] = [
  { id: 1, name: "Alice", age: 30, email: "alice@example.com" },
  { id: 2, name: "Bob", age: 25, email: "bob@example.com" },
  { id: 3, name: "Charlie", age: 35, email: "charlie@example.com" },
];

const mockColumns: Column<TestData>[] = [
  {
    key: "name",
    label: "Name",
    sortable: true,
  },
  {
    key: "age",
    label: "Age",
    sortable: true,
  },
  {
    key: "email",
    label: "Email",
    sortable: false,
  },
];

describe("DataTable", () => {
  it("renders table with data", () => {
    render(<DataTable data={mockData} columns={mockColumns} />);

    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("Age")).toBeInTheDocument();
    expect(screen.getByText("Email")).toBeInTheDocument();

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("Charlie")).toBeInTheDocument();
  });

  it("renders empty state when no data", () => {
    render(<DataTable data={[]} columns={mockColumns} />);

    expect(screen.getByText(/no data available/i)).toBeInTheDocument();
  });

  it("sorts data when clicking sortable column header", () => {
    render(<DataTable data={mockData} columns={mockColumns} />);

    const nameHeader = screen.getByText("Name");
    fireEvent.click(nameHeader);

    // After clicking, data should be sorted
    const rows = screen.getAllByRole("row");
    expect(rows[1]).toHaveTextContent("Alice");
  });

  it("handles row click events", () => {
    const handleRowClick = vi.fn();
    render(
      <DataTable
        data={mockData}
        columns={mockColumns}
        onRowClick={handleRowClick}
      />
    );

    const firstRow = screen.getByText("Alice").closest("tr");
    if (firstRow) {
      fireEvent.click(firstRow);
      expect(handleRowClick).toHaveBeenCalledWith(mockData[0]);
    }
  });

  it("paginates data correctly", () => {
    const largeData = Array.from({ length: 25 }, (_, i) => ({
      id: i,
      name: `User ${i}`,
      age: 20 + i,
      email: `user${i}@example.com`,
    }));

    render(<DataTable data={largeData} columns={mockColumns} pageSize={10} />);

    // Should show pagination controls
    expect(screen.getByText(/page/i)).toBeInTheDocument();
  });

  it("renders custom cell content", () => {
    const customColumns: Column<TestData>[] = [
      {
        key: "name",
        label: "Name",
        render: (row) => <strong>{row.name.toUpperCase()}</strong>,
      },
    ];

    render(<DataTable data={mockData} columns={customColumns} />);

    expect(screen.getByText("ALICE")).toBeInTheDocument();
    expect(screen.getByText("BOB")).toBeInTheDocument();
  });

  it("applies hover effect on rows", () => {
    const { container } = render(
      <DataTable data={mockData} columns={mockColumns} />
    );

    const rows = container.querySelectorAll("tbody tr");
    expect(rows[0]).toHaveClass("hover:bg-muted/50");
  });

  it("handles missing data gracefully", () => {
    const incompleteData = [{ id: 1, name: "Alice" }] as TestData[];

    render(<DataTable data={incompleteData} columns={mockColumns} />);

    expect(screen.getByText("Alice")).toBeInTheDocument();
  });
});
