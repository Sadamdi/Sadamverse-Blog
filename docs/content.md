# Updating content

## Projects

`tools/build_projects.py` reads the owner's GitHub repos and writes `public/assets/projects.js`.

- **Hide a repo:** add it to `SKIP` in that script.
- **Order:** newest start first. The dates are in `START`; a repo without one goes last, so add its date when you add a project.
- **Curated data:** category, blurbs and the frontend/backend split live in the script too.

```powershell
python tools/build_projects.py
```

Mail addresses in a README are taken out before it is stored (`no_mail()`); `python tools/build_projects.py --readmes` does it again on the stored ones.

A project that comes off the site: take it out of `PRIVATE` (or add it to `SKIP`), out of `build_media.py`, and put its text in `GONE` in `tests/port.spec.ts`, which fails for any other entry that goes missing.

Only changed a picture in `LOCAL`? `python tools/build_projects.py --images` puts it into the current `projects.js` without going online.

The HIMATIF platform shows a different real page in each place: home (`himatif-2.jpg`) in Selected work, news (`himatif-berita.webp`) in Projects, the store and the Enco chat (`himatif-store.webp`, `himatif-enco.webp`) in the two Resume entries. The Resume pair is set in `PIC` in `src/scripts/main.js`. The host often cuts these uploads off and deploy never sends a picture twice, so `.htaccess` serves each address from a copy kept as text in `public/himatif*.php`. Gandengin's cover and screens are kept the same way, and so are the certificates and the SMART and SKAKMAT screens, in `public/pics/` with one rule for each folder. After changing a picture, run `node agents/tools/picture_to_php.mjs public/assets/<picture>`.

## Screenshots and clips

1. Put images or clips in `public/assets/shots/<project>/`. Use webp for images; use webm, plus an optional mp4, for video.
2. Add their entries and captions in `tools/build_media.py`.
3. Run:

```powershell
python tools/build_media.py
```

Kinds:
- `web`, `design`: browser frame
- `mobile`: phone frame
- `video`, `diagram`, `art`, `logo`

The 3D carousel takes the first `web`/`design` (or `mobile`) shot of up to 12 projects.

## Stats terminal

Edit the `.term .tr` rows in `src/components/Stats.astro`. Each row has:

- **key:** `.k`
- **value:** `.num`; give it `data-n` to count up
- **comment:** `.c`

Only real, checkable numbers go here.

## Timeline

Add a `.ti` block under the right `.tl-g` group, in order of its start, newest first. The page sorts each group by the first year in `.yr` and keeps the order of the file inside a year; it also picks left or right itself. The layout is computed by `layTL()`.

Awards are in three places that must say the same in the same order: `Resume.astro`, the award shelf in `src/pages/playground.astro`, and `award` in the structured data of `src/layouts/Base.astro`.

An award with a certificate gets a button: `<button class="tmore" type="button" data-cert="<id>">Certificate →</button>`, last in its `.tc`.

## Certificates

The wall below the timeline is `src/components/Certs.astro`; the list is `src/data/certs.js`, newest first. To add one:

1. Put its file in `tools/build_certs.py`, then `CERTS_DIR=<folder> python tools/build_certs.py <id>`. Certificates are shown as they are, nothing blurred: the owner's decision.
2. `node agents/tools/picture_to_php.mjs public/assets/certs-2/<id>.webp`.
3. Add its line to `src/data/certs.js`, with only what the certificate or the owner says.

Certificates of campus orientation, the university entrance test and personal papers stay off the site.

## CV

The two pages (`cv-<n>-p1.webp`, `cv-<n>-p2.webp`) and the PDF need new file names with every new version, because the deploy skips media that is already on the server. Change them in `CvViewer.astro`, `Nav.astro`, `playground.astro`, `public/sitemap.xml`, `tests/light-page.spec.ts` and `docs/structure.md`. Give both pages a text copy too: `node agents/tools/picture_to_php.mjs`, and its line in `public/.htaccess`.
