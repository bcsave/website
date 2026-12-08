/*
 * Search-engine indexing.
 *
 * The site was `noindex` from the first commit until the board had read it.
 * They signed off on 2026-12-07, so it is open to search engines now.
 *
 * Kept as a constant rather than deleting the plumbing, because individual
 * pages still opt out — see NOINDEX_PAGES below — and because putting the
 * whole site back behind noindex is then a one-line change rather than an
 * archaeology exercise.
 *
 * It is a <meta> tag rather than an X-Robots-Tag header because GitHub Pages
 * cannot set response headers.
 *
 * Used by src/layouts/Base.astro, src/pages/[...redirect].astro,
 * robots.txt.ts and sitemap.xml.ts.
 */
export const NOINDEX_PREVIEW = import.meta.env.PUBLIC_ALLOW_INDEXING === "no";

/*
 * Pages that are public but have no business in search results.
 *
 *  /guide        instructions for volunteers posting dogs in ShelterManager.
 *                Useful, linked, and meaningless to somebody who arrived
 *                looking for a dog.
 *  /success.html where ShelterManager sends an applicant after they submit.
 *  /thankyou     the same, for the owner-surrender form.
 *
 * The two confirmation pages are worse than useless in a search result: they
 * read as though something has already been submitted.
 *
 * Paths are matched with and without a trailing slash.
 */
export const NOINDEX_PAGES = ["/guide", "/success.html", "/thankyou"];

export function isNoindexPage(pathname: string): boolean {
  const p = "/" + pathname.replace(/^\/+|\/+$/g, "");
  return NOINDEX_PAGES.some((n) => n === p);
}
