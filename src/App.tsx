import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PersonalityProvider } from "./contexts/PersonalityContext";
import { Loader2 } from "lucide-react";
import { Authenticated, AuthLoading } from "convex/react";
import { useUserSync } from "./hooks/useUserSync";
import AdminRoute from "./components/AdminRoute";
import HomePage from "./pages/HomePage";
import ChatPage from "./pages/ChatPage";
import DashboardOverview from "./pages/dashboard/DashboardOverview";
import UsersPage from "./pages/dashboard/UsersPage";
import UserDetailPage from "./pages/dashboard/UserDetailPage";
import InsightsPage from "./pages/dashboard/InsightsPage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import AdminManagementPage from "./pages/dashboard/AdminManagementPage";
import AnalyticsPage from "./pages/dashboard/AnalyticsPage";
import UserMetricsPage from "./pages/dashboard/UserMetricsPage";

function App() {
  // Automatically sync Auth0 user to Convex on login
  useUserSync();

  return (
    <BrowserRouter>
      <PersonalityProvider>
        <AuthLoading>
          <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </AuthLoading>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/chat"
            element={
              <Authenticated>
                <ChatPage />
              </Authenticated>
            }
          />
          {/* Dashboard Routes - Protected by authentication AND admin role */}
          <Route
            path="/dashboard"
            element={
              <Authenticated>
                <AdminRoute>
                  <DashboardOverview />
                </AdminRoute>
              </Authenticated>
            }
          />
          <Route
            path="/dashboard/users"
            element={
              <Authenticated>
                <AdminRoute>
                  <UsersPage />
                </AdminRoute>
              </Authenticated>
            }
          />
          <Route
            path="/dashboard/users/:userId"
            element={
              <Authenticated>
                <AdminRoute>
                  <UserDetailPage />
                </AdminRoute>
              </Authenticated>
            }
          />
          <Route
            path="/dashboard/users/:userId/metrics"
            element={
              <Authenticated>
                <AdminRoute>
                  <UserMetricsPage />
                </AdminRoute>
              </Authenticated>
            }
          />
          <Route
            path="/dashboard/insights"
            element={
              <Authenticated>
                <AdminRoute>
                  <InsightsPage />
                </AdminRoute>
              </Authenticated>
            }
          />
          <Route
            path="/dashboard/settings"
            element={
              <Authenticated>
                <AdminRoute>
                  <SettingsPage />
                </AdminRoute>
              </Authenticated>
            }
          />
          <Route
            path="/dashboard/admin"
            element={
              <Authenticated>
                <AdminRoute>
                  <AdminManagementPage />
                </AdminRoute>
              </Authenticated>
            }
          />
          <Route
            path="/dashboard/analytics"
            element={
              <Authenticated>
                <AdminRoute>
                  <AnalyticsPage />
                </AdminRoute>
              </Authenticated>
            }
          />
        </Routes>
      </PersonalityProvider>
    </BrowserRouter>
  );
}

export default App;
