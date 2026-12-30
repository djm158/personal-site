import { describe, expect, test } from "vitest";
import { pageUrl } from "./page-url";

const site = new URL("https://danielmcgrath.xyz");

describe("pageUrl", () => {
  test.each([
    ["/", "https://danielmcgrath.xyz/"],
    ["/resume/", "https://danielmcgrath.xyz/resume/"],
    ["/blog/a-post/", "https://danielmcgrath.xyz/blog/a-post/"],
  ])("makes %s absolute", (pathname, url) => {
    expect(pageUrl(pathname, site)).toBe(url);
  });

  test("adds a missing trailing slash", () => {
    expect(pageUrl("/resume", site)).toBe("https://danielmcgrath.xyz/resume/");
  });
});
