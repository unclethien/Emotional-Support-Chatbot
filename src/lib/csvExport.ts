// CSV Export Utility
// Converts data to CSV format and triggers download

export interface CSVColumn {
  key: string;
  label: string;
  format?: (value: unknown) => string;
}

export function exportToCSV<T extends Record<string, unknown>>(
  data: T[],
  columns: CSVColumn[],
  filename: string
) {
  // Create CSV header
  const header = columns.map((col) => col.label).join(",");

  // Create CSV rows
  const rows = data.map((row) => {
    return columns
      .map((col) => {
        const value = row[col.key];
        const formatted = col.format ? col.format(value) : value;

        // Escape quotes and wrap in quotes if contains comma
        const stringValue = String(formatted ?? "");
        if (
          stringValue.includes(",") ||
          stringValue.includes('"') ||
          stringValue.includes("\n")
        ) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      })
      .join(",");
  });

  // Combine header and rows
  const csv = [header, ...rows].join("\n");

  // Create blob and trigger download
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

// Format date for CSV export
export function formatDateForCSV(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}

// Format boolean for CSV export
export function formatBooleanForCSV(value: boolean): string {
  return value ? "Yes" : "No";
}

// Format currency for CSV export
export function formatCurrencyForCSV(value: number): string {
  return `$${value.toFixed(2)}`;
}
