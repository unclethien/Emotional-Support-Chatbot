import { usePersonality } from "@/hooks/usePersonality";
import { getPersonalityInfo } from "@/lib/personalities";

export default function TypingIndicator() {
  const { selectedPersona } = usePersonality();
  const currentPersonality = getPersonalityInfo(selectedPersona);

  return (
    <div className="flex items-start gap-3 mb-5">
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white border-2 border-primary/20 flex items-center justify-center shadow-md">
        <span className="text-lg">{currentPersonality.emoji}</span>
      </div>
      <div className="flex items-center gap-1 bg-white border border-border px-4 py-3 rounded-2xl rounded-tl-md shadow-sm">
        <div
          className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"
          style={{ animationDelay: "0ms" }}
        />
        <div
          className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"
          style={{ animationDelay: "140ms" }}
        />
        <div
          className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"
          style={{ animationDelay: "280ms" }}
        />
      </div>
    </div>
  );
}
