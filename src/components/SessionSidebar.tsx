import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import PersonalityToggle from "./PersonalityToggle";
import PersonalityOptions from "./PersonalityOptions";
import { CharacterAvatar } from "@/components/CharacterAvatar";
import { Plus, Trash2, LogOut } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { formatDistanceToNow } from "date-fns";
import { forwardRef, useImperativeHandle, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getPersonalityInfo } from "@/lib/personalities";

export type SessionSidebarRef = {
  openMobileMenu: () => void;
};

interface SessionSidebarProps {
  currentSessionId: Id<"sessions"> | null;
  onNewSession: () => void;
  onLoadSession: (sessionId: Id<"sessions">) => void;
}

const SessionSidebar = forwardRef<SessionSidebarRef, SessionSidebarProps>(
  ({ currentSessionId, onNewSession, onLoadSession }, ref) => {
    const [isOpen, setIsOpen] = useState(false);

    useImperativeHandle(ref, () => ({
      openMobileMenu: () => setIsOpen(true),
    }));

    return (
      <>
        {/* Desktop: Fixed sidebar */}
        <div
          className="hidden lg:flex lg:w-80 lg:flex-col border-r bg-background"
          aria-label="Sidebar"
        >
          <SidebarContent
            currentSessionId={currentSessionId}
            onNewSession={onNewSession}
            onLoadSession={onLoadSession}
          />
        </div>

        {/* Mobile: Sheet drawer */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetContent side="left" className="w-80 p-0" aria-label="Sidebar">
            <SidebarContent
              currentSessionId={currentSessionId}
              onNewSession={onNewSession}
              onLoadSession={onLoadSession}
            />
          </SheetContent>
        </Sheet>
      </>
    );
  }
);

SessionSidebar.displayName = "SessionSidebar";

export default SessionSidebar;

function SidebarContent({
  currentSessionId,
  onNewSession,
  onLoadSession,
}: SessionSidebarProps) {
  const sessions = useQuery(api.chat.getSessions);
  const deleteSession = useMutation(api.chat.deleteSession);
  const customCharacters = useQuery(api.customCharacters.getCustomCharacters) ?? [];
  const { logout, user } = useAuth0();

  const handleLogout = () => {
    logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    });
  };

  const handleDeleteSession = async (
    sessionId: Id<"sessions">,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this session?")) {
      await deleteSession({ sessionId });
    }
  };

  return (
    <div className="flex h-full flex-col pt-4">
      {/* Header - Fixed at top */}
      <div className="flex-shrink-0 p-4 border-b bg-primary/5">
        <h1 className="text-lg font-bold mb-3 text-primary">MindMate</h1>
        <Button
          onClick={onNewSession}
          className="w-full shadow-sm"
          aria-label="Start a new chat session"
        >
          <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
          <span className="hidden sm:inline">New Chat</span>
          <span className="sm:hidden">New</span>
        </Button>
      </div>

      {/* Scrollable Content Area */}
      <ScrollArea className="flex-1">
        <div className="flex flex-col">
          {/* Personality Toggle */}
          <PersonalityToggle />

          {/* Personality Options (conditional) */}
          <PersonalityOptions />

          {/* Session History */}
          <div className="border-t">
            <div className="p-4 border-b bg-muted/30">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Session History
              </h3>
            </div>
            <div className="p-4 space-y-2">
              {sessions?.map((session) => {
                // Get character info for this session
                const customChar = session.persona.startsWith("custom_")
                  ? customCharacters.find((c) => c.characterId === session.persona)
                  : undefined;

                const characterInfo = getPersonalityInfo(
                  session.persona,
                  customChar
                );

                return (
                  <Card
                    key={session._id}
                    className={`p-3 cursor-pointer transition-all hover:border-primary ${
                      session._id === currentSessionId
                        ? "border-primary bg-primary/5"
                        : ""
                    }`}
                    onClick={() => onLoadSession(session._id)}
                  >
                    <div className="flex items-start gap-3">
                      {/* Character Avatar */}
                      <div className="flex-shrink-0">
                        {customChar ? (
                          <img
                            src={customChar.avatarUrl}
                            alt={characterInfo.friendlyName}
                            className="w-10 h-10 rounded-full border-2 border-border"
                          />
                        ) : (
                          <CharacterAvatar
                            characterId={characterInfo.characterId}
                            fallbackSrc={characterInfo.avatar}
                            alt={characterInfo.friendlyName}
                            fallbackText={characterInfo.friendlyName[0]}
                            className="w-10 h-10 border-2 border-border"
                          />
                        )}
                      </div>

                      {/* Session Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-foreground truncate">
                            {characterInfo.friendlyName}
                          </span>
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            {formatDistanceToNow(new Date(session.createdAt), {
                              addSuffix: true,
                            })}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 break-words">
                          {session.preview || "New conversation"}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span>{session.messageCount} messages</span>
                        </div>
                      </div>

                      {/* Delete Button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 flex-shrink-0"
                        onClick={(e) => handleDeleteSession(session._id, e)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </Card>
                );
              })}

              {sessions?.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-8">
                  No sessions yet. Start a new chat!
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Footer - Fixed at bottom */}
      <div className="flex-shrink-0 p-4 border-t bg-background space-y-2">
        <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/30">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.email}
            </p>
          </div>
        </div>
        <Button variant="outline" className="w-full" onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
