import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

/*
 * Runs the built dashboard against the real API with its own SQLite file, which is
 * emptied and filled with the demo account at the start of every run.
 */
const api = "http://127.0.0.1:8123";
const web = "http://127.0.0.1:4173";
const backend = path.resolve(import.meta.dirname, "../job-tracker-backend");

export default defineConfig({
  testDir: "./e2e",
  workers: 1, // One database, so one test at a time.
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: web, trace: "retain-on-failure", locale: "en-GB" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
  webServer: [
    {
      command:
        "php -r \"touch('database/e2e.sqlite');\" && php artisan migrate:fresh --seed --force && php artisan serve --no-reload --host=127.0.0.1 --port=8123",
      cwd: backend,
      url: `${api}/up`,
      env: {
        APP_ENV: "local",
        DB_CONNECTION: "sqlite",
        DB_DATABASE: path.join(backend, "database/e2e.sqlite"),
        DB_URL: "",
        BCRYPT_ROUNDS: "4",
      },
    },
    {
      command: "npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
      url: web,
      env: { VITE_API_URL: `${api}/api` },
    },
  ],
});
