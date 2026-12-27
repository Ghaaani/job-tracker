import { expect, test } from "@playwright/test";
import { addApplication, api, card, column, logIn, newAccount, registerOnPage, signUp, token } from "./helpers";

test("one application from the first entry to deletion", async ({ page }) => {
  const account = newAccount("Alice");
  await registerOnPage(page, account);
  await expect(page.getByText("Add the first job you applied for")).toBeVisible();

  await addApplication(page, {
    company: "Oak Studio",
    position: "React developer",
    date: "2026-01-12",
    link: "example.org/jobs/4",
    notes: "First line\nSecond line",
  });
  await addApplication(page, { company: "Atlas Atelier", position: "Laravel developer" });

  const oak = card(page, "Oak Studio, React developer");
  await expect(column(page, "Applied").getByRole("article")).toHaveCount(2);
  await expect(oak).toContainText("12 Jan 2026");
  const link = oak.getByRole("link", { name: /Open application/ });
  await expect(link).toHaveAttribute("href", "https://example.org/jobs/4");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", /noopener/);

  // Edit every kind of field, then change the stage from the card.
  await oak.getByRole("button", { name: /^Edit/ }).click();
  const dialog = page.getByRole("dialog", { name: "Edit application" });
  await expect(dialog.getByLabel("Notes")).toHaveValue("First line\nSecond line");
  await dialog.getByLabel("Position").fill("Senior React developer");
  await dialog.getByLabel("Applied on").fill("2026-01-10");
  await dialog.getByRole("button", { name: "Save changes" }).click();
  const edited = card(page, "Oak Studio, Senior React developer");
  await expect(edited).toContainText("10 Jan 2026");
  await edited.getByRole("combobox").selectOption("Interview");
  await expect(column(page, "Interview").getByRole("article")).toHaveCount(1);

  // Everything was saved by the server, not only shown.
  await page.reload();
  await expect(column(page, "Interview").getByRole("article", { name: "Oak Studio, Senior React developer" })).toContainText("10 Jan 2026");

  await edited.getByRole("button", { name: /^Delete/ }).click();
  const question = page.getByRole("dialog", { name: "Delete this application?" });
  await question.getByRole("button", { name: "Keep it" }).click();
  await expect(edited).toBeVisible();
  await edited.getByRole("button", { name: /^Delete/ }).click();
  await question.getByRole("button", { name: "Delete" }).click();
  await expect(edited).toBeHidden();
  await page.reload();
  await expect(page.getByRole("article")).toHaveCount(1);
});

test("a card can be dragged with the mouse and moved with the keyboard", async ({ page }) => {
  await signUp(page, newAccount("Drag"));
  await addApplication(page, { company: "Oak Studio", position: "React developer" });

  const from = await card(page, "Oak Studio, React developer").getByRole("heading").boundingBox();
  const to = await column(page, "Interview").boundingBox();
  await page.mouse.move(from.x + 10, from.y + 5);
  await page.mouse.down();
  await page.mouse.move(from.x + 40, from.y + 15, { steps: 5 });
  await page.mouse.move(to.x + to.width / 2, to.y + 80, { steps: 15 });
  await page.mouse.up();
  await expect(column(page, "Interview").getByRole("article")).toHaveCount(1);
  await expect(page.getByText("Oak Studio moved to Interview")).toBeVisible();

  await page.getByRole("group", { name: "Oak Studio, React developer" }).focus();
  await page.keyboard.press("Space");
  await page.waitForTimeout(300);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(500);
  await page.keyboard.press("Space");
  await expect(column(page, "Offer").getByRole("article")).toHaveCount(1);

  await page.reload();
  await expect(column(page, "Offer").getByRole("article")).toHaveCount(1);
});

