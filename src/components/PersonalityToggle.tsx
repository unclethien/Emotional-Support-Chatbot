import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { usePersonality } from "@/hooks/usePersonality";

export default function PersonalityToggle() {
  const { customEnabled, toggleCustom } = usePersonality();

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
        <Card className="p-3 bg-muted/50">
          <div className="flex items-center gap-2">
            <span>🤖</span>
            <span className="text-sm font-medium">Default Assistant</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Balanced and professional companion
          </p>
        </Card>
      )}
    </div>
  );
}
