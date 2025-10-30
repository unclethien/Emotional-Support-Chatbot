import type { PersonalityOption, Persona } from "../types";

export const PERSONALITIES: PersonalityOption[] = [
  {
    id: "default",
    avatar: "/characters/Ellio.jpg", // Fallback
    characterId: "ellio", // Convex storage ID
    name: "Your Supportive Companion",
    friendlyName: "Ellio",
    description:
      "A warm, empathetic companion who provides thoughtful emotional support. Ellio balances understanding with gentle guidance to help you navigate your feelings.",
  },
];

export function getPersonalityInfo(
  persona: Persona | string,
  customCharacter?: {
    characterId: string;
    friendlyName: string;
    description: string;
    avatarUrl: string;
  }
): PersonalityOption {
  // Check if it's a custom character
  if (persona.startsWith("custom_") && customCharacter) {
    return {
      id: customCharacter.characterId,
      avatar: customCharacter.avatarUrl,
      characterId: customCharacter.characterId,
      name: "Custom Character",
      friendlyName: customCharacter.friendlyName,
      description: customCharacter.description,
      isCustom: true,
    };
  }

  // Return predefined personality
  return PERSONALITIES.find((p) => p.id === persona) || PERSONALITIES[0];
}
