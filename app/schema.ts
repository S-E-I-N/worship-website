import { z } from "zod";

const label = z.string().trim().min(1).max(90);
const date = z.iso.date();
const interval = {
  start: z.iso.time({ precision: -1 }),
  end: z.iso.time({ precision: -1 }),
};
export const siteIds = ["la-mancha", "williams", "rio-linda"] as const;

const program = z.object({
  name: label,
  ...interval,
  repeat: z.enum(["daily", "weekly", "monthly"]),
  weekday: z.number().int().min(0).max(6),
  week: z.number().int().min(1).max(5),
  skip: z.array(date).max(120),
});
const event = z.object({
  name: label,
  date,
  ...interval,
  description: z.string().trim().max(500),
  flyer: z.boolean(),
});
const closure = z.object({ name: label, date, blockAppointments: z.boolean() });

export const templeSchema = z
  .object({
    id: z.enum(siteIds),
    name: label,
    area: z.string().trim().min(1).max(35),
    hours: label,
    address: z.string().trim().min(1).max(160),
    phone: z
      .string()
      .trim()
      .max(24)
      .regex(/^[+() .0-9-]+$/)
      .refine(
        (s) => /^1?\d{10}$/.test(s.replace(/\D/g, "")),
        "Enter a US telephone number.",
      ),
    programs: z.array(program).max(80),
    events: z.array(event).max(250),
    closures: z.array(closure).max(250),
  })
  .refine(
    (t) => new Set(t.closures.map((c) => c.date)).size === t.closures.length,
    "Use one closure per date.",
  );

export type Temple = z.infer<typeof templeSchema>;
export type Program = z.infer<typeof program>;
export type Festival = z.infer<typeof event>;
export type Closure = z.infer<typeof closure>;
export type Edition = {
  published: Temple[];
  draft: Temple[] | null;
  revision: number;
};
