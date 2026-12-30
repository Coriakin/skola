import { defineConfig } from "@playwright/test";

// Keep the CI server separate from a running developer instance.
const startServer = process.env.CI && !process.env.APP_URL;
if (startServer) process.env.APP_URL = "http://127.0.0.1:5174/";

export default defineConfig({
  webServer: startServer
    ? {
        command: "npm run dev -- --host 127.0.0.1 --port 5174 --strictPort",
        url: process.env.APP_URL,
      }
    : undefined,
});
