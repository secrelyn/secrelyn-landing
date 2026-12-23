import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { CAPABILITIES, NAV, QUESTIONS, REPO_URL } from "../../src/data/content.ts";

const LIGHT = "rgb(245, 245, 247)";
const DARK = "rgb(14, 17, 23)";
const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const themeSwitch = (page: Page) => page.getByRole("button", { name: "Dark theme" });

test.describe("navigation", () => {
  for (const { href, label } of NAV) {
    test(`${label} leads to its section`, async ({ page }) => {
      await page.goto("/");
      await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(href);
      await expect(page.locator(href.slice(1)).getByRole("heading", { level: 2 })).toBeInViewport();
    });
  }

  test("the main button leads to the plans", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "See what is planned" }).click();
    await expect(page.locator("#planned h2")).toBeInViewport();
  });

  test("works with the keyboard, starting with a skip link", async ({ page }) => {
    await page.goto("/");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    for (const name of ["Secrelyn", ...NAV.map(({ label }) => label)]) {
      await page.keyboard.press("Tab");
      const link = page.getByRole("banner").getByRole("link", { name, exact: true });
      await expect(link).toBeFocused();
      expect(await link.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("solid");
    }
    await page.keyboard.press("Tab");
    await expect(themeSwitch(page)).toBeFocused();
    await skip.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
  });

  test("the only outside link is this repository", async ({ page, baseURL }) => {
    await page.goto("/");
    const links = await page.locator("a").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    expect(links.filter((link) => !link.startsWith(`${baseURL}/`))).toEqual([REPO_URL]);
  });

  test("an unknown address gives a 404 page with a way back", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
    await page.getByRole("link", { name: "Go to the start page" }).click();
    await expect(page).toHaveURL("/");
  });
});

test.describe("questions", () => {
  test("open and close with the keyboard", async ({ page }) => {
    await page.goto("/");
    const [{ question, answer }] = QUESTIONS;
    const summary = page.locator("summary", { hasText: question });
    await expect(page.getByText(answer)).toBeHidden();
    await summary.press("Enter");
    await expect(page.getByText(answer)).toBeVisible();
    await summary.press("Space");
    await expect(page.getByText(answer)).toBeHidden();
  });
});

test.describe("theme", () => {
  for (const [colorScheme, expected] of [
    ["light", LIGHT],
    ["dark", DARK],
  ] as const) {
    test(`follows a ${colorScheme} system`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      expect(await background(page)).toBe(expected);
      await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", String(colorScheme === "dark"));
    });
  }

  test("follows the system while the page is open", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
    expect(await background(page)).toBe(DARK);
  });

  test("a choice wins over the system and survives a reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await themeSwitch(page).click();
    expect(await background(page)).toBe(DARK);
    await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute("content", DARK);
    await page.reload();
    expect(await background(page)).toBe(DARK);
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
    await themeSwitch(page).click();
    expect(await background(page)).toBe(LIGHT);
  });
});

test.describe("screens", () => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`fits ${width}px without sideways scrolling`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      for (const { label } of NAV) {
        await expect(page.getByRole("navigation").getByRole("link", { name: label })).toBeInViewport();
      }
      const target = await themeSwitch(page).boundingBox();
      expect(Math.min(target!.width, target!.height)).toBeGreaterThanOrEqual(44);
    });
  }

  test("still fits with text at 200%", async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 800 });
    await page.goto("/");
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(640);
  });
});

test.describe("accessibility", () => {
  for (const colorScheme of ["light", "dark"] as const) {
    for (const width of [390, 1280]) {
      test(`no axe findings, ${colorScheme}, ${width}px`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/");
        // Open every answer, so hidden text is checked too.
        await page
          .locator("details")
          .evaluateAll((all) => all.forEach((item) => item.setAttribute("open", "")));
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
      });
    }
  }
});

test.describe("privacy", () => {
  test("no other hosts, cookies or stored data before a choice, and no console errors", async ({
    page,
    context,
    baseURL,
  }) => {
    const outside: string[] = [];
    const errors: string[] = [];
    page.on("request", (request) => {
      if (!request.url().startsWith(baseURL!)) outside.push(request.url());
    });
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.goto("/", { waitUntil: "networkidle" });
    expect(outside).toEqual([]);
    expect(errors).toEqual([]);
    expect(await context.cookies()).toEqual([]);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("content, navigation and answers all work", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    for (const { title } of CAPABILITIES)
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(themeSwitch(page)).toBeHidden();
    await page.getByRole("navigation").getByRole("link", { name: "Questions" }).click();
    await page.locator("summary").first().click();
    await expect(page.getByText(QUESTIONS[0].answer)).toBeVisible();
  });

  test("still follows a dark system", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("body")).toHaveCSS("background-color", DARK);
  });
});
