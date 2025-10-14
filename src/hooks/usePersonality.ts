import { useContext } from "react";
import { PersonalityContext } from "../contexts/personality-context";

export function usePersonality() {
  const context = useContext(PersonalityContext);
  if (context === undefined) {
    throw new Error("usePersonality must be used within a PersonalityProvider");
  }
  return context;
}
