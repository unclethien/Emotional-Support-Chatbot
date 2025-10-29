import type { PersonalityOption, Persona } from "../types";

export const PERSONALITIES: PersonalityOption[] = [
  {
    id: "default",
    avatar: "/characters/Kaito.jpg", // Fallback
    characterId: "kaito", // Convex storage ID
    name: "Balanced & Thoughtful",
    friendlyName: "Kaito",
    description:
      "Calm, observant, and emotionally intelligent. Like a mentor who balances logic with empathy — steady and grounded",
  },
  {
    id: "friendly",
    avatar: "/characters/Haruto.jpg",
    characterId: "haruto",
    name: "Warm & Empathetic",
    friendlyName: "Haruto",
    description:
      "Warm, optimistic, and emotionally expressive. The friend who makes you feel seen and valued, even when you're struggling",
  },
  {
    id: "calm",
    avatar: "/characters/Hinami.jpg",
    characterId: "hinami",
    name: "Mindful & Peaceful",
    friendlyName: "Hinami",
    description:
      "Gentle, reflective, and deeply present. Creates a peaceful space where you can slow down and explore your feelings",
  },
  {
    id: "motivational",
    avatar: "/characters/Riku.jpg",
    characterId: "riku",
    name: "Uplifting & Energetic",
    friendlyName: "Riku",
    description: "Determined, energetic, and unshakably positive. The coach who helps you recognize your strength and potential",
  },
];

export function getPersonalityInfo(persona: Persona): PersonalityOption {
  return PERSONALITIES.find((p) => p.id === persona) || PERSONALITIES[0];
}
