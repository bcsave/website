import type { APIRoute } from "astro";
import { dogs } from "../data/dogs";
import { asmForms } from "../data/links";
import { NOINDEX_PREVIEW, isNoindexPage } from "../lib/indexing";

/**
 * The sitemap, hand-rolled rather than taken from @astrojs/sitemap.
 *
 * Two reasons. A plugin would have to be taught which pages opt out of
 * indexing and that the ninety-odd redirect stubs for old WordPress addresses
 * are not content — both of which this file states plainly in a few lines.
 * And the build already refuses to add dependencies it does not need: the
 * whole point of this project is that it rebuilds from the repo with nothing
 * clever in the way.
 *
 * Deliberately absent:
 *  - the redirect stubs from src/data/redirects.ts. They exist so old links
 *    keep working, not to be found. Submitting them would ask Google to index
 *    ninety pages whose only content is "this moved".
 *  - /guide and the two form-confirmation pages, which opt out above.
 *  - alumni dogs. They have no page of their own; they are a grid on /alumni.
 *
 * `lastmod` is deliberately omitted. We do not know when a dog's record last
 * changed, and inventing a date is worse than leaving the field out.
 */
export const GET: APIRoute = ({ site }) => {
  if (!site) {
    // Without an origin every URL would be relative, which is not a sitemap.
    return new Response("", { status: 404 });
  }

  const paths: string[] = [
    "/",
    "/dogs",
    "/alumni",
    "/about",
    "/faqs",
    "/foster",
    "/volunteer",
    "/donate",
    "/forms",
    "/surrender",
    "/lostdog",
    "/guide",
    ...asmForms.map((f) => f.path),
    ...dogs.map((d) => `/dogs/${d.slug}`),
  ];

  const urls = paths
    .filter((p) => !isNoindexPage(p))
    .map((p) => new URL(p.replace(/^\//, ""), site).href)
    // Pages are built as folders, so the canonical form carries a trailing
    // slash. Files like /success.html must not get one.
    .map((u) => (/\.[a-z]+$/.test(u) || u.endsWith("/") ? u : `${u}/`));

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n") +
    `\n</urlset>\n`;

  return new Response(NOINDEX_PREVIEW ? "" : body, {
    status: NOINDEX_PREVIEW ? 404 : 200,
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
