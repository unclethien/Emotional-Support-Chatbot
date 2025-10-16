import { useState, useEffect, useRef } from "react";
import SessionSidebar, { type SessionSidebarRef } from "./components/SessionSidebar";
import ChatInterface from "./components/ChatInterface";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import { PersonalityProvider } from "./contexts/PersonalityContext";
import { usePersonality } from "./hooks/usePersonality";

function AppContent() {
  const [currentSessionId, setCurrentSessionId] =
    useState<Id<"sessions"> | null>(null);
  const [hasCheckedSessions, setHasCheckedSessions] = useState(false);
  const createSession = useMutation(api.chat.createSession);
  const sessions = useQuery(api.chat.getSessions);
  const { selectedPersona } = usePersonality();
  const sidebarRef = useRef<SessionSidebarRef>(null);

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

  return (
    <div className="flex h-screen overflow-hidden">
      <SessionSidebar
        ref={sidebarRef}
        currentSessionId={currentSessionId}
        onNewSession={handleNewSession}
        onLoadSession={handleLoadSession}
        onClearSession={handleClearSession}
      />
      <div className="flex-1">
        <ChatInterface
          sessionId={currentSessionId}
          onSessionCreated={setCurrentSessionId}
          onMenuClick={handleMenuClick}
        />
      </div>
    </div>
  );
}

function App() {
  return (
    <PersonalityProvider>
      <AppContent />
    </PersonalityProvider>
  );
}

export default App;
