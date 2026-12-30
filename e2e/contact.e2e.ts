import { readFileSync } from "node:fs";
import type { Page, Request, Route } from "@playwright/test";
import { parse } from "yaml";
import { expect, test } from "./test";

// The contact form, from validation to the success message. Every POST is intercepted, so
// nothing is ever submitted. The copy comes from the content file, so rewording it there
// doesn't break these tests.

const { form: copy, success } = parse(
  readFileSync("src/content/site-content.yaml", "utf8"),
).contact;

const valid = {
  name: "Test Visitor",
  email: "visitor@example.com",
  message: "Hello & welcome to a test",
};
type Field = keyof typeof valid;
const fieldNames = Object.keys(valid) as Field[];

const getField = (page: Page, name: Field) =>
  page.getByRole("textbox", { name: copy[`${name}Label`], exact: true });

const fillIn = async (page: Page, values: Record<Field, string>) => {
  for (const name of fieldNames) await getField(page, name).fill(values[name]);
};

const send = (page: Page) =>
  page.getByRole("button", { name: copy.submit }).click();

// Opens the page with every POST answered by `answer`, and returns the POSTs as they're made
const openWithPosts = async (
  page: Page,
  answer: (route: Route) => Promise<void> = (route) =>
    route.fulfill({ status: 200 }),
) => {
  const posts: Request[] = [];
  await page.route("**/*", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    posts.push(route.request());
    await answer(route);
  });
  await page.goto("/");
  return posts;
};

// As a list, not an object, so a field sent twice shows up
const sentFields = (post: Request) => [
  ...new URLSearchParams(post.postData() ?? ""),
];

const expectedFields = (topic: string) => [
  ["form-name", "contact"],
  ["bot-field", ""], // the honeypot: anything in it and Netlify drops the message
  ["topic", topic],
  ["name", valid.name],
  ["email", valid.email],
  ["message", valid.message],
];

const invalidValues: Record<Field, string> = {
  name: "",
  email: "visitor@example",
  message: "Hi",
};

for (const name of fieldNames) {
  test(`an invalid ${name} shows its message until the visitor types`, async ({
    page,
  }) => {
    const posts = await openWithPosts(page);
    const error = page.locator("[data-contact-error]");
    await fillIn(page, { ...valid, [name]: invalidValues[name] });
    await send(page);

    await expect(error).toHaveText(copy.errors[name]);
    await expect(error).toBeVisible();
    await expect(getField(page, name)).toBeFocused();
    for (const other of fieldNames) {
      if (other === name) {
        await expect(getField(page, other)).toHaveAttribute(
          "aria-invalid",
          "true",
        );
      } else {
        await expect(getField(page, other)).not.toHaveAttribute("aria-invalid");
      }
    }

    // The field has focus, so typing goes straight into it
    await page.keyboard.type("a");
    await expect(error).toBeEmpty();
    await expect(getField(page, name)).not.toHaveAttribute("aria-invalid");
    expect(posts).toHaveLength(0);
  });
}

test("a valid message posts once, then the form can be used again", async ({
  page,
}) => {
  const posts = await openWithPosts(page);
  const topic = copy.topics[1]; // not the one picked by default
  await page.getByText(topic, { exact: true }).click();
  await fillIn(page, valid);
  await send(page);

  const heading = page.getByRole("heading", {
    name: success.heading.replace("{name}", valid.name),
  });
  await expect(heading).toBeFocused();
  await expect(getField(page, "message")).toBeHidden();
  expect(posts).toHaveLength(1);
  expect(sentFields(posts[0])).toEqual(expectedFields(topic));

  await page.getByRole("button", { name: success.reset }).click();
  await expect(heading).toBeHidden();
  await expect(getField(page, "name")).toHaveValue(valid.name);
  await expect(getField(page, "email")).toHaveValue(valid.email);
  await expect(getField(page, "message")).toBeVisible();
  await expect(getField(page, "message")).toHaveValue("");
  expect(posts).toHaveLength(1);
});

const failures: Record<string, (route: Route) => Promise<void>> = {
  "a server error": (route) => route.fulfill({ status: 500 }),
  "a dropped connection": (route) => route.abort(),
};

for (const [failure, fail] of Object.entries(failures)) {
  test(`${failure} falls back to a plain form post`, async ({ page }) => {
    // The script's own request fails; the browser's form post, a navigation, gets a page
    const posts = await openWithPosts(page, (route) =>
      route.request().isNavigationRequest()
        ? route.fulfill({ contentType: "text/html", body: "<h1>Posted</h1>" })
        : fail(route),
    );
    await fillIn(page, valid);
    await send(page);

    await expect(page.getByRole("heading", { name: "Posted" })).toBeVisible();
    expect(posts.map((post) => post.isNavigationRequest())).toEqual([
      false,
      true,
    ]);
    for (const post of posts) {
      expect(sentFields(post)).toEqual(expectedFields(copy.topics[0]));
    }
  });
}

for (const width of [390, 1280]) {
  test(`at ${width}px, sending the contact form doesn't change the page's height`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await openWithPosts(page);
    const pageHeight = () =>
      page.evaluate(() => document.documentElement.scrollHeight);
    const before = await pageHeight();

    await fillIn(page, valid);
    await send(page);
    await expect(
      page.getByRole("heading", {
        name: success.heading.replace("{name}", valid.name),
      }),
    ).toBeFocused();

    expect(await pageHeight()).toBe(before);
  });
}
