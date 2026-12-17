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

// Single-server preview. Keep the draft and key out of public assets and browser bundles.
export function readEdition(): Edition {
  if (!existsSync(file)) {
    mkdirSync(folder, { recursive: true });
    const initial = { published: initialSchedule(), draft: null, revision: 0 };
    try {
      writeFileSync(file, JSON.stringify(initial), { flag: "wx", mode: 0o600 });
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    }
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

export function saveEdition(edition: Edition) {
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
