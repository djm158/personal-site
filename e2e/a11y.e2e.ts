import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./test";
import { THEME_KEY, type Theme } from "../src/lib/theme";

const pages = ["/", "/resume/"];
const themes: Theme[] = ["day", "night"];

const openPage = async (page: Page, path: string, theme: Theme) => {
  // The inline script in Layout.astro applies the stored theme before first paint
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [THEME_KEY, theme],
  );
  await page.goto(path);
  const html = page.locator("html");
  if (theme === "night") {
    await expect(html).toHaveAttribute("data-theme", "night");
  } else {
    await expect(html).not.toHaveAttribute("data-theme", "night");
  }
};

const expectNoViolations = async (page: Page) => {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
};

for (const path of pages) {
  for (const theme of themes) {
    test(`${path} in ${theme} mode has no axe violations`, async ({ page }) => {
      await openPage(page, path, theme);
      await expectNoViolations(page);
    });
  }
}

// Waits for every running transition and animation, except the ones that never end (the
// marquee and the avatar's ring). Mid-fade text would fail, or hide, a contrast problem.
const animationsFinished = (page: Page) =>
  page.evaluate(async () => {
    await Promise.allSettled(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
        .map((a) => a.finished),
    );
  });

// Each state is reached the way a visitor would, and `reach` returns once it's showing
const states: {
  name: string;
  path: string;
  reach: (page: Page) => Promise<void>;
}[] = [
  {
    name: "the mobile menu open",
    path: "/",
    reach: async (page) => {
      await page.getByRole("button", { name: "Menu" }).click();
      await expect(
        page.getByRole("dialog", { name: "Navigation menu" }),
      ).toBeVisible();
    },
  },
  {
    name: "the skill sheet open",
    path: "/resume/",
    reach: async (page) => {
      await page.getByRole("button", { name: "Filter by skill" }).click();
      await expect(
        page.getByRole("dialog", { name: "Pick a skill" }),
      ).toBeVisible();
    },
  },
  {
    name: "a contact form error",
    path: "/",
    reach: async (page) => {
      await page.getByRole("button", { name: "Send message" }).click();
      await expect(page.locator("[data-contact-error]")).not.toBeEmpty();
    },
  },
  {
    name: "the contact form's success message",
    path: "/",
    reach: async (page) => {
      await page.getByLabel("Name", { exact: true }).fill("Test");
      await page.getByLabel("Email", { exact: true }).fill("test@example.com");
      await page.getByLabel("Message", { exact: true }).fill("Hello there");
      await page.getByRole("button", { name: "Send message" }).click();
      await expect(
        page.getByRole("heading", { name: "Thanks, Test!" }),
      ).toBeVisible();
    },
  },
];

for (const { name, path, reach } of states) {
  for (const theme of themes) {
    test(`${path} at 390px in ${theme} mode with ${name} has no axe violations`, async ({
      page,
    }) => {
      // Never submit for real: every POST gets a fake reply
      await page.route("**/*", (route) =>
        route.request().method() === "POST"
          ? route.fulfill({ status: 200, body: "ok" })
          : route.continue(),
      );
      await page.setViewportSize({ width: 390, height: 844 });
      await openPage(page, path, theme);
      await reach(page);
      await animationsFinished(page);
      await expectNoViolations(page);
    });
  }
}
