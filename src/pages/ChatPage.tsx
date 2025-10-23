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

export default function ChatPage() {
  const { isAuthenticated, isLoading, error } = useAuth0();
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
      error: error?.message,
      sessionsLoaded: sessions !== undefined,
      sessionsCount: sessions?.length,
    });
  }, [isLoading, isAuthenticated, error, sessions]);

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

  const handleMenuClick = () => {
    sidebarRef.current?.openMobileMenu();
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

  return (
    <div className="flex h-screen overflow-hidden">
      <SessionSidebar
        ref={sidebarRef}
        currentSessionId={currentSessionId}
        onNewSession={handleNewSession}
        onLoadSession={handleLoadSession}
      />
      <ChatInterface
        sessionId={currentSessionId}
        onSessionCreated={setCurrentSessionId}
        onMenuClick={handleMenuClick}
      />
    </div>
  );
}
