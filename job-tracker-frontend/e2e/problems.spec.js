import { expect, test } from "@playwright/test";
import { addApplication, api, card, column, demo, logIn, newAccount, register } from "./helpers";

test("the login page tells a wrong password from a stopped server", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Enter your email address.")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeFocused();

  await logIn(page, { email: "nobody@example.com", password: "wrong" });
  await expect(page.getByText("The email or password is incorrect.")).toBeVisible();

  await page.route(`${api}/login`, (route) => route.abort());
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("The server can't be reached.")).toBeVisible();
});

test("registration shows the server's reason beside the field", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Register" }).click();
  await page.getByLabel("Name").fill("Copy");
  await page.getByLabel("Email").fill(demo.email.toUpperCase());
  await page.getByLabel("Password", { exact: true }).fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Use at least 8 characters.")).toBeVisible();
  await page.getByLabel("Password", { exact: true }).fill("long enough now");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("The email has already been taken.")).toBeVisible();
});

test("a failed load says so and can be tried again", async ({ page }) => {
  await register(page, newAccount("Retry"));
  await addApplication(page, { company: "Oak Studio", position: "React developer" });

  await page.route(`${api}/jobs`, (route) => route.abort());
  await page.reload();
  await expect(page.getByText("Your applications could not be loaded.")).toBeVisible();
  await expect(page.getByText("Add the first job you applied for")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Add application" })).toBeDisabled();

  await page.unroute(`${api}/jobs`);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(card(page, "Oak Studio, React developer")).toBeVisible();
});

test("a move that can't be saved is put back", async ({ page }) => {
  await register(page, newAccount("Undo"));
  await addApplication(page, { company: "Oak Studio", position: "React developer" });

  await page.route(`${api}/jobs/*`, (route) => route.abort());
  await card(page, "Oak Studio, React developer").getByRole("combobox").selectOption("Offer");
  await expect(page.getByText(/Oak Studio was not moved/)).toBeVisible();
  await expect(column(page, "Applied").getByRole("article")).toHaveCount(1);
});

test("a failed save keeps the form, and a double click saves once", async ({ page }) => {
  await register(page, newAccount("Twice"));
  await page.getByRole("button", { name: "Add application" }).click();
  const dialog = page.getByRole("dialog");
  const save = dialog.getByRole("button", { name: "Add application" });
  await save.click();
  await expect(dialog.getByText("Enter the company name.")).toBeVisible();
  await dialog.getByLabel("Company").fill("Oak Studio");
  await dialog.getByLabel("Position").fill("React developer");
  await dialog.getByLabel("Link to the job").fill("not a link");
  await save.click();
  await expect(dialog.getByText(/Use a web address/)).toBeVisible();
  await dialog.getByLabel("Link to the job").fill("");

  await page.route(`${api}/jobs`, (route) => route.fulfill({ status: 500, json: { message: "Server Error" } }));
  await save.click();
  await expect(dialog.getByText("The application was not saved.")).toBeVisible();
  await expect(dialog.getByLabel("Company")).toHaveValue("Oak Studio");
  await page.unroute(`${api}/jobs`);

  await save.dblclick();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByRole("article")).toHaveCount(1);
});

test("closing a changed form asks first", async ({ page }) => {
  await register(page, newAccount("Unsaved"));
  await page.getByRole("button", { name: "Add application" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Company").fill("Oak Studio");
  await page.keyboard.press("Escape");
  await expect(dialog.getByText("Close without saving your changes?")).toBeVisible();
  await dialog.getByRole("button", { name: "Keep editing" }).click();
  await expect(dialog.getByLabel("Company")).toHaveValue("Oak Studio");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await dialog.getByRole("button", { name: "Discard changes" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Add application" })).toBeFocused();
});
