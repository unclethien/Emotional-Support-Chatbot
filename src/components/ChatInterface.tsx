import { useState, useRef, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import { Send, Menu, LogOut } from "lucide-react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { usePersonality } from "@/hooks/usePersonality";
import { getPersonalityInfo } from "@/lib/personalities";
import { useAuth0 } from "@auth0/auth0-react";

interface ChatInterfaceProps {
  sessionId: Id<"sessions"> | null;
  onSessionCreated?: (id: Id<"sessions">) => void;
  onMenuClick?: () => void;
}

export default function ChatInterface({
  sessionId,
  onSessionCreated,
  onMenuClick,
}: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = useQuery(
    api.chat.getMessages,
    sessionId ? { sessionId } : "skip"
  );
  const addUserMessage = useMutation(api.chat.addUserMessage);
  const addAssistantMessage = useMutation(api.chat.addAssistantMessage);
  const createSession = useMutation(api.chat.createSession);
  const chatAction = useAction(api.openrouter.chat);

  const { selectedPersona } = usePersonality();
  const currentPersonality = getPersonalityInfo(selectedPersona);
  const { logout, user } = useAuth0();

  const handleLogout = () => {
    logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    });
  };

  // Auto-scroll to newest message
  useEffect(() => {
    const prefersReduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    messagesEndRef.current?.scrollIntoView({
      behavior: prefersReduce ? "auto" : "smooth",
    });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || isLoading) return;

    let sid = sessionId;
    setIsLoading(true);
    const userMessage = input.trim();
    setInput("");

    try {
      // If no session yet, create one like ChatGPT on first send
      if (!sid) {
        sid = await createSession({ persona: selectedPersona });
        onSessionCreated?.(sid);
      }

      // Add user message
      await addUserMessage({ sessionId: sid, content: userMessage });

      // Get conversation history for this session
      const history = messages || [];
      const conversationHistory = [
        ...history.map((m) => ({ role: m.role, content: m.content })),
        { role: "user" as const, content: userMessage },
      ];

      // Call OpenRouter
      const response = await chatAction({
        persona: selectedPersona,
        messages: conversationHistory,
      });

      // Add assistant response
      await addAssistantMessage({
        sessionId: sid,
        content: response.content,
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
        cost: response.cost,
      });
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const charCount = input.length;
  const maxChars = 1000;

  const starterSuggestions = [
    "I'm feeling overwhelmed lately",
    "Can you help me reframe a negative thought?",
    "I want to build a calmer daily routine",
    "How do I handle anxiety before sleep?",
  ];

  return (
    <div className="flex min-h-[100svh] flex-col bg-gradient-to-b from-secondary/30 to-background">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b bg-primary text-primary-foreground shadow-sm px-3 sm:px-4 py-4 pt-[calc(env(safe-area-inset-top)+0.5rem)]">
        <div className="flex items-center justify-between max-w-4xl mx-auto gap-3">
          <a
            href="#chat-input"
            className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:outline-none focus:ring-2 focus:ring-ring rounded px-2 py-1"
          >
            Skip to chat input
          </a>
          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden flex-shrink-0 hover:bg-primary-foreground/10"
            onClick={onMenuClick}
            aria-label="Open sidebar menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-3 flex-1 min-w-0">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md text-2xl flex-shrink-0">
              {currentPersonality.emoji}
            </span>
            <div className="flex flex-col min-w-0">
              <h1 className="text-base font-semibold leading-tight text-white truncate">
                {currentPersonality.friendlyName}
              </h1>
              <p className="text-xs text-primary-foreground/80 truncate">
                {currentPersonality.name}
              </p>
            </div>
          </div>

          {/* User Info & Logout */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="hidden sm:flex flex-col items-end min-w-0">
              <span className="text-xs text-primary-foreground/80 truncate max-w-[150px]">
                {user?.name || user?.email}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0 hover:bg-primary-foreground/10"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <ScrollArea className="flex-1 px-3 sm:px-4">
        <div className="max-w-3xl mx-auto py-6">
          {!sessionId ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-16">
              <div className="text-6xl mb-4">{currentPersonality.emoji}</div>
              <h2 className="text-2xl font-semibold mb-2">
                Hi, I'm {currentPersonality.friendlyName}
              </h2>
              <p className="text-muted-foreground max-w-md mb-2">
                {currentPersonality.description}
              </p>
              <p className="text-muted-foreground max-w-md text-sm">
                Send your first message to begin. This is a gentle,
                judgement-free space.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 justify-center max-w-2xl">
                {starterSuggestions.map((s) => (
                  <button
                    key={s}
                    className="px-4 py-2 text-sm rounded-full bg-white border border-primary/20 hover:bg-primary/5 hover:border-primary/40 transition-all shadow-sm"
                    onClick={() => setInput(s)}
                    aria-label={`Use suggestion: ${s}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : messages?.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-16">
              <div className="text-6xl mb-4">{currentPersonality.emoji}</div>
              <h2 className="text-xl font-semibold mb-2">
                How are you feeling today?
              </h2>
              <p className="text-muted-foreground">
                {currentPersonality.friendlyName} is here to help. You can begin
                with a thought or choose a prompt below.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 justify-center max-w-2xl">
                {starterSuggestions.map((s) => (
                  <button
                    key={s}
                    className="px-4 py-2 text-sm rounded-full bg-white border border-primary/20 hover:bg-primary/5 hover:border-primary/40 transition-all shadow-sm"
                    onClick={() => setInput(s)}
                    aria-label={`Use suggestion: ${s}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              aria-label="Chat messages"
            >
              {messages?.map((msg) => (
                <MessageBubble key={msg._id} message={msg} />
              ))}
              {isLoading && <TypingIndicator />}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t bg-white p-3 sm:p-4 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <div className="flex-1 relative">
              <Input
                id="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, maxChars))}
                placeholder={"Share what's on your mind…"}
                autoComplete="off"
                enterKeyHint="send"
                aria-label="Message input"
                disabled={isLoading}
                className="pr-16 h-12 rounded-full border border-input focus:border-primary shadow-sm"
                spellCheck
              />
              <span
                className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs ${charCount > maxChars * 0.9 ? "text-destructive" : "text-muted-foreground"}`}
              >
                {charCount}/{maxChars}
              </span>
            </div>
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              size="icon"
              aria-label="Send message"
              className="h-12 w-12 rounded-full shadow-sm"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Powered by Claude 4.5 Sonnet · Gentle guidance, not a substitute for
            professional care
          </p>
        </div>
      </div>
    </div>
  );
}
