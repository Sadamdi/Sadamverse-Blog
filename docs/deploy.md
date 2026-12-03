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
   - usually just `index.html`;
   - `assets/projects.js` and `assets/media.js` after running the generators;
   - new files under `assets/shots/`.
4. Press **Upload Files** in the dialog. Existing files are overwritten.
5. Repeat for the other domain.
6. Open both domains with a cache-busting query (`?v=<anything>`) and check the change.

Notes:
- For many files, zip them and use **Upload & Unzip**. Root-level files sometimes get skipped by the extractor; upload those individually.
- Do not upload `tools/`, `docs/` or `.git`.
