import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

// The editor tests publish only into a disposable local calendar.
process.env.TEST_CALENDAR_KEY ??= randomUUID();
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  use: { channel: "chrome" },
  webServer: {
    command: "npm run dev -- -H 127.0.0.1 -p 3148",
    env: {
      TEMPLE_DATA_DIR: join(tmpdir(), "hari-om-tests-" + randomUUID()),
      TEMPLE_STAFF_KEY: process.env.TEST_CALENDAR_KEY,
    },
    url: "http://localhost:3148",
    reuseExistingServer: false,
  },
});
