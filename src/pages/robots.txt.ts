import type { APIRoute } from "astro";
import { NOINDEX_PREVIEW, NOINDEX_PAGES } from "../lib/indexing";

/**
 * robots.txt, generated rather than written by hand so it can never disagree
 * with the rest of the site.
 *
 * The meta tags in Base.astro are what actually keep a page out of an index —
 * this file only asks crawlers not to fetch it in the first place. Both are
 * worth having: a page nobody crawls cannot be indexed by mistake, and a page
 * that is crawled still carries its own instruction.
 *
 * While the site is in preview the whole thing is disallowed. Afterwards only
 * the handful of pages in NOINDEX_PAGES are, plus the prototype folder if one
 * is ever left lying about again.
 */
export const GET: APIRoute = ({ site }) => {
  const lines = ["User-agent: *"];

  if (NOINDEX_PREVIEW) {
    lines.push("Disallow: /");
  } else {
    lines.push("Allow: /");
    for (const p of NOINDEX_PAGES) lines.push(`Disallow: ${p}`);
    // Not a page, so it has no meta tag of its own to rely on.
    lines.push("Disallow: /proto/");
    if (site) {
      lines.push("", `Sitemap: ${new URL("sitemap.xml", site).href}`);
    }
  }

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
