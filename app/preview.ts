// Design fixtures only. IDs match the service inventory in PR #19.
// Replace site assignments and terms together once temple staff approve them.
export const temples = [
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

export type Temple = (typeof temples)[number];
export const office = { phone: "(916) 689-5000", href: "tel:+19166895000" };

export function directions(temple: Temple) {
  return (
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(temple.address)
  );
}

// Local California time, HH:mm.
export const programs: {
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

export const sampleTimes = ["10:00 AM", "1:30 PM", "4:00 PM"];

export type Service = {
  id: string;
  name: string;
  sites: Temple["id"][];
  minutes: number;
  provider: string;
  preparation: string;
  fee: { base: number; supplies: number } | null;
  approval: boolean;
};

export const services: Service[] = [
  {
    id: "S17",
    name: "Personal puja",
    sites: ["la-mancha", "williams", "rio-linda"],
    minutes: 45,
    provider: "Temple priest",
    preparation: "Bring the names of the people you wish to include in prayer.",
    fee: { base: 60, supplies: 15 },
    approval: false,
  },
  {
    id: "S03",
    name: "Astrology consultation",
    sites: ["la-mancha", "rio-linda"],
    minutes: 30,
    provider: "Astrologer",
    preparation: "Bring your birth date, time and place if you know them.",
    fee: { base: 45, supplies: 0 },
    approval: false,
  },
  {
    id: "S15",
    name: "Spiritual counseling",
    sites: ["la-mancha", "williams", "rio-linda"],
    minutes: 30,
    provider: "Spiritual advisor",
    preparation: "Bring any questions you would like to discuss in private.",
    fee: { base: 0, supplies: 0 },
    approval: false,
  },
  {
    id: "S11",
    name: "Wedding ceremony",
    sites: ["la-mancha", "williams"],
    minutes: 90,
    provider: "Temple priest",
    preparation: "Share your preferred date and the number of guests.",
    fee: { base: 300, supplies: 50 },
    approval: true,
  },
  {
    id: "S06",
    name: "Vastu consultation",
    sites: ["williams", "rio-linda"],
    minutes: 60,
    provider: "Vastu advisor",
    preparation: "Bring a floor plan with the main entrance marked.",
    fee: null,
    approval: true,
  },
];

export function priceLabel({ fee }: Service) {
  if (!fee) return "Ask for fee";
  const total = fee.base + fee.supplies;
  return total === 0 ? "Free" : "$" + total;
}
