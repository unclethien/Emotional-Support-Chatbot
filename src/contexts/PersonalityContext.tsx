import { useState, useEffect, type ReactNode } from "react";
import type { Persona } from "../types";
import { PersonalityContext } from "@/contexts/personality-context";

export function PersonalityProvider({ children }: { children: ReactNode }) {
  const [customEnabled, setCustomEnabled] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<Persona>("default");

  useEffect(() => {
    const saved = localStorage.getItem("customPersonalityEnabled");
    setCustomEnabled(saved === "true");

    const savedPersona = localStorage.getItem("selectedPersona");
    if (savedPersona && saved === "true") {
      setSelectedPersona(savedPersona as Persona);
    }
  }, []);

  const toggleCustom = (enabled: boolean) => {
    setCustomEnabled(enabled);
    localStorage.setItem("customPersonalityEnabled", String(enabled));
    if (!enabled) {
      setSelectedPersona("default");
      localStorage.setItem("selectedPersona", "default");
    }
  };

  const setPersona = (persona: Persona) => {
    setSelectedPersona(persona);
    localStorage.setItem("selectedPersona", persona);
  };

  return (
    <PersonalityContext.Provider
      value={{ customEnabled, selectedPersona, toggleCustom, setPersona }}
    >
      {children}
    </PersonalityContext.Provider>
  );
}

export default PersonalityProvider;
