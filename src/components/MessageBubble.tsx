import type { Message } from "../types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { usePersonality } from "@/hooks/usePersonality";
import { getPersonalityInfo } from "@/lib/personalities";

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const { selectedPersona } = usePersonality();
  const currentPersonality = getPersonalityInfo(selectedPersona);
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isUser = message.role === "user";

  return (
    <div
      className={`flex items-start gap-3 mb-5 ${isUser ? "flex-row-reverse" : ""}`}
    >
      {/* Avatar */}
      {isUser ? (
        <div
          className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-md bg-primary text-primary-foreground"
          aria-hidden
        >
          <span className="text-lg">🙂</span>
        </div>
      ) : (
        <Avatar className="flex-shrink-0 w-10 h-10 border-2 border-primary/20 shadow-md">
          <AvatarImage
            src={currentPersonality.avatar}
            alt={currentPersonality.friendlyName}
            className="object-cover"
          />
          <AvatarFallback className="text-lg bg-white">
            {currentPersonality.friendlyName[0]}
          </AvatarFallback>
        </Avatar>
      )}

      {/* Message Content */}
      <div
        className={`flex flex-col ${isUser ? "items-end" : "items-start"} max-w-[75%]`}
      >
        <Card
          className={
            isUser
              ? "px-4 py-3 rounded-2xl rounded-tr-md bg-primary text-primary-foreground shadow-sm border-0"
              : "px-4 py-3 rounded-2xl rounded-tl-md bg-white shadow-sm border border-border"
          }
        >
          <p className="text-[15px] leading-6 whitespace-pre-wrap break-words">
            {message.content}
          </p>
        </Card>

        {/* Timestamp and Actions */}
        <div
          className={`flex items-center gap-2 mt-1 px-1 ${isUser ? "flex-row-reverse" : ""}`}
        >
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(message.createdAt), {
              addSuffix: true,
            })}
          </span>

          {!isUser && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 cursor-pointer hover:bg-primary/10 transition-colors"
              onClick={copyToClipboard}
              aria-label="Copy message"
              title="Copy message"
            >
              {copied ? (
                <Check className="h-3 w-3 text-green-500" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
