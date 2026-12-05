# Deploy

The site is hosted on InfinityFree (account `if0_37208551`), under two domains with separate document roots:

| Domain | Folder in File Manager |
|---|---|
| sadamverse.wuaze.com | `/sadamverse.wuaze.com/htdocs` |
| sadamverse.kesug.com | `/sadamverse.kesug.com/htdocs` |

## Steps

1. Open the InfinityFree dashboard, then **File Manager** (it opens filemanager.ai).
2. Go to the domain folder.
3. **Upload Files** and pick the changed files:
   - usually `index.html`;
   - `assets/city.js` (into `htdocs/assets`) whenever the city changes, after bumping `city.js?v=N` in `index.html`;
   - `music/tracks.js`, mp3s, covers and lyrics into the same folders under `htdocs/music`;
   - `playground.html` or `stats.php` when they change;
   - `assets/projects.js` and `assets/media.js` after running the generators;
   - new files under `assets/shots/`.
4. Press **Upload Files** in the dialog. Existing files are overwritten.
5. Repeat for the other domain.
6. Open both domains with a cache-busting query (`?v=<anything>`) and check the change. A quick check from the browser console on each domain is `fetch('/assets/city.js?t='+Date.now()).then(r=>r.text())`, then searching for a string you just added.

Notes:
- For many files, zip them and use **Upload & Unzip**. Root-level files sometimes get skipped by the extractor; upload those individually.
- Do not upload `tools/`, `docs/` or `.git`.
