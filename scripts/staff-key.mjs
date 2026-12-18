import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync(".temple-preview", { recursive: true });
const path = ".temple-preview/staff-key.txt";
try {
  writeFileSync(path, randomBytes(24).toString("base64url"), {
    flag: "wx",
    mode: 0o600,
  });
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}
console.log("Open " + path + " to copy your local /staff access key.");
