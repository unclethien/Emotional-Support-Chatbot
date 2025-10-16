import { useState, useRef, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import { Send, Moon, Sun } from "lucide-react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { usePersonality } from "@/hooks/usePersonality";

interface ChatInterfaceProps {
  sessionId: Id<"sessions"> | null;
}

export default function ChatInterface({ sessionId }: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = useQuery(
    api.chat.getMessages,
    sessionId ? { sessionId } : "skip"
  );
  const addUserMessage = useMutation(api.chat.addUserMessage);
  const addAssistantMessage = useMutation(api.chat.addAssistantMessage);
  const chatAction = useAction(api.openrouter.chat);

  const { selectedPersona } = usePersonality();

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

  // Dark mode toggle
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || !sessionId || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setIsLoading(true);

    try {
      // Add user message
      await addUserMessage({
        sessionId,
        content: userMessage,
      });

      // Get conversation history
      const history = messages || [];
      const conversationHistory = [
        ...history.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        {
          role: "user" as const,
          content: userMessage,
        },
      ];

      // Call OpenRouter
      const response = await chatAction({
        persona: selectedPersona,
        messages: conversationHistory,
      });

      // Add assistant response
      await addAssistantMessage({
        sessionId,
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

  return (
    <div className="flex min-h-[100svh] flex-col bg-gradient-to-br from-background to-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b px-3 sm:px-4 py-3 bg-background/80 backdrop-blur-sm pt-[env(safe-area-inset-top)]">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          {/* Skip link for accessibility */}
          <a
            href="#chat-input"
            className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:outline-none focus:ring-2 focus:ring-ring rounded px-2 py-1"
          >
            Skip to chat input
          </a>
          <h1 className="text-lg font-semibold">Therapeutic Chatbot</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle dark mode"
            aria-pressed={darkMode}
          >
            {darkMode ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>
        </div>
      </header>

      {/* Messages Area */}
      <ScrollArea className="flex-1 px-3 sm:px-4">
        <div className="max-w-4xl mx-auto py-6">
          {!sessionId ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <div className="text-6xl mb-4">💬</div>
              <h2 className="text-2xl font-bold mb-2">
                Welcome to Therapeutic Chatbot
              </h2>
              <p className="text-muted-foreground max-w-md">
                Start a new conversation to begin chatting with your AI
                companion. Choose a personality that suits your needs!
              </p>
            </div>
          ) : messages?.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <div className="text-6xl mb-4">👋</div>
              <h2 className="text-xl font-bold mb-2">Start the conversation</h2>
              <p className="text-muted-foreground">
                Send a message to begin your session
              </p>
            </div>
          ) : (
            // Live region for new messages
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
      <div className="border-t p-3 sm:p-4 bg-background/80 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <div className="flex-1 relative">
              <Input
                id="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, maxChars))}
                placeholder={
                  sessionId
                    ? "Type your message..."
                    : "Start a new chat first..."
                }
                autoComplete="off"
                enterKeyHint="send"
                aria-label="Message input"
                disabled={isLoading || !sessionId}
                className="pr-16"
                spellCheck
              />
              <span
                className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs ${
                  charCount > maxChars * 0.9
                    ? "text-destructive"
                    : "text-muted-foreground"
                }`}
              >
                {charCount}/{maxChars}
              </span>
            </div>
            <Button
              type="submit"
              disabled={isLoading || !input.trim() || !sessionId}
              size="icon"
              aria-label="Send message"
              className="h-10 w-10 sm:h-9 sm:w-9"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Powered by Claude Sonnet 4.5 · AI responses may not always be
            accurate · Not a replacement for professional therapy
          </p>
        </div>
      </div>
    </div>
  );
}
