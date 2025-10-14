import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { usePersonality } from "@/hooks/usePersonality";
import type { PersonalityOption } from "../types";

const personalities: PersonalityOption[] = [
  {
    id: "friendly",
    emoji: "🤗",
    name: "Friendly and Supportive",
    description:
      "A warm companion who listens with empathy and offers gentle guidance",
  },
  {
    id: "calm",
    emoji: "🧘",
    name: "Calm and Reflective",
    description: "A mindful presence that creates space for self-discovery",
  },
  {
    id: "motivational",
    emoji: "⚡",
    name: "Energetic and Motivational",
    description: "An uplifting guide who helps you recognize your strengths",
  },
];

export default function PersonalityOptions() {
  const { customEnabled, selectedPersona, setPersona } = usePersonality();

  if (!customEnabled) return null;

  return (
    <div className="p-4 space-y-3 border-b">
      <h3 className="text-sm font-medium mb-3">Choose Your Companion</h3>

      <RadioGroup value={selectedPersona} onValueChange={setPersona}>
        {personalities.map((persona) => (
          <Card
            key={persona.id}
            className={`cursor-pointer transition-all hover:border-primary ${
              selectedPersona === persona.id
                ? "border-primary bg-primary/5"
                : ""
            }`}
            onClick={() => setPersona(persona.id)}
          >
            <div className="flex items-start gap-3 p-3">
              <RadioGroupItem value={persona.id} id={persona.id} />
              <div className="flex-1">
                <label
                  htmlFor={persona.id}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <span className="text-xl">{persona.emoji}</span>
                  <span className="font-medium text-sm">{persona.name}</span>
                </label>
                <p className="text-xs text-muted-foreground mt-1">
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
