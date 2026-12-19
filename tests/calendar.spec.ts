import { test, expect } from "@playwright/test";
import {
  currentEvents,
  eventHasEnded,
  interval,
  localDay,
  nextProgram,
  occurs,
} from "../app/calendar";
import { initialSchedule } from "../app/seed";
import { templeSchema } from "../app/schema";

test("A monthly program runs on first Fridays, including the seventh, and skips a holiday", () => {
  const temple = initialSchedule()[0];
  const friday = temple.programs.find((p) => p.repeat === "monthly")!;
  expect(occurs(friday, localDay("2026-08-07"))).toBe(true);
  expect(occurs(friday, localDay("2026-08-14"))).toBe(false);
  expect(occurs(friday, localDay("2027-01-01"))).toBe(true);
  friday.skip.push("2027-01-01");
  temple.events = [];
  const before = localDay("2027-01-01").set({ hour: 15 });
  expect(nextProgram(temple, before)).toBe("Arti · 6:30 PM today");
  temple.closures = [
    { date: "2027-01-01", name: "Holiday", blockAppointments: false },
  ];
  expect(nextProgram(temple, before)).toBe("Arti · 8:30 AM tomorrow");
  expect(
    nextProgram(temple, localDay("2027-02-05").set({ hour: 15 })),
  ).toContain("Mata Jagran");
});

test("A midnight end belongs to the next local date, even across years", () => {
  const site = initialSchedule()[0];
  const event = {
    ...site.events[0],
    date: "2026-12-31",
    start: "21:30",
    end: "00:00",
  };
  site.events = [event];
  const midnight = localDay("2027-01-01");
  expect(currentEvents(site, midnight.minus({ seconds: 1 }))).toHaveLength(1);
  expect(currentEvents(site, midnight)).toHaveLength(0);
  expect(eventHasEnded(event, midnight)).toBe(true);
});

test("Spring gap and fall repeat use Pacific wall times", () => {
  const morning = { start: "08:30", end: "09:00" };
  const hour = (date: string) =>
    interval(localDay(date), morning)!.start.toUTC().hour;
  expect(
    ["2026-03-07", "2026-03-08", "2026-10-31", "2026-11-01"].map(hour),
  ).toEqual([16, 15, 15, 16]);
  expect(
    interval(localDay("2026-03-08"), { start: "02:30", end: "03:00" }),
  ).toBeNull();
  const repeat = interval(localDay("2026-11-01"), {
    start: "01:30",
    end: "02:30",
  })!;
  expect(repeat.start.toUTC().hour).toBe(8);
  expect(repeat.end.diff(repeat.start, "minutes").minutes).toBe(120);
});

test("Reject invalid public fields and duplicate closures", () => {
  const site = initialSchedule()[0];
  expect(templeSchema.safeParse(site).success).toBe(true);
  expect(templeSchema.safeParse({ ...site, phone: "123" }).success).toBe(false);
  const closure = {
    date: "2026-12-24",
    name: "Holiday",
    blockAppointments: true,
  };
  expect(
    templeSchema.safeParse({ ...site, closures: [closure, closure] }).success,
  ).toBe(false);
});
