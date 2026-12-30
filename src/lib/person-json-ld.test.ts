import { describe, expect, test } from "vitest";
import { personJsonLd } from "./person-json-ld";
import { loadResume } from "./resume/load";

const site = new URL("https://danielmcgrath.xyz");
const github = { label: "GitHub", url: "https://github.com/someone" };
const linkedin = {
  label: "LinkedIn",
  url: "https://www.linkedin.com/in/someone/",
};

describe("personJsonLd", () => {
  test("describes the person and nothing more", () => {
    const json = personJsonLd({
      name: "Some One",
      links: [github, linkedin],
      site,
    });
    expect(JSON.parse(json)).toEqual({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Some One",
      url: "https://danielmcgrath.xyz/",
      image: "https://danielmcgrath.xyz/og.png",
      sameAs: [github.url, linkedin.url],
    });
  });

  test("leaves out links that aren't GitHub or LinkedIn profiles", () => {
    const links = [
      { label: "This site", url: "https://danielmcgrath.xyz" },
      { label: "Lookalike", url: "https://notgithub.com/someone" },
      github,
    ];
    const json = personJsonLd({ name: "Some One", links, site });
    expect(JSON.parse(json).sameAs).toEqual([github.url]);
  });

  test("escapes < so a value can't close the script tag", () => {
    const name = "</script><script>alert(1)</script><!--";
    const json = personJsonLd({ name, links: [], site });
    expect(json).not.toContain("<");
    expect(JSON.parse(json).name).toBe(name);
  });

  test("finds both profiles in the real résumé", () => {
    const { name, links } = loadResume();
    const { sameAs } = JSON.parse(personJsonLd({ name, links, site }));
    expect(sameAs.map((url: string) => new URL(url).hostname)).toEqual([
      "github.com",
      "www.linkedin.com",
    ]);
  });
});
