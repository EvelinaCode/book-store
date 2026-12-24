import { defineConfig } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config({ path: ".env.test", override: true });
export default defineConfig({
  testDir: "./tests",
  // The tests share one database, so running them serially prevents data races.
  workers: 1,

  use: {
    baseURL: "http://localhost:3001",
  },

  webServer: {
    command: "node --env-file=.env.test src/server.js",
    env: {
      PORT: "3001",
    },
    url: "http://localhost:3001/api/books",
    reuseExistingServer: false,
  },
});
