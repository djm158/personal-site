import { expect, test } from "./test";

for (const width of [390, 1280]) {
  test(`at ${width}px, sending the contact form doesn't change the page's height`, async ({
    page,
  }) => {
    // Never submit for real: every POST gets a fake reply
    await page.route("**/*", (route) =>
      route.request().method() === "POST"
        ? route.fulfill({ status: 200, body: "ok" })
        : route.continue(),
    );
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const pageHeight = () =>
      page.evaluate(() => document.documentElement.scrollHeight);
    const before = await pageHeight();

    await page.getByLabel("Name", { exact: true }).fill("Test");
    await page.getByLabel("Email", { exact: true }).fill("test@example.com");
    await page.getByLabel("Message", { exact: true }).fill("Hello there");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(
      page.getByRole("heading", { name: "Thanks, Test!" }),
    ).toBeFocused();

    expect(await pageHeight()).toBe(before);
  });
}
