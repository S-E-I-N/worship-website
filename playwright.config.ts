import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  use: { channel: "chrome" },
  webServer: {
    command: "npm run dev -- -p 3148",
    url: "http://localhost:3148",
    reuseExistingServer: true,
  },
});
