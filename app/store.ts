import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import type { Edition } from "./schema";
import { initialSchedule } from "./seed";

const folder =
  process.env.TEMPLE_DATA_DIR || join(process.cwd(), ".temple-preview");
const file = join(folder, "calendar.json");

// Visitor requests must also work on read-only hosts such as Netlify.
export function readEdition(): Edition {
  if (!existsSync(file))
    return { published: initialSchedule(), draft: null, revision: 0 };
  return JSON.parse(readFileSync(file, "utf8"));
}

export function saveEdition(edition: Edition) {
  mkdirSync(folder, { recursive: true });
  const temporary = join(folder, randomUUID() + ".tmp");
  writeFileSync(temporary, JSON.stringify(edition), { mode: 0o600 });
  renameSync(temporary, file);
}

export function isStaff(request: Request) {
  const keyFile = join(folder, "staff-key.txt");
  const key =
    process.env.TEMPLE_STAFF_KEY ||
    (existsSync(keyFile) ? readFileSync(keyFile, "utf8").trim() : "");
  if (!key) return false;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(
    hash(request.headers.get("authorization") || ""),
    hash("Bearer " + key),
  );
}
