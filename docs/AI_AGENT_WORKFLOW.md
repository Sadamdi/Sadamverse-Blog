# Workflow for AI agents

How a request becomes a change on the live site, whichever AI does it. The rules are in [`AGENTS.md`](../AGENTS.md); this is the order of the work.

## Where things are

| Place | Holds |
|---|---|
| `AGENTS.md` | rules, and which manual fits which job. `CLAUDE.md` and `GEMINI.md` point to it |
| `.agents/skills/<name>/SKILL.md` | one short manual per kind of job |
| `agents/knowledge/` | the owner and decisions, features, design, a map of all files, traps |
| `agents/tools/` | make, look, check |
| `agents/work/` | scratch, ignored by git |
| `docs/` | how each part of the site works |

## The round

1. **Read.** `AGENTS.md`, `lessons.md`, the manual for the job, and the page in `docs/` about the place you touch.
2. **Understand.** Say in one sentence what the visitor will notice. For a bug, make it happen first. For anything new, look at what exists: `node agents/tools/gallery.mjs all`, `features.md`, `map.md`.
3. **Start apart.** A worktree and a branch from `origin/main`. The owner's folder holds files of their own; leave those alone.
4. **Make it.** Reuse before you add. The smallest change that does the whole job.
5. **Look.** Phone and computer, light and dark, and the way a visitor gets there: `look.mjs`, `clip.mjs`. A green test doesn't say that it looks right.
6. **Check.** `git add`, `npm run build`, `node agents/tools/check.mjs`, then the tests of this part.
7. **Write it down.** Docs in the same commit, a new trap with `lesson.mjs`, the map with `map.mjs`.
8. **Pull request.** What was wrong, what changed, what was checked, what was not. Never push to `main`.
9. **Merge.** When everything is green and the owner has said yes for this piece of work.
10. **Live.** Wait for the deploy, check both addresses, then remove the branch and the worktree.

`ship-change` has the commands for steps 3 to 10.

## Who decides

| The agent | The owner |
|---|---|
| how it is built, names, tests, small fixes along the way | whether it goes live |
| what a picture or movement looks like, within `design.md` | new facts: numbers, roles, dates, awards |
| which of the existing places it goes in | a new section, library, font or service |
| | anything about accounts, hosting, money, keys, deleting |

Ask one clear question when the answer changes the work. Otherwise choose, and say what you chose.

## One job, several manuals

- **A mascot that waves in a theme:** `make-mascot` to draw it, `season-work` to put it in, `check-page` to look, `ship-change` to deliver.
- **"The page stutters on my phone":** `check-page` to find it, `make-motion` to repair it, `ship-change`.
- **A new project in the portfolio:** `content-update`, `make-asset` for its cover, `ship-change`.

## The repo is public

Before anything goes in:

- No email, phone number, live address, host name, key, password, server address.
- No names of clients, no faces or names of people who weren't asked.
- **Open every picture, clip, PDF and archive and look at it.** `check.mjs` reads text only: a screenshot can show an email or an address.
- Photos carry data about the camera and the place. Save them again as WebP.
- Something from the owner's folder that isn't in git is private until they say otherwise, and then it is checked all the same.
- Got in anyway? Say so at once. Removing it in a new commit is not enough: it stays in the history, and a key has to be changed.

## Handing over

An agent that stops halfway leaves the branch pushed and a comment in the pull request: what is done, what is left, what was tried and didn't work. The next one reads that first and trusts the checks, not the comment.
