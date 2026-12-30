import { OG_IMAGE } from "./open-graph";
import { pageUrl } from "./page-url";
import type { Resume } from "./resume/schema";

const PROFILE_HOSTS = ["github.com", "linkedin.com"];

const isProfile = (url: string) =>
  PROFILE_HOSTS.includes(new URL(url).hostname.replace(/^www\./, ""));

interface PersonInput extends Pick<Resume, "name" | "links"> {
  site: URL;
}

/** schema.org `Person` as JSON, safe to put straight inside a `<script type="application/ld+json">`. */
export function personJsonLd({ name, links, site }: PersonInput): string {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    url: pageUrl("/", site),
    image: new URL(OG_IMAGE.path, site).href,
    sameAs: links.map((link) => link.url).filter(isProfile),
  };
  // Inside JSON, < only appears in strings, where \u003c means the same but can't close the tag
  return JSON.stringify(person).replaceAll("<", "\\u003c");
}
