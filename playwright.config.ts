import { defineConfig } from "@playwright/test";
import { config } from "dotenv";

config({ path: ".env.e2e" });

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://localhost:3001",
  },
  webServer: {
    command: "npm run dev -- --port 3001",
    url: "http://localhost:3001",
    reuseExistingServer: false,
  },
});