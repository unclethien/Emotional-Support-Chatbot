import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import SessionSidebar, {
  type SessionSidebarRef,
} from "../components/SessionSidebar";
import ChatInterface from "../components/ChatInterface";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { usePersonality } from "../hooks/usePersonality";
import { useAuth0 } from "@auth0/auth0-react";
import { Button } from "../components/ui/button";
import { LogOut } from "lucide-react";

export default function ChatPage() {
  const { logout, user, isAuthenticated, isLoading, error } = useAuth0();
  const navigate = useNavigate();
  const [currentSessionId, setCurrentSessionId] =
    useState<Id<"sessions"> | null>(null);
  const [hasCheckedSessions, setHasCheckedSessions] = useState(false);
  const createSession = useMutation(api.chat.createSession);
  const sessions = useQuery(api.chat.getSessions);
  const { selectedPersona } = usePersonality();
  const sidebarRef = useRef<SessionSidebarRef>(null);

  // Log for debugging
  useEffect(() => {
    console.log("ChatPage Debug:", {
      isLoading,
      isAuthenticated,
      user: user?.email,
      error: error?.message,
      sessionsLoaded: sessions !== undefined,
      sessionsCount: sessions?.length,
    });
  }, [isLoading, isAuthenticated, user, error, sessions]);

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Auto-create session only if no sessions exist (first-time user) — keep but not required to chat now
  useEffect(() => {
    if (sessions !== undefined && !hasCheckedSessions) {
      setHasCheckedSessions(true);
      if (sessions.length === 0) {
        // No eager creation — wait until user sends first message
      }
    }
  }, [sessions, hasCheckedSessions]);

  const handleNewSession = async () => {
    const sessionId = await createSession({ persona: selectedPersona });
    setCurrentSessionId(sessionId);
  };

  const handleLoadSession = (sessionId: Id<"sessions">) => {
    setCurrentSessionId(sessionId);
  };

  const handleClearSession = () => {
    setCurrentSessionId(null);
  };

  const handleMenuClick = () => {
    sidebarRef.current?.openMobileMenu();
  };

  const handleLogout = () => {
    logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  // Show error if auth failed
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-red-600 text-xl mb-4">Authentication Error</div>
        <div className="text-gray-600 mb-4">{error.message}</div>
        <button
          onClick={() => navigate("/")}
          className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <SessionSidebar
        ref={sidebarRef}
        currentSessionId={currentSessionId}
        onNewSession={handleNewSession}
        onLoadSession={handleLoadSession}
        onClearSession={handleClearSession}
      />
      <div className="flex-1 flex flex-col">
        <div className="border-b bg-white p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              Signed in as{" "}
              <span className="font-medium">{user?.name || user?.email}</span>
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
        <ChatInterface
          sessionId={currentSessionId}
          onSessionCreated={setCurrentSessionId}
          onMenuClick={handleMenuClick}
        />
      </div>
    </div>
  );
}
