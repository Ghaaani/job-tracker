import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { demo, expectNoSidewaysScroll, logIn } from "./helpers";

const screens = [
  { name: "small phone", width: 320, height: 640 },
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "computer", width: 1440, height: 900 },
];

async function expectAccessible(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(" | ")}`)).toEqual([]);
}

// The demo account signs in once. Four quick logins would come close to the login limit.
let session;
test.beforeAll(async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  await logIn(page, demo);
  await expect(page.getByRole("article").first()).toBeVisible();
  session = await page.context().storageState();
  await page.context().close();
});

for (const { name, ...viewport } of screens) {
  test(`${name}: every view fits and passes the accessibility rules`, async ({ browser }, info) => {
    const visitor = await (await browser.newContext({ viewport })).newPage();
    const picture = (page, view) => page.screenshot({ path: info.outputPath(`${view}.png`), fullPage: true });

    await visitor.goto("/");
    await expect(visitor.getByRole("heading", { name: "Log in" })).toBeVisible();
    await expectNoSidewaysScroll(visitor);
    await expectAccessible(visitor);
    await picture(visitor, "login");
    await visitor.context().close();

    const page = await (await browser.newContext({ viewport, storageState: session })).newPage();
    await page.goto("/dashboard");
    await expect(page.getByRole("article")).toHaveCount(7);
    // A phone starts on the list, a wider screen on the board.
    await expect(page.getByRole("button", { name: viewport.width < 768 ? "List" : "Board" })).toHaveAttribute("aria-pressed", "true");

    const cutNames = await page
      .getByRole("group", { name: "Filter by stage" })
      .locator(".truncate")
      .evaluateAll((names) => names.filter((name) => name.scrollWidth > name.clientWidth).map((name) => name.textContent));
    expect(cutNames).toEqual([]);

    for (const view of ["Board", "List"]) {
      await page.getByRole("button", { name: view }).click();
      await expectNoSidewaysScroll(page);
      await expectAccessible(page);
      await picture(page, view.toLowerCase());
    }

    await page.getByText("Application analytics").click();
    await expect(page.getByText("Applications per stage")).toBeVisible();
    await expectNoSidewaysScroll(page);
    await expectAccessible(page);
    await picture(page, "analytics");

    await page.getByRole("button", { name: "Edit Oak Studio, React developer" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expectNoSidewaysScroll(page);
    await expectAccessible(page);
    await page.screenshot({ path: info.outputPath("form.png") });
    await page.context().close();
  });
}
