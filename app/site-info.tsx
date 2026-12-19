"use client";

import { ArrowUpRight, Clock3, Phone } from "lucide-react";
import { closureOn, directions, phoneLink } from "./calendar";
import { useTemple } from "./temple";
import type { Temple } from "./schema";

export function SiteInfo({ site }: { site: Temple }) {
  const { now } = useTemple();
  const closure = closureOn(site, now);
  return (
    <div className="site-info">
      <div className="wrap glass">
        <span className="place-name">{site.area}</span>
        <h1>{site.name}</h1>
        <p>{site.address}</p>
        <div className="site-hours">
          <Clock3 size={18} />{" "}
          {closure
            ? "Closed today · " + closure.name
            : "Daily " + site.hours + " · Placeholder hours"}
        </div>
        <div className="actions">
          <a className="pill" href={directions(site)}>
            Directions <ArrowUpRight size={18} />
          </a>
          <a className="pill outline" href={phoneLink(site)}>
            <Phone size={16} /> {site.phone}
          </a>
        </div>
      </div>
    </div>
  );
}
