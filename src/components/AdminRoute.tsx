// Admin route wrapper with proper error handling
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface AdminRouteProps {
  children: React.ReactNode;
}

export default function AdminRoute({ children }: AdminRouteProps) {
  const isAdmin = useQuery(api.users.isAdmin);
  const navigate = useNavigate();

  // Loading state
  if (isAdmin === undefined) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  // Not admin - show unauthorized page
  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center space-y-6">
            <div className="flex justify-center">
              <div className="rounded-full bg-red-100 p-4">
                <ShieldAlert className="h-12 w-12 text-red-600" />
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-gray-900">
                Access Denied
              </h1>
              <p className="text-gray-600">
                You don't have permission to access the admin dashboard.
              </p>
              <p className="text-sm text-gray-500">
                Admin access is required to view this page.
              </p>
            </div>

            <div className="pt-4 space-y-3">
              <Button
                onClick={() => navigate("/chat")}
                className="w-full"
                size="lg"
              >
                Go to Chat
              </Button>
              <Button
                onClick={() => navigate("/")}
                variant="outline"
                className="w-full"
              >
                Back to Home
              </Button>
            </div>

            <div className="pt-4 border-t">
              <p className="text-xs text-gray-500">
                If you believe you should have access, please contact your
                administrator.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // User is admin - render the protected content
  return <>{children}</>;
}
