---
name: ship-change
description: Use for every change to this repo, from the first edit to the check on the live site. Covers the branch, the checks before "done", the commit, the pull request, merging, the deploy and cleaning up.
---

# Ship a change

## 1. Start apart from the main folder

The main folder has local files of the owner (a changed `public/music/tracks.js`, loose notes). Leave them alone and work in a worktree beside the repo:

```bash
git fetch
git worktree add -b feat/<topic> ../sadamverse-<topic> origin/main
cd ../sadamverse-<topic> && npm ci
```

To save the install on Windows, link the modules instead of `npm ci` (PowerShell, in the worktree):

```powershell
New-Item -ItemType Junction -Path node_modules -Target ..\sadamverse\node_modules
```

A change to `package.json` needs a real `npm ci`.

## 2. Understand, then change

- Read `agents/knowledge/lessons.md` and the part of `docs/` about the place you touch.
- For a bug: make it happen first, the way the visitor did. Then fix the cause.
- Reuse what is there (`season-kit.js`, `season-city.js`, `ART`, the city's API) before you write something new.
- Change the docs in the same commit.

## 3. Done means

- [ ] `npm run build`, then `node agents/tools/check.mjs`: keyframes, sizes, stories, pictures, links, the map, AI names, keys
- [ ] the tests about this place pass at both sizes (`check-page` skill), and a fixed bug has a test
- [ ] you looked at it yourself, on a phone and on a computer, light and dark
- [ ] no error in the console, no sideways scroll, still fine with reduced motion
- [ ] docs, and `agents/knowledge/` if there was something to learn, are up to date
- [ ] what you couldn't check is said out loud

## 4. Commit and open the pull request

```bash
git add src docs tests            # only what belongs to it, never -A in the main folder
git commit -m "Part: what is different now"
git log origin/main..HEAD --format=%B    # no co-author, no "generated with", no AI name
git push -u origin feat/<topic>
gh pr create --title "Part: what is different now" --body-file <file>
```

- The title starts with the part of the site ("City:", "Player:", "Seasons:") and says what a visitor notices.
- The body: what was wrong, what changed, what was checked.
- Nothing private in the diff or the messages: no host, live address, email, key or client name.

CI builds the site and runs every test at both sizes on five machines. That takes 35 to 50 minutes. If one part fails, read its log before you run it again: a test that fails on a slow machine usually has a timing mistake.

## 5. Merge and check the live site

Merge only when all checks are green and the owner agreed. Changes in `docs/`, `tools/` and `.md` files alone don't start a deploy; everything else does, to both addresses one after the other, about ten minutes in all (`docs/deploy.md`).

```bash
gh pr merge <number> --merge
gh run watch <id of the Deploy run> --exit-status
node agents/tools/look.mjs live https://<first>,https://<second>      # ask the owner for the addresses, don't write them down
```

New pictures: open each one on both addresses. If one is cut off, see "A picture arrives broken" in `make-asset`.

## 6. Clean up

If you linked the modules, take away the link first (this deletes only the link):

```powershell
(Get-Item ..\sadamverse-<topic>\node_modules).Delete()
```

Then, in the main folder:

```bash
git pull --ff-only
git worktree remove ../sadamverse-<topic>
git branch -d feat/<topic> && git push origin --delete feat/<topic>
```
