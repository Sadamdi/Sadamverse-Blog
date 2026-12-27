---
name: content-update
description: Use to change what the portfolio says - projects, screenshots, covers, skills and logos, the timeline, the stats terminal, the CV, songs and lyrics, or texts on the page.
---

# Update the content

`docs/content.md` has the steps for projects, screenshots, the terminal and the timeline; `docs/player.md` for songs and lyrics.

| Change | Do |
|---|---|
| a project, its text or order | edit `tools/build_projects.py`, run it (needs `gh`, logged in) |
| a project's screenshots or clips | edit `tools/build_media.py`, run it, look at the details dialog on a phone too |
| a project's cover | `make-asset`, then `python tools/build_projects.py --images` |
| a skill | the list in `src/scripts/main.js`, its logo through `scripts/vendor-icons.mjs`; `tests/skills-map.spec.ts` counts them |
| timeline, terminal | `src/components/`, see `docs/content.md` |
| a song | mp3, cover, entry in `tracks.js`, lyrics with `tools/align_lyrics.py`. The owner puts the list on the server |

- **Only facts from the owner.** No rounded-up numbers, invented roles, dates, users or awards. If something is missing, ask or leave it out.
- Texts are short, concrete and in the first person. Read them aloud. No hype, no captions that repeat the picture.
- `projects.js`, `media.js` and `readmes.js` are generated; never edit them.
- Renaming a project breaks its old `#p/<name>` link and its share page.
- A changed picture needs a new file name.
- Before a screenshot goes in, look for names, emails, keys and addresses of other people.
