import { DateTime } from "luxon";
import type { Temple, Program } from "./schema";
import { pacific } from "./calendar";
// Design fixtures only. IDs match the service inventory in PR #19.
// Replace site assignments and terms together once temple staff approve them.
const temples = [
  {
    id: "la-mancha",
    hours: "8 AM – 8 PM",
    arti: ["08:30", "18:30"],
    name: "Hari Om Radha Krishna Temple",
    area: "Sacramento · La Mancha Way",
    address: "7778 La Mancha Way, Sacramento, CA 95823",
  },
  {
    id: "williams",
    hours: "9 AM – 7 PM",
    arti: ["09:30", "18:00"],
    name: "Atul Bal Ashram Surya Temple",
    area: "Williams · 7th Street",
    address: "169 7th Street, Williams, CA 95987",
  },
  {
    id: "rio-linda",
    hours: "8 AM – 7 PM",
    arti: ["08:30", "18:00"],
    name: "Jai Shiv Shakti Temple",
    area: "Sacramento · Rio Linda Blvd",
    address: "3225 Rio Linda Blvd, Sacramento, CA 95838",
  },
] as const;

// Local California time, HH:mm.
const programs: {
  weekday: number;
  firstOnly?: boolean;
  name: string;
  start: string;
  sites: Temple["id"][];
}[] = [
  {
    weekday: 0,
    name: "Maha Kasht Nivaaran Yagna",
    start: "10:00",
    sites: ["la-mancha", "williams"],
  },
  {
    weekday: 1,
    name: "Rudra Abhishekem",
    start: "18:30",
    sites: ["la-mancha", "rio-linda"],
  },
  {
    weekday: 2,
    name: "Hanuman Chalisa & Rama Katha",
    start: "18:30",
    sites: ["la-mancha", "williams"],
  },
  {
    weekday: 4,
    name: "Guru Bhajans",
    start: "18:30",
    sites: ["la-mancha", "rio-linda"],
  },
  {
    weekday: 5,
    firstOnly: true,
    name: "Mata Jagran & Kaal Bhairav Pooja",
    start: "18:30",
    sites: ["la-mancha"],
  },
  {
    weekday: 6,
    name: "Sani Puja",
    start: "10:00",
    sites: ["la-mancha", "williams", "rio-linda"],
  },
];

export function initialSchedule(): Temple[] {
  return temples.map(({ arti, ...site }) => {
    const offerings: Program[] = programs
      .filter((p) => p.sites.includes(site.id))
      .map((p) => ({
        name: p.name,
        weekday: p.weekday,
        week: 1,
        skip: [],
        repeat: p.firstOnly ? "monthly" : "weekly",
        start: p.start,
        end: p.firstOnly ? "00:00" : p.start === "10:00" ? "11:00" : "19:00",
      }));
    for (const start of arti) {
      offerings.push({
        name: "Arti",
        weekday: 0,
        week: 1,
        skip: [],
        repeat: "daily",
        start,
        end: DateTime.fromISO(start, { zone: "UTC" })
          .plus({ minutes: 30 })
          .toFormat("HH:mm"),
      });
    }
    return {
      ...site,
      phone: "(916) 689-5000",
      programs: offerings,
      closures: [],
      // Set the example once, when the local preview is first initialized.
      events:
        site.id === "la-mancha"
          ? [
              {
                date: pacific().plus({ days: 9 }).toISODate()!,
                name: "Evening of a Thousand Lamps",
                start: "17:30",
                end: "20:00",
                flyer: true,
                description:
                  "Join us in the courtyard for an evening of diya lighting, devotional songs and a shared meal. Families are welcome.",
              },
            ]
          : [],
    };
  });
}
