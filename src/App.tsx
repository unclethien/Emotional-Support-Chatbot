import { useState, useEffect } from "react";
import SessionSidebar from "./components/SessionSidebar";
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

  // Auto-create session only if no sessions exist (first-time user)
  useEffect(() => {
    if (sessions !== undefined && !hasCheckedSessions) {
      setHasCheckedSessions(true);

      if (sessions.length === 0) {
        // No sessions exist - create first one
        createSession({ persona: selectedPersona }).then((sessionId) => {
          setCurrentSessionId(sessionId);
        });
      }
      // If sessions exist, do nothing - user can click "New Chat" or load existing
    }
  }, [sessions, hasCheckedSessions, createSession, selectedPersona]);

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

  return (
    <div className="flex h-screen overflow-hidden">
      <SessionSidebar
        currentSessionId={currentSessionId}
        onNewSession={handleNewSession}
        onLoadSession={handleLoadSession}
        onClearSession={handleClearSession}
      />
      <div className="flex-1">
        <ChatInterface sessionId={currentSessionId} />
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
