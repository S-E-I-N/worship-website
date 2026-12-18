"use client";

import { ArrowRight, Bell, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";
import { programs, type Temple } from "./preview";
import { TemplePicker, useTemple } from "./temple";

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const pacificClock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  weekday: "long",
  day: "numeric",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
});

function timeLabel(time: string) {
  const [hour, minutes] = time.split(":").map(Number);
  return (
    (hour % 12 || 12) +
    (minutes ? ":" + time.slice(3) : "") +
    (hour < 12 ? " AM" : " PM")
  );
}

function atTemple(temple: Temple) {
  return programs.filter((item) => item.sites.includes(temple.id));
}

function nextProgram(temple: Temple, now: Date) {
  const parts = Object.fromEntries(
    pacificClock.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  const today = atTemple(temple).filter(
    (item) =>
      days[item.weekday] === parts.weekday &&
      (!item.firstOnly || Number(parts.day) <= 7),
  );
  // At the same time as arti, feature the named gathering.
  const next = [
    ...today,
    ...temple.arti.map((start) => ({ start, name: "Arti" })),
  ]
    .filter((item) => item.start >= parts.hour + ":" + parts.minute)
    .sort((a, b) => a.start.localeCompare(b.start))[0];
  return next
    ? next.name + " · " + timeLabel(next.start) + " today"
    : "Arti · " + timeLabel(temple.arti[0]) + " tomorrow";
}

export function VisitSummary() {
  const { temple } = useTemple();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="visit-summary">
      <div className="daily-hours">
        <strong>
          <Clock3 size={17} /> Daily hours
        </strong>
        <span data-assumed="">{temple.hours}</span>
      </div>
      <a className="next-program" href="#programs">
        <strong>
          <Bell size={17} /> Next program <ArrowRight size={15} />
        </strong>
        <span data-assumed="">
          {now ? nextProgram(temple, now) : "View the schedule"}
        </span>
      </a>
      <p className="preview-note">Hours and programs are placeholders.</p>
    </div>
  );
}

export function Programs() {
  const { temple } = useTemple();
  return (
    <section id="programs" className="wrap split">
      <div>
        <h2>Programs &amp; events</h2>
        <TemplePicker />
        <p className="preview-note">
          This schedule uses placeholder times. All times are Pacific.
        </p>
      </div>
      <ul data-assumed="">
        <li>
          <b>Daily</b>
          <span>Arti</span>
          <span>{temple.arti.map(timeLabel).join(" & ")}</span>
        </li>
        {atTemple(temple).map((item) => (
          <li key={item.name}>
            <b>
              {item.firstOnly && "First "}
              {days[item.weekday]}
            </b>
            <span>{item.name}</span>
            <span>{timeLabel(item.start)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
