# Search and sharing

## What is already in the pages

- `<title>`, description, canonical, Open Graph and Twitter card tags in `src/layouts/Base.astro` (home) and
  `src/pages/playground.astro`.
- Structured data (schema.org `Person`, `WebSite`, `ProfilePage`) in `Base.astro`.
- `public/robots.txt` allows everything and points to `public/sitemap.xml`. Update `lastmod` there when a page changes.
- Share image: `public/assets/og-sadamverse.jpg` (1200 × 630). A new share image needs a new file name, because the
  deploy only uploads media the server doesn't have yet.

## Two domains, one canonical

The same files go to both domains. Every page's canonical, `og:url`, sitemap and structured data point at
`SITE_DOMAIN_MAIN`, so Google treats the second domain as a copy and shows the main one in results. To change which
domain is the main one, swap the two repository secrets; nothing in the code changes.

## Google Search Console

1. Open https://search.google.com/search-console and add a **URL prefix** property for the main domain, with `https://`.
   (A Domain property needs DNS access, which the free subdomains don't give.)
2. Pick the **HTML tag** method. Copy only the value inside `content="..."` into `src/seo.ts`, open a PR and merge it.
   Wait for the Deploy workflow, then press **Verify**.
   (The **HTML file** method also works: put the downloaded `google....html` file in `public/` the same way.)
3. In **Sitemaps**, submit `sitemap.xml`.
4. In **URL inspection**, enter the home page address and press **Request indexing**. Do the same for `/playground.html`.
5. Optional: add the second domain as its own property too, to watch it. Don't submit a sitemap there.

The host's browser check (the `aes.js` page) doesn't stop Google's crawler, but Search Console's **live test** can fail
on it. A failed live test alone is not a problem; the real crawl result shows under **Pages** after a few days.
Link previews in WhatsApp, Discord and X may still show no image, because the host's check blocks those fetchers.
