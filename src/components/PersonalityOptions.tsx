import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { CharacterAvatar } from "@/components/CharacterAvatar";
import { usePersonality } from "@/hooks/usePersonality";
import { PERSONALITIES } from "@/lib/personalities";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import CreateCustomCharacter from "./CreateCustomCharacter";
import { Sparkles, Trash2 } from "lucide-react";
import { useMutation } from "convex/react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function PersonalityOptions() {
  const { customEnabled, selectedPersona, setPersona } = usePersonality();
  const customCharacters = useQuery(api.customCharacters.getCustomCharacters) ?? [];
  const deleteCustomCharacter = useMutation(
    api.customCharacters.deleteCustomCharacter
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (!customEnabled) return null;

  const handleDelete = async (
    e: React.MouseEvent,
    characterId: string
  ) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this character?")) {
      setDeletingId(characterId);
      try {
        await deleteCustomCharacter({ characterId });
        // If the deleted character was selected, switch to default
        if (selectedPersona === characterId) {
          setPersona("default");
        }
      } catch (error) {
        console.error("Error deleting character:", error);
        alert("Failed to delete character");
      } finally {
        setDeletingId(null);
      }
    }
  };

  return (
    <div className="p-4 space-y-3 border-b bg-gradient-to-b from-secondary/20 to-background">
      <h3 className="text-base font-semibold mb-4 text-foreground">
        Choose Your Companion
      </h3>

      <RadioGroup value={selectedPersona} onValueChange={setPersona}>
        {/* Default Personalities */}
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
              <CharacterAvatar
                characterId={persona.characterId}
                fallbackSrc={persona.avatar}
                alt={persona.friendlyName}
                fallbackText={persona.friendlyName[0]}
                className="w-16 h-16 flex-shrink-0 border-2 border-border"
              />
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

        {/* Custom Characters */}
        {customCharacters && customCharacters.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 px-1">
              <Sparkles className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold text-foreground">
                Your Custom Characters
              </h4>
            </div>
            {customCharacters.map((character) => (
              <Card
                key={character.characterId}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md hover:border-primary/60 ${
                  selectedPersona === character.characterId
                    ? "border-2 border-primary bg-primary/10 shadow-md"
                    : "border border-border hover:bg-primary/5"
                }`}
                onClick={() => setPersona(character.characterId)}
              >
                <div className="flex items-start gap-3 p-4">
                  <RadioGroupItem
                    value={character.characterId}
                    id={character.characterId}
                    className="mt-1"
                  />
                  <img
                    src={character.avatarUrl}
                    alt={character.friendlyName}
                    className="w-16 h-16 flex-shrink-0 border-2 border-border rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor={character.characterId}
                      className="cursor-pointer block"
                    >
                      <div className="flex flex-col gap-0.5 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-base text-foreground">
                            {character.friendlyName}
                          </span>
                          <Sparkles className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-xs font-medium text-primary">
                          Custom Character
                        </span>
                      </div>
                    </label>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {character.description}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="flex-shrink-0 h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={(e) => handleDelete(e, character.characterId)}
                    disabled={deletingId === character.characterId}
                    aria-label="Delete character"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </RadioGroup>

      {/* Create New Character Button */}
      <div className="pt-2">
        <CreateCustomCharacter />
      </div>
    </div>
  );
}
