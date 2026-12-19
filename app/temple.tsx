"use client";

import {
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { closureOn, directions, pacific, phoneLink } from "./calendar";
import type { Temple } from "./schema";

const Selection = createContext<{
  temple: Temple;
  temples: Temple[];
  now: ReturnType<typeof pacific>;
  selectTemple: (temple: Temple) => void;
} | null>(null);

export function TempleProvider({
  children,
  sites,
  initialId,
  timestamp,
}: {
  children: ReactNode;
  sites: Temple[];
  initialId?: string;
  timestamp: number;
}) {
  const [id, setId] = useState(initialId);
  const temple = sites.find((t) => t.id === id) || sites[0];
  const [tick, setTick] = useState(timestamp);
  useEffect(() => {
    const update = () => setTick(Date.now());
    update();
    const timer = window.setInterval(update, 15_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return (
    <Selection.Provider
      value={{
        temple,
        temples: sites,
        selectTemple: (t) => setId(t.id),
        now: pacific(tick),
      }}
    >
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
  const { temple, temples, selectTemple } = useTemple();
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
          href={phoneLink(temple)}
          aria-label={"Call temple office at " + temple.phone}
        >
          <Phone size={16} /> <span>{temple.phone}</span>
        </a>
      </div>
    </div>
  );
}

export function Locations() {
  const { temple, temples, selectTemple, now } = useTemple();
  return (
    <section id="visit">
      <div className="wrap glass">
        <div className="visit-heading">
          <h2>Plan a visit</h2>
          <a className="link" href={phoneLink(temple)}>
            <Phone size={18} />
            Call {temple.phone}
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
                  {closureOn(site, now)
                    ? "Closed today"
                    : "Daily " + site.hours}
                </span>
              </div>
              <div className="location-links">
                <a
                  className="directions"
                  href={"/locations/" + site.id}
                  aria-label={"Schedule for " + site.name}
                >
                  Schedule <ArrowUpRight size={18} />
                </a>
                <a
                  className="directions"
                  href={directions(site)}
                  aria-label={"Directions to " + site.name}
                >
                  Directions <ArrowUpRight size={20} />
                </a>
              </div>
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
