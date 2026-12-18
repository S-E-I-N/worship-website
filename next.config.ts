import type { NextConfig } from "next";

const config: NextConfig = {
  // Local staff credentials and drafts must stay out of deployment bundles.
  outputFileTracingExcludes: {
    "/**": [
      "./.temple-preview/staff-key.txt",
      "./.temple-preview/calendar.json",
    ],
  },
};

export default config;
