"use client";

import { ChevronDown, MapPin } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { temples, type Temple } from "./preview";

const Selection = createContext<{
  temple: Temple;
  selectTemple: (temple: Temple) => void;
} | null>(null);

export function TempleProvider({ children }: { children: ReactNode }) {
  const [temple, selectTemple] = useState<Temple>(temples[0]);
  return (
    <Selection.Provider value={{ temple, selectTemple }}>
      {children}
    </Selection.Provider>
  );
}

export function useTemple() {
  const selection = useContext(Selection);
  if (!selection) throw new Error("Missing TempleProvider");
  return selection;
}

export function TemplePicker() {
  const { temple, selectTemple } = useTemple();
  return (
    <label className="temple-picker">
      <MapPin size={17} />
      <span aria-hidden="true">{temple.area}</span>
      <ChevronDown size={16} />
      <select
        aria-label="Choose a temple"
        value={temple.id}
        onChange={(event) => selectTemple(temples[event.target.selectedIndex])}
      >
        {temples.map((site) => (
          <option value={site.id} key={site.id}>
            {site.area} — {site.name}
          </option>
        ))}
      </select>
    </label>
  );
}
