import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { CharacterAvatar } from "@/components/CharacterAvatar";
import { usePersonality } from "@/hooks/usePersonality";
import { PERSONALITIES } from "@/lib/personalities";

export default function PersonalityToggle() {
  const { customEnabled, toggleCustom } = usePersonality();
  const defaultPersonality = PERSONALITIES[0]; // Kaito

  return (
    <div className="space-y-4 p-4 border-b">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎨</span>
          <label className="text-sm font-medium">Custom Personalities</label>
        </div>
        <Switch checked={customEnabled} onCheckedChange={toggleCustom} />
      </div>

      {/* Default personality display when OFF */}
      {!customEnabled && (
        <Card className="p-4 bg-muted/50">
          <div className="flex items-start gap-3">
            <CharacterAvatar
              characterId={defaultPersonality.characterId}
              fallbackSrc={defaultPersonality.avatar}
              alt={defaultPersonality.friendlyName}
              fallbackText={defaultPersonality.friendlyName[0]}
              className="w-12 h-12 flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-sm font-semibold">{defaultPersonality.friendlyName}</span>
                <span className="text-xs text-muted-foreground">({defaultPersonality.name})</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your calm, balanced companion — balancing logic with empathy to help you think clearly
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
