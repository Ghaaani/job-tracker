import { expect } from "@playwright/test";

export const api = "http://127.0.0.1:8123/api";
export const demo = { email: "demo@example.com", password: "demo-password" };

let number = 0;
export function newAccount(name) {
  number += 1;
  return { name, email: `${name.toLowerCase()}-${Date.now()}-${number}@example.com`, password: "a-long-password" };
}

/** Creates the account directly in the API, then logs in on the page. */
export async function signUp(page, account) {
  number += 1;
  const response = await page.request.post(`${api}/register`, {
    data: account,
    // A new address each time, because one address may register only ten times a minute.
    headers: { "X-Forwarded-For": `203.0.113.${number}` },
  });
  expect(response.status()).toBe(201);
  await logIn(page, account);
  await expect(page.getByRole("heading", { name: "Applications", exact: true })).toBeVisible();
}

export async function registerOnPage(page, account) {
  await page.goto("/");
  await page.getByRole("button", { name: "Register" }).click();
  await page.getByLabel("Name").fill(account.name);
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Applications", exact: true })).toBeVisible();
}

export async function logIn(page, { email, password }) {
  await page.goto("/");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

export async function addApplication(page, { company, position, stage, date, link, notes }) {
  await page.getByRole("button", { name: "Add application" }).click();
  const dialog = page.getByRole("dialog", { name: "Add application" });
  await dialog.getByLabel("Company").fill(company);
  await dialog.getByLabel("Position").fill(position);
  if (stage) await dialog.getByLabel("Stage").selectOption(stage);
  if (date) await dialog.getByLabel("Applied on").fill(date);
  if (link) await dialog.getByLabel("Link to the job").fill(link);
  if (notes) await dialog.getByLabel("Notes").fill(notes);
  await dialog.getByRole("button", { name: "Add application" }).click();
  await expect(dialog).toBeHidden();
}

export const card = (page, name) => page.getByRole("article", { name });
export const column = (page, stage) => page.getByRole("region", { name: new RegExp(`^${stage},`) });
export const token = (page) => page.evaluate(() => localStorage.getItem("token"));

/** Page content must never be wider than the screen. */
export async function expectNoSidewaysScroll(page) {
  const [content, screen] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(content).toBeLessThanOrEqual(screen);
}
