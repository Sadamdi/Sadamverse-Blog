# Deploy

The site is built with Astro: `npm ci`, then `npm run build`. Everything to upload is in `dist/`.

## Automatic

The **Deploy** workflow in GitHub Actions (`.github/workflows/deploy.yml`) runs on every push to `main` (and by hand
from the Actions tab). It builds the site and uploads `dist/` over FTPS to sadamverse.kesug.com, then
sadamverse.wuaze.com. It uses lftp, which retries dropped connections (InfinityFree resets them often). Code and HTML are always sent, HTML
last. Media is sent only if it is not on the server yet: to replace an image or mp3 under the same name, upload it by hand.
Nothing is deleted on the server.

It never uploads `visits.json`, `stats-cache.json` or `music/tracks.js`. The live track list is curated on the
server, so a change to it has to be uploaded by hand (see below). `public/.htaccess` stops anyone from opening
`visits.json` and `stats-cache.json` in a browser; only `stats.php` reads them.

It needs three repository secrets, added once under Settings > Secrets and variables > Actions:
`FTP_SERVER`, `FTP_USERNAME` and `FTP_PASSWORD` (from the InfinityFree control panel, FTP details).
If the host refuses TLS, the repository variable `FTP_PROTOCOL` overrides the protocol.

## Manual

The site is hosted on InfinityFree (account `if0_37208551`), under two domains with separate document roots:

| Domain | Folder in File Manager |
|---|---|
| sadamverse.wuaze.com | `/sadamverse.wuaze.com/htdocs` |
| sadamverse.kesug.com | `/sadamverse.kesug.com/htdocs` |

## Steps

1. Open the InfinityFree dashboard, then **File Manager** (it opens filemanager.ai).
2. Go to the domain folder.
3. Run `npm run build`, then **Upload Files** from `dist/` and pick the changed files:
   - usually `index.html` and the new files in `_astro/` (their names change on every build);
   - `js/` when the player or the playground curtain changes;
   - `assets/city.js` (into `htdocs/assets`) whenever the city changes, after bumping `city.js?v=N` in `src/scripts/main.js`;
   - `music/tracks.js`, mp3s, covers and lyrics into the same folders under `htdocs/music`;
   - `playground.html` or `stats.php` when they change;
   - `assets/projects.js` and `assets/media.js` after running the generators;
   - new files under `assets/shots/`.
4. Press **Upload Files** in the dialog. Existing files are overwritten.
5. Repeat for the other domain.
6. Open both domains with a cache-busting query (`?v=<anything>`) and check the change. A quick check from the browser console on each domain is `fetch('/assets/city.js?t='+Date.now()).then(r=>r.text())`, then searching for a string you just added.

Notes:
- For many files, zip them and use **Upload & Unzip**. Root-level files sometimes get skipped by the extractor; upload those individually.
- Upload only what is in `dist/`. Never upload `src/`, `node_modules/`, `tools/`, `docs/` or `.git`.
- Old files in `_astro/` can be deleted once the new build is up.
