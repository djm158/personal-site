/** A page's one public address: absolute, with a trailing slash. Used for both the canonical link and `og:url`. */
export function pageUrl(pathname: string, site: URL): string {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return new URL(path, site).href;
}
