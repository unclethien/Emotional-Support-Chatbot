// E2E tests for dashboard navigation and functionality
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import SettingsPage from "@/pages/dashboard/SettingsPage";
import AdminRoute from "@/components/AdminRoute";
import * as convexReact from "convex/react";

// Mock Auth0
vi.mock("@auth0/auth0-react", () => ({
  useAuth0: () => ({
    isAuthenticated: true,
    isLoading: false,
    user: {
      sub: "auth0|test123",
      email: "admin@test.com",
      name: "Test Admin",
    },
    loginWithRedirect: vi.fn(),
    logout: vi.fn(),
  }),
  Auth0Provider: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock Convex with proper implementation
vi.mock("convex/react", () => ({
  useQuery: vi.fn(() => {
    // Return array for getAllUsers, object for dashboard insights
    return [
      {
        id: "user1",
        name: "Test User 1",
        email: "test1@example.com",
        status: "active",
        lastActive: Date.now(),
        messageCount: 50,
        sessionCount: 10,
        totalCost: 5.0,
      },
      {
        id: "user2",
        name: "Test User 2",
        email: "test2@example.com",
        status: "inactive",
        lastActive: Date.now() - 86400000,
        messageCount: 25,
        sessionCount: 5,
        totalCost: 2.5,
      },
    ];
  }),
  useMutation: vi.fn(() => vi.fn()),
  useAction: vi.fn(() => vi.fn()),
  Authenticated: ({ children }: { children: React.ReactNode }) => children,
  AuthLoading: () => null,
  ConvexProvider: ({ children }: { children: React.ReactNode }) => children,
  ConvexReactClient: vi.fn(),
}));

const renderWithRouter = (component: React.ReactNode) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe("Dashboard E2E Tests", () => {
  it("renders dashboard layout with navigation", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Test Content</div>
      </DashboardLayout>
    );
    // Check that navigation is present
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Users")).toBeInTheDocument();
    expect(screen.getByText("Insights")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
  });

  it("renders settings page successfully", () => {
    renderWithRouter(
      <DashboardLayout>
        <SettingsPage />
      </DashboardLayout>
    );
    // Settings page doesn't depend on complex mock data
    expect(
      screen.getByText("Settings", { selector: "h1" })
    ).toBeInTheDocument();
  });

  it("renders back to chat link", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );
    expect(screen.getByText("Back to Chat")).toBeInTheDocument();
  });

  it("renders admin dashboard header", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );
    expect(screen.getByText("🌿 Admin Dashboard")).toBeInTheDocument();
  });

  it("renders user info in layout", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );
    expect(screen.getByText("Test Admin")).toBeInTheDocument();
    expect(screen.getByText("admin@test.com")).toBeInTheDocument();
  });

  it("renders sign out button", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );
    expect(screen.getByText("Sign Out")).toBeInTheDocument();
  });

  it("renders mobile dashboard header", () => {
    renderWithRouter(
      <DashboardLayout>
        <div>Content</div>
      </DashboardLayout>
    );
    // Mobile header also renders
    const dashboardHeaders = screen.getAllByText(/dashboard/i);
    expect(dashboardHeaders.length).toBeGreaterThan(0);
  });
});

describe("Admin Route Protection", () => {
  it("renders access denied for non-admin users", () => {
    // Mock useQuery to return false for isAdmin
    vi.mocked(convexReact.useQuery).mockReturnValue(false);

    renderWithRouter(
      <AdminRoute>
        <div>Protected Content</div>
      </AdminRoute>
    );

    // Should show access denied message
    expect(screen.getByText(/access denied/i)).toBeInTheDocument();
  });

  it("shows loading state while checking admin status", () => {
    // Mock useQuery to return undefined (loading)
    vi.mocked(convexReact.useQuery).mockReturnValue(undefined);

    renderWithRouter(
      <AdminRoute>
        <div>Protected Content</div>
      </AdminRoute>
    );

    // Should show loading state with "Verifying admin access..."
    expect(screen.getByText(/verifying admin access/i)).toBeInTheDocument();
  });

  it("allows admin users to access protected content", () => {
    // Mock useQuery to return true for isAdmin
    vi.mocked(convexReact.useQuery).mockReturnValue(true);

    renderWithRouter(
      <AdminRoute>
        <div>Protected Content</div>
      </AdminRoute>
    );

    // Should show protected content
    expect(screen.getByText("Protected Content")).toBeInTheDocument();
  });
});
