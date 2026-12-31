import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { NAV } from "../../src/data/content";
import { PLATFORM_OPTIONS, SUBSCRIBE_URL, TURNSTILE_SITEKEY } from "../../src/lib/waitlist";
const LIGHT = "rgb(245, 245, 247)",
  DARK = "rgb(14, 17, 23)";
const themeSwitch = (page: Page) => page.getByRole("button", { name: "Dark theme" });
const form = (page: Page) => page.getByRole("form", { name: "Join the waitlist" });
const submit = (page: Page) => page.getByRole("button", { name: "Join the waitlist" });
const status = (page: Page) => page.getByRole("status");
const verifyScript = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const fill = async (page: Page) => {
  await page.getByLabel("Email address", { exact: true }).fill("test@example.invalid");
  await page.getByLabel("I agree to receive updates about Secrelyn.").check();
};
const mockScript = `
window.mockChecks = [];
window.turnstile = {
 render(container,options) { window.mockChecks.push(options); return 'widget'; },
 execute(id) { window.mockExecuted = id; }, remove() { window.mockRemoved = true; }
};
`;
async function mock(page: Page, code = 202) {
  const received: unknown[] = [];
  let loads = 0;
  await page.route(verifyScript, async (r) => {
    loads++;
    await r.fulfill({ status: 200, contentType: "application/javascript", body: mockScript });
  });
  await page.route(SUBSCRIBE_URL, async (r) => {
    if (r.request().method() === "OPTIONS") {
      await r.fulfill({
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST",
          "Access-Control-Allow-Headers": "content-type",
        },
      });
      return;
    }
    received.push(r.request().postDataJSON());
    await r.fulfill({ status: code, headers: { "Access-Control-Allow-Origin": "*" }, body: "{}" });
  });
  return { received, loads: () => loads };
}
async function call(page: Page, method: string, index = 0) {
  await page.evaluate(
    ({ method, index }) => {
      const mock = window as unknown as { mockChecks: Record<string, (s?: string) => void>[] };
      mock.mockChecks[index][method]("local-test-token");
    },
    { method, index },
  );
}
test("navigation and utility pages are truthful and usable", async ({ page }) => {
  await page.goto("/");
  for (const { href, label } of NAV) {
    await page
      .getByRole("navigation", { name: "Utility" })
      .getByRole("link", { name: label, exact: true })
      .click();
    await expect(page).toHaveURL(href);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("link", { name: "Back to Secrelyn", exact: false }).click();
    await expect(page).toHaveURL("/");
  }
  await page.getByRole("link", { name: "Privacy notice", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Privacy notice" })).toBeVisible();
});
test("keyboard: skip link, email and independent checkbox choices", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.getByLabel("Email address", { exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Windows", { exact: true })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByLabel("Windows", { exact: true })).toBeChecked();
  await expect(page.getByLabel("macOS", { exact: true })).not.toBeChecked();
});
test("actual 404 with home link", async ({ page }) => {
  const r = await page.goto("/no-such-page");
  expect(r?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  await page.getByRole("link", { name: "Go to the start page" }).click();
  await expect(page).toHaveURL("/");
});
for (const [colorScheme, expected] of [
  ["light", LIGHT],
  ["dark", DARK],
] as const) {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`layout ${width}px ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height: 850 });
      await page.goto("/");
      await expect(page.locator("body")).toHaveCSS("background-color", expected);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await expect(form(page)).toBeVisible();
      const visible = await page.locator(".hero-artwork img:visible").count();
      expect(visible).toBe(1);
      for (const slot of ["aurora-top", "aurora-bottom"]) {
        const bg = page.locator(`.${slot} img:visible`);
        await expect(bg).toHaveCount(1);
        await expect(bg).toHaveAttribute(
          "src",
          `/nightwatch/${colorScheme}-${width < 768 ? "mobile" : "desktop"}-${slot}.svg`,
        );
      }
      const asset = page.locator(".hero-artwork img:visible");
      await expect(asset).toHaveAttribute(
        "src",
        `/nightwatch/${colorScheme}-${width < 768 ? "mobile" : "desktop"}-hero.svg`,
      );
      expect(await asset.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(
        true,
      );
      for (const { name } of PLATFORM_OPTIONS)
        await expect(page.getByLabel(name, { exact: true })).toBeVisible();
    });
  }
  for (const width of [390, 1440])
    test(`axe ${colorScheme} ${width}px`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)])).toEqual([]);
    });
}
test("theme explicit choice persists and artwork changes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await themeSwitch(page).click();
  await expect(page.locator("body")).toHaveCSS("background-color", DARK);
  await expect(page.locator(".hero-artwork img:visible")).toHaveAttribute("src", /dark-desktop/);
  await page.reload();
  await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
  await themeSwitch(page).click();
  await expect(page.locator("body")).toHaveCSS("background-color", LIGHT);
});
test("system theme changes without choice", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("body")).toHaveCSS("background-color", DARK);
});
test("no external network/storage on initial load or invalid submit", async ({ page, baseURL, context }) => {
  const outside: string[] = [];
  const errors: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(baseURL!)) outside.push(r.url());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("/", { waitUntil: "networkidle" });
  await submit(page).click();
  await page.getByLabel("Email address", { exact: true }).fill("test@example.invalid");
  await submit(page).click();
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});
test("valid click loads managed security only then, submits once with selected platforms", async ({
  page,
}) => {
  const m = await mock(page);
  await page.goto("/");
  await fill(page);
  await page.getByLabel("Windows", { exact: true }).check();
  await page.getByLabel("Android", { exact: true }).check();
  expect(m.loads()).toBe(0);
  await submit(page).click();
  await expect.poll(() => m.loads()).toBe(1);
  await expect
    .poll(() => page.evaluate(() => Boolean((window as unknown as { mockExecuted?: string }).mockExecuted)))
    .toBe(true);
  const options = await page.evaluate(() => {
    const { sitekey, action, appearance, execution } = (
      window as unknown as { mockChecks: Record<string, string>[] }
    ).mockChecks[0];
    return { sitekey, action, appearance, execution };
  });
  expect(options).toEqual({
    sitekey: TURNSTILE_SITEKEY,
    action: "subscribe",
    appearance: "interaction-only",
    execution: "execute",
  });
  await call(page, "callback");
  await call(page, "callback");
  await expect(status(page)).toContainText("Your waitlist request was received");
  expect(m.received).toEqual([
    {
      email: "test@example.invalid",
      domain: "secrelyn.app",
      slugs: ["windows", "android"],
      consent: true,
      consent_version: "early-access-v2",
      website: "",
      turnstileToken: "local-test-token",
    },
  ]);
  await expect(page.getByLabel("Windows", { exact: true })).not.toBeChecked();
  await expect(page.getByLabel("Email address", { exact: true })).toHaveValue("");
});
test("optional choice is omitted and stale callback cannot submit after failed attempt", async ({ page }) => {
  const m = await mock(page);
  await page.goto("/");
  await fill(page);
  await submit(page).click();
  await expect.poll(() => m.loads()).toBe(1);
  await expect
    .poll(() => page.evaluate(() => Boolean((window as unknown as { mockExecuted?: string }).mockExecuted)))
    .toBe(true);
  await call(page, "expired-callback");
  await expect(status(page)).toContainText("Security check unavailable");
  await call(page, "callback");
  expect(m.received).toEqual([]);
  await submit(page).click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { mockChecks: unknown[] }).mockChecks.length))
    .toBe(2);
  await call(page, "callback", 1);
  await expect(status(page)).toContainText("request was received");
  expect(m.received).toHaveLength(1);
  expect(m.received[0]).not.toHaveProperty("slugs");
});
test("API rejection is honest and retry is possible", async ({ page }) => {
  const m = await mock(page, 429);
  await page.goto("/");
  await fill(page);
  await submit(page).click();
  await expect
    .poll(() => page.evaluate(() => Boolean((window as unknown as { mockExecuted?: string }).mockExecuted)))
    .toBe(true);
  await call(page, "callback");
  await expect(status(page)).toContainText("Too many requests");
  await expect(submit(page)).toBeEnabled();
  expect(m.received).toHaveLength(1);
});
test("verification script error makes no API request", async ({ page }) => {
  await page.route(verifyScript, (r) => r.abort());
  let requests = 0;
  await page.route(SUBSCRIBE_URL, (r) => {
    requests++;
    return r.abort();
  });
  await page.goto("/");
  await fill(page);
  await submit(page).click();
  await expect(status(page)).toContainText("Security check unavailable");
  expect(requests).toBe(0);
  await expect(submit(page)).toBeEnabled();
});
test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("content, navigation, dark system and disabled submit", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("body")).toHaveCSS("background-color", DARK);
    await expect(themeSwitch(page)).toBeHidden();
    await expect(submit(page)).toBeDisabled();
    await expect(page.getByText("Please enable JavaScript", { exact: false })).toBeVisible();
    await page.getByRole("link", { name: "Privacy notice", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Privacy notice" })).toBeVisible();
  });
});
