import { DateTime } from "luxon";
import type { Closure, Festival, Program, Temple } from "./schema";

export const zone = "America/Los_Angeles";
export const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export const weeks = ["First", "Second", "Third", "Fourth", "Fifth"];
export const pacific = (millis = Date.now()) =>
  DateTime.fromMillis(millis, { zone, locale: "en-US" });
export const localDay = (date: string) =>
  DateTime.fromISO(date, { zone, locale: "en-US" });
export const dateLabel = (date: string) =>
  localDay(date).toFormat("ccc, LLL d, yyyy");
export const phoneLink = (site: Temple) =>
  "tel:+1" + site.phone.replace(/\D/g, "").slice(-10);
export const directions = (site: Temple) =>
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(site.address);

export function timeLabel(time: string) {
  const [hour, minute] = time.split(":");
  return (
    (Number(hour) % 12 || 12) +
    (minute === "00" ? "" : ":" + minute) +
    (Number(hour) < 12 ? " AM" : " PM")
  );
}

export function timeRange({ start, end }: Pick<Program, "start" | "end">) {
  return (
    timeLabel(start) +
    " – " +
    (end === "00:00"
      ? "midnight"
      : timeLabel(end) + (end < start ? " next day" : ""))
  );
}

export function recurrence(item: Program) {
  if (item.repeat === "daily") return "Daily";
  return (
    (item.repeat === "monthly" ? weeks[item.week - 1] + " " : "") +
    days[item.weekday]
  );
}

export function occurs(item: Program, day: DateTime) {
  if (item.repeat === "daily") return true;
  return (
    day.weekday % 7 === item.weekday &&
    (item.repeat !== "monthly" || Math.ceil(day.day / 7) === item.week)
  );
}

// A missing spring hour is skipped. A repeated hour runs once, on its first occurrence.
function wallTime(day: DateTime, clock: string) {
  const [hour, minute] = clock.split(":").map(Number);
  const value = day.startOf("day").set({ hour, minute });
  if (value.hour !== hour || value.minute !== minute) return null;
  return value
    .getPossibleOffsets()
    .sort((a, b) => a.toMillis() - b.toMillis())[0];
}

export function interval(day: DateTime, item: Pick<Program, "start" | "end">) {
  const start = wallTime(day, item.start);
  const end = wallTime(
    item.end < item.start ? day.plus({ days: 1 }) : day,
    item.end,
  );
  return start && end && end > start ? { start, end } : null;
}

export function eventHasEnded(event: Festival, now: DateTime) {
  const times = interval(localDay(event.date), event);
  return !times || times.end <= now;
}

export function closureOn(site: Temple, day: DateTime): Closure | undefined {
  return site.closures.find((c) => c.date === day.toISODate());
}

export function currentEvents(site: Temple, now: DateTime) {
  return site.events
    .filter(
      (item) =>
        !eventHasEnded(item, now) && !closureOn(site, localDay(item.date)),
    )
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
}

export function nextProgram(site: Temple, now: DateTime) {
  const event = currentEvents(site, now).find(
    (item) =>
      interval(localDay(item.date), item)!.start >= now.startOf("minute"),
  );
  let next = event && {
    name: event.name,
    start: interval(localDay(event.date), event)!.start,
  };
  // Walk calendar days, never 24-hour increments. Monthly programs may skip a month.
  for (let i = 0; i < 93 && site.programs.length; i++) {
    const day = now.startOf("day").plus({ days: i });
    if (next && day > next.start) break;
    if (closureOn(site, day)) continue;
    for (const item of site.programs) {
      if (!occurs(item, day) || item.skip.includes(day.toISODate()!)) continue;
      const times = interval(day, item);
      if (!times || times.start < now.startOf("minute")) continue;
      if (!next || times.start < next.start)
        next = { name: item.name, start: times.start };
    }
  }
  if (!next) return "Contact the temple";
  const when = next.start.hasSame(now, "day")
    ? "today"
    : next.start.hasSame(now.plus({ days: 1 }), "day")
      ? "tomorrow"
      : next.start.toFormat("ccc, LLL d");
  return (
    next.name + " · " + timeLabel(next.start.toFormat("HH:mm")) + " " + when
  );
}
