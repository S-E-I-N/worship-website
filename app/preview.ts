// Design fixtures only. IDs match the service inventory in PR #19.
// Replace site assignments and terms together once temple staff approve them.
export const temples = [
  {
    id: "la-mancha",
    name: "Hari Om Radha Krishna Temple",
    area: "Sacramento · La Mancha Way",
    address: "7778 La Mancha Way, Sacramento, CA 95823",
  },
  {
    id: "williams",
    name: "Atul Bal Ashram Surya Temple",
    area: "Williams · 7th Street",
    address: "169 7th Street, Williams, CA 95987",
  },
  {
    id: "rio-linda",
    name: "Jai Shiv Shakti Temple",
    area: "Sacramento · Rio Linda Blvd",
    address: "3225 Rio Linda Blvd, Sacramento, CA 95838",
  },
] as const;

export type Temple = (typeof temples)[number];
export const office = { phone: "(916) 689-5000", href: "tel:+19166895000" };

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
