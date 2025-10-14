import { createContext } from "react";
import type { Persona } from "../types";

export interface PersonalityContextType {
  customEnabled: boolean;
  selectedPersona: Persona;
  toggleCustom: (enabled: boolean) => void;
  setPersona: (persona: Persona) => void;
}

export const PersonalityContext = createContext<
  PersonalityContextType | undefined
>(undefined);
