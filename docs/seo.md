# Search and sharing

## What is already in the pages

- `<title>`, description, canonical, Open Graph and Twitter card tags in `src/layouts/Base.astro` (home) and
  `src/pages/playground.astro`.
- Structured data (schema.org `Person`, `WebSite`, `ProfilePage`) in `Base.astro`.
- `public/robots.txt` allows everything and points to `public/sitemap.xml`. Update `lastmod` there when a page changes.
- Share image: `public/assets/og-sadamverse-2.jpg` (1200 × 630). The .jpg upload arrived cut off on both servers, so
  `.htaccess` serves that address from `public/og.php`, which holds the same picture as text and is sent again on every
  deploy. After changing the .jpg, paste the output of `base64 -w0 public/assets/og-sadamverse-2.jpg` into og.php.

## Two domains, each its own

The same files go to both domains, built with the `SITE_DOMAIN_MAIN` address. On the server, `.htaccess` sends the home
page, `/playground.html`, `robots.txt` and `sitemap.xml` through `public/site.php`, which swaps in the address of the
domain the visitor opened. So each domain names itself in its canonical, `og:url`, share image, structured data,
`robots.txt` and sitemap, and lists the other domain under `sameAs`. Deploy writes the two addresses into
`public/hosts.txt`; any other host name gets the files as built. If the host ever turns `mod_rewrite` off, the
static files are served instead and both domains point at the main one, which is also safe.

Google may still treat the two domains as copies of each other, because their content is the same, and show only one
of them for a given search. Search Console then marks the other as "Duplicate, Google chose different canonical".
That is expected, not an error.

## Google Search Console

Do these steps once for each domain, as two separate properties.

1. Open https://search.google.com/search-console and add a **URL prefix** property for the domain, with `https://`.
   (A Domain property needs DNS access, which the free subdomains don't give.)
2. Pick the **HTML tag** method. Copy only the value inside `content="..."` into `src/seo.ts`: the main domain's in
   the first slot, the second domain's in the second. `site.php` serves each domain with only its own tag. Open a PR and merge
   it, wait for the Deploy workflow, then press **Verify**.
   (The **HTML file** method also works: put the downloaded `google....html` file in `public/` the same way.)
3. In **Sitemaps**, submit `sitemap.xml`. Each domain serves a sitemap with its own address.
4. In **URL inspection**, enter the home page address and press **Request indexing**. Do the same for `/playground.html`.

The host's browser check (the `aes.js` page) doesn't stop Google's crawler, but Search Console's **live test** can fail
on it. A failed live test alone is not a problem; the real crawl result shows under **Pages** after a few days.
Link previews in WhatsApp, Discord and X may still show no image, because the host's check blocks those fetchers.

## Share link (link previews in WhatsApp and other apps)

The host's free-plan browser check turns away the bots that build link previews, so a link to the site
itself shows no preview in WhatsApp, Facebook, X, Telegram, Discord or LinkedIn. Share this link instead:

    https://sadamdi.github.io/

It lives in the repo Sadamdi/Sadamdi.github.io. Its `index.html` (kept by hand) carries the title, description and
image and sends people straight on to the site's main address, keeping any `#section`, so
`https://sadamdi.github.io/#projects` works too. Each project also has its own page with its name and summary in the
preview: `https://sadamdi.github.io/p/soko/` opens Soko's details. Those pages come from `share/index.html` and
`share/build.mjs` here; the workflow "Project share pages" in that repo rebuilds them from main every 6 hours, or at
once from its Actions tab.

The Share buttons on the site ("Share this site" in Contact, "Share link" in a project's details) hand out these
links. A project that has no page there yet is shared as `https://sadamdi.github.io/#p/<project>`, and if
sadamdi.github.io doesn't answer, the site's own address is shared.

WhatsApp keeps a preview it has seen. To test a change, add something new to the link, like `?v=3`.