test("search, stage filter, sort, both layouts and charts", async ({ page }) => {
  await signUp(page, newAccount("Filter"));
  await addApplication(page, { company: "Zinc", position: "Designer" });
  await addApplication(page, { company: "Atlas", position: "Developer" });
  await addApplication(page, { company: "Oak", position: "Developer", stage: "Offer" });
  const names = () => page.getByRole("article").getByRole("heading").allTextContents();

  await page.getByRole("button", { name: "List" }).click();
  await expect.poll(names).toEqual(["Oak", "Atlas", "Zinc"]);
  await page.getByLabel("Sort applications").selectOption("Oldest first");
  await expect.poll(names).toEqual(["Zinc", "Atlas", "Oak"]);
  await page.getByLabel("Sort applications").selectOption("Company A–Z");
  await expect.poll(names).toEqual(["Atlas", "Oak", "Zinc"]);
  await page.getByLabel("Sort applications").selectOption("Company Z–A");
  await expect.poll(names).toEqual(["Zinc", "Oak", "Atlas"]);

  await page.getByLabel("Search applications").fill("developer");
  await expect.poll(names).toEqual(["Oak", "Atlas"]);
  await page.getByRole("group", { name: "Filter by stage" }).getByRole("button", { name: /Offer/ }).click();
  await expect.poll(names).toEqual(["Oak"]);
  await expect(page.getByText("1 of 3")).toBeVisible();
  await page.getByLabel("Search applications").fill("nothing like this");
  await expect(page.getByText("No applications match.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("article")).toHaveCount(3);

  await page.getByText("Application analytics").click();
  await expect(page.getByText("Applied: 2")).toBeVisible();
  await expect(page.getByText("Offer: 1")).toBeVisible();
  await expect(page.getByText("Rejected: 0")).toHaveCount(0);
});

test("one account never reaches another account's applications", async ({ browser, request }) => {
  const [alicePage, bobPage] = await Promise.all([browser.newPage(), browser.newPage()]);
  await signUp(alicePage, newAccount("Alice"));
  await addApplication(alicePage, { company: "Private Company", position: "Secret position", notes: "Private notes" });
  const alice = { Authorization: `Bearer ${await token(alicePage)}`, Accept: "application/json" };
  const [saved] = await (await request.get(`${api}/jobs`, { headers: alice })).json();

  await signUp(bobPage, newAccount("Bob"));
  await expect(bobPage.getByText("Add the first job you applied for")).toBeVisible();
  await expect(bobPage.getByText("Private Company")).toHaveCount(0);

  const bob = { Authorization: `Bearer ${await token(bobPage)}`, Accept: "application/json" };
  const change = { ...saved, company_name: "Changed by Bob" };
  expect(await (await request.get(`${api}/jobs`, { headers: bob })).json()).toEqual([]);
  expect((await request.put(`${api}/jobs/${saved.id}`, { headers: bob, data: change })).status()).toBe(404);
  expect((await request.patch(`${api}/jobs/${saved.id}`, { headers: bob, data: { status: "Rejected" } })).status()).toBe(404);
  expect((await request.delete(`${api}/jobs/${saved.id}`, { headers: bob })).status()).toBe(404);
  expect((await request.get(`${api}/jobs`)).status()).toBe(401);

  expect(await (await request.get(`${api}/jobs`, { headers: alice })).json()).toEqual([saved]);
  await alicePage.close();
  await bobPage.close();
});

test("logging out ends every session of the account", async ({ browser, page, request }) => {
  const account = newAccount("Carol");
  await signUp(page, account);
  const other = await (await browser.newContext()).newPage();
  await logIn(other, account);
  await expect(other.getByRole("heading", { name: "Applications", exact: true })).toBeVisible();
  const oldToken = await token(page);

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  expect(await token(page)).toBeNull();
  expect((await request.get(`${api}/jobs`, { headers: { Authorization: `Bearer ${oldToken}` } })).status()).toBe(401);
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();

  await other.reload();
  await expect(other.getByText("Your session has ended. Log in again.")).toBeVisible();
  await expect(other.getByRole("heading", { name: "Log in" })).toBeVisible();
  await other.context().close();
});
