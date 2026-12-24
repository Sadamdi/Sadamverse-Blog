# Updating content

## Projects

`tools/build_projects.py` reads the owner's GitHub repos and writes `public/assets/projects.js`.

- **Hide a repo:** add it to `SKIP` in that script.
- **Curated data:** category, featured order, blurbs and the frontend/backend split live in the script too.

```powershell
python tools/build_projects.py
```

Only changed a picture in `LOCAL`? `python tools/build_projects.py --images` puts it into the current `projects.js` without going online.

The HIMATIF platform shows a different real page in each place: home (`himatif-2.jpg`) in Selected work, news (`himatif-berita.webp`) in Projects, the store and the Enco chat (`himatif-store.webp`, `himatif-enco.webp`) in the two Resume entries. The Resume pair is set in `PIC` in `src/scripts/main.js`. The host often cuts these uploads off and deploy never sends a picture twice, so `.htaccess` serves each address from a copy kept as text in `public/himatif*.php`. After changing a picture, paste the output of `base64 -w0 public/assets/<picture>` into its .php file.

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

Add a `.ti` (left) or `.ti r` (right) block under the right `.tl-g` group. The layout is computed by `layTL()`.
