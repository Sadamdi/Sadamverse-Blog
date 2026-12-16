# Updating content

## Projects

`tools/build_projects.py` reads the owner's GitHub repos and writes `public/assets/projects.js`.

- **Hide a repo:** add it to `SKIP` in that script.
- **Curated data:** category, featured order, blurbs and the frontend/backend split live in the script too.

```powershell
python tools/build_projects.py
```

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
