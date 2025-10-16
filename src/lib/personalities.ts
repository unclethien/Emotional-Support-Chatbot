import type { PersonalityOption, Persona } from "../types";

export const PERSONALITIES: PersonalityOption[] = [
  {
    id: "default",
    emoji: "🧠",
    name: "Balanced & Thoughtful",
    friendlyName: "Ello",
    description:
      "A kind, thoughtful guide with emotional logic — balanced and neutral",
  },
  {
    id: "friendly",
    emoji: "☀️",
    name: "Warm & Empathetic",
    friendlyName: "Sunny",
    description:
      "A warm companion who listens with empathy and offers gentle guidance",
  },
  {
    id: "calm",
    emoji: "🌿",
    name: "Mindful & Peaceful",
    friendlyName: "Luma",
    description:
      "A soft, soothing presence that creates space for self-discovery",
  },
  {
    id: "motivational",
    emoji: "🔥",
    name: "Uplifting & Energetic",
    friendlyName: "Vee",
    description: "An energetic guide who helps you recognize your strengths",
  },
];

export function getPersonalityInfo(persona: Persona): PersonalityOption {
  return PERSONALITIES.find((p) => p.id === persona) || PERSONALITIES[0];
}
