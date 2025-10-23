// Unit tests for DashboardLayout component
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

// Mock Auth0 hook
vi.mock("@auth0/auth0-react", () => ({
  useAuth0: () => ({
    user: { name: "Test User", email: "test@example.com" },
    logout: vi.fn(),
  }),
}));

const renderWithRouter = (children: React.ReactNode) => {
  return render(<BrowserRouter>{children}</BrowserRouter>);
};

describe("DashboardLayout", () => {
  it("renders children content", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Test Content</div>
      </DashboardLayout>
    );

    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("renders sidebar navigation", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );

    expect(screen.getByText("🌿 Admin Dashboard")).toBeInTheDocument();
  });

  it("renders navigation links", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );

    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Users")).toBeInTheDocument();
    expect(screen.getByText("Insights")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
  });

  it("renders user info in sidebar", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );

    expect(screen.getByText("Test User")).toBeInTheDocument();
    expect(screen.getByText("test@example.com")).toBeInTheDocument();
  });

  it("renders logout button", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );

    expect(screen.getByText("Sign Out")).toBeInTheDocument();
  });

  it("renders back to chat link", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );

    const backLink = screen.getByText("Back to Chat");
    expect(backLink).toBeInTheDocument();
    expect(backLink.closest("a")).toHaveAttribute("href", "/chat");
  });

  it("has proper layout structure", () => {
    renderWithRouter(
      <DashboardLayout>
        <div data-testid="content">Content</div>
      </DashboardLayout>
    );

    // Should have sidebar and main content area
    const content = screen.getByTestId("content");
    expect(content).toBeInTheDocument();
  });
});
