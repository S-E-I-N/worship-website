"use client";

import {
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { directions, office, temples, type Temple } from "./preview";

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
      <select
        aria-label="Choose a temple"
        title={temple.name}
        value={temple.id}
        onChange={(event) => selectTemple(temples[event.target.selectedIndex])}
      >
        {temples.map((site) => (
          <option value={site.id} key={site.id}>
            {site.area}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}

export function TempleBar() {
  const { temple } = useTemple();
  return (
    <div className="temple-bar">
      <div className="wrap">
        <TemplePicker />
        <span className="site-name">{temple.name}</span>
        <a
          href={directions(temple)}
          aria-label={"Directions to " + temple.name}
        >
          <Navigation size={16} /> <span>Directions</span>
        </a>
        <a
          href={office.href}
          aria-label={"Call temple office at " + office.phone}
        >
          <Phone size={16} /> <span>{office.phone}</span>
        </a>
      </div>
    </div>
  );
}

export function Locations() {
  const { temple, selectTemple } = useTemple();
  return (
    <section id="visit">
      <div className="wrap">
        <div className="visit-heading">
          <h2>Plan a visit</h2>
          <a className="link" href={office.href}>
            <Phone size={18} />
            Call {office.phone}
          </a>
        </div>
        <p>
          Choose a temple to see its services and programs. Hours are
          placeholders.
        </p>
        <div role="radiogroup" aria-label="Selected temple">
          {temples.map((site) => (
            <div className="location" key={site.id}>
              <label>
                <input
                  type="radio"
                  name="temple"
                  checked={temple.id === site.id}
                  onChange={() => selectTemple(site)}
                />
                {site.name}
              </label>
              <div>
                {site.address}
                <span className="location-hours" data-assumed="">
                  Daily {site.hours}
                </span>
              </div>
              <a
                className="directions"
                href={directions(site)}
                aria-label={"Directions to " + site.name}
              >
                Directions <ArrowUpRight size={20} />
              </a>
            </div>
          ))}
        </div>
        <div className="visit-links">
          <a href="#services">View services</a>
          <a href="#programs">View programs</a>
        </div>
      </div>
    </section>
  );
}
