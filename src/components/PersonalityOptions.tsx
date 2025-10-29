import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { usePersonality } from "@/hooks/usePersonality";
import { PERSONALITIES } from "@/lib/personalities";

export default function PersonalityOptions() {
  const { customEnabled, selectedPersona, setPersona } = usePersonality();

  if (!customEnabled) return null;

  return (
    <div className="p-4 space-y-3 border-b bg-gradient-to-b from-secondary/20 to-background">
      <h3 className="text-base font-semibold mb-4 text-foreground">
        Choose Your Companion
      </h3>

      <RadioGroup value={selectedPersona} onValueChange={setPersona}>
        {PERSONALITIES.map((persona) => (
          <Card
            key={persona.id}
            className={`cursor-pointer transition-all duration-200 hover:shadow-md hover:border-primary/60 ${
              selectedPersona === persona.id
                ? "border-2 border-primary bg-primary/10 shadow-md"
                : "border border-border hover:bg-primary/5"
            }`}
            onClick={() => setPersona(persona.id)}
          >
            <div className="flex items-start gap-3 p-4">
              <RadioGroupItem
                value={persona.id}
                id={persona.id}
                className="mt-1"
              />
              <Avatar className="w-16 h-16 flex-shrink-0 border-2 border-border">
                <AvatarImage
                  src={persona.avatar}
                  alt={persona.friendlyName}
                  className="object-cover"
                />
                <AvatarFallback className="text-2xl">
                  {persona.friendlyName[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <label htmlFor={persona.id} className="cursor-pointer block">
                  <div className="flex flex-col gap-0.5 mb-2">
                    <span className="font-bold text-base text-foreground">
                      {persona.friendlyName}
                    </span>
                    <span className="text-xs font-medium text-primary">
                      {persona.name}
                    </span>
                  </div>
                </label>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {persona.description}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </RadioGroup>
    </div>
  );
}
