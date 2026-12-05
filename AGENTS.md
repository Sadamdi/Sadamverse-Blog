# AGENTS.md

Guide for AI coding agents (Claude Code, Cursor, Copilot, Codex, Gemini and others) working on this repo.

## Project

A static, single-page portfolio. Everything visible is in `index.html`: CSS in `<style>`, JS in inline `<script>` blocks.
Project data is in `assets/projects.js` (`window.PROJECTS`) and `assets/media.js` (`window.MEDIA`). Both are generated; never edit them by hand, see `docs/content.md`.

## Hard rules

- **No AI attribution anywhere:** no `Co-Authored-By` for an AI, no `noreply@anthropic.com`, no "Generated with ...". This applies to commits, PRs, releases and files. Check `git log -1 --format=%B` before every push.
- **Never invent facts.** Numbers, roles, dates and awards come from the owner only. The stats terminal, timeline and project metrics must stay true.
- **Keep it light.** No framework, no bundler, no new heavy library. A new 3D effect uses CSS 3D, or the existing three.js scene. It must:
  - pause when offscreen (IntersectionObserver);
  - respect `prefers-reduced-motion`.
- **Mobile is its own layout.** The breakpoint is `max-width:860px`. Verify at 412 px and 1440 px with:
  - no horizontal overflow (`document.documentElement.scrollWidth - innerWidth === 0`);
  - no console errors.
- **Don't expose the email in plain HTML.** It is assembled in JS (`EM` in the misc block).
- Never push secrets, `.env` files, or the `tools/_cap/` screenshots.

## Style

- **Palette:**
  - Neutrals: warm (`--bg`, `--panel`, `--line`, `--mu`).
  - Accent: one teal, `--ac`.
  - Dark mode via `[data-theme=dark]`.
- **Fonts:** monospace for code-like labels (`GET /projects` kickers, the terminal).
- **Copy:** short, concrete and first person. No hype words, no filler captions under images.

## Workflow

1. Edit `index.html` (or run the generators in `tools/`).
2. Serve locally: `python -m http.server 8130`.
3. Check desktop and mobile; `tools/_pw.py` can take screenshots with Playwright.
4. Commit, then deploy as in `docs/deploy.md`.

## Footer city (easter egg)

The server rack in the footer grows into a small city: 10 stages, from one rack to a ground station with rockets, an ISS and defences.

- **Code:** `assets/city.js`, an ES module with one default export `({$, reduce})`. Its CSS stays in `index.html`. The loader at the end of the main module imports it only when the footer is within 900 px of the viewport, or when the URL has `#evtest`. Bump `city.js?v=N` in that loader after every change, or browsers keep the old file.
- **Deploy:** upload both `index.html` (to `htdocs`) and `assets/city.js` (to `htdocs/assets`) to both hosts.
- **Events:** the `EVENTS` table holds `[name, condition(h, day), run, prep]`.
  - A scheduler rolls every 12 s.
  - Weights live in `WEIGHT`.
  - An event that ran in the last 6 rolls gets ×0.15; one that has never run gets ×2.5.
  - Names starting with `cheat:` only appear in the ⚙ menu.
  - The ⚙ "run" button queues an event if a scene is still busy.
- **Running together:** `runEv(e)` claims a tag from `TAG(name)`: `pad`, `mrt`, `sky`, `crowd`, or a tag of its own. Up to 3 events run at once, and never two with the same tag (`canRun`). The ⚙ queue waits only for a clashing tag.
- **Interception:** everything that flies at the city goes through `threat(el, to, {hp, ms, nodome})`: shots (`zap`), meteors and their fragments, falling satellites, rogue ISS modules, the mothership's charge shot. `guard()` fires the next cooled-down gun each tick. The dome stops a threat when it crosses `domeY`. `anyTarget({orbit})` can pick buildings, Aegis, shield generators and (in orbit) Sentinels.
- **War:** `invasion()` downs saucers and the mothership through `fallShip()`, then `groundBattle(points)`: aliens roam, then the army arrives (infantry, `TANK`, `JET` strafing runs). Civilian deaths are capped, and a crane clears the wrecks afterwards.
- **Space:**
  - Missions: `launch(kind, pay)`, where `pay` is `sats`, `iss`, `crew`, `repair` or `sentinel`.
  - The ISS has 8 modules (`MODS`, ports in `PART`).
  - Docking: `rendezvous()` → `bringISS()` → `issPt()`.
  - The ISS retires 30 real minutes after it is complete.
- **Defences:**
  - Aegis: up to 3, on a roof or on the plaza ground.
  - Sentinel: up to 3, in orbit.
  - Shield generators: up to 2.
  - Each has HP (`hurt`, `hpPaint`, repaired by technicians).
  - The dome energy (`shp`) refills slowly.
- **Damage:**
  - `wreck`, `collapse` and `rebuild`: a ruin is rebuilt about 25 s later, and roof guns go down with their building.
  - `rail damage` clips a gap into `.trk`; the span and a train can fall, then a crane, a low loader, scaffolding and a new span repair it.
  - A 5 s safety net sends a fire truck to anything left burning.
- **Testing:** `#evtest` exposes `window.__ev`:
  - `list()`, `run(name)`, `set(stage, hour)` and `st()`.
  - Jump to a stage with the ⚙ stage menu, then run events.
  - Leave the page idle for a few minutes and read `#ftL3` to see the scheduler working.

Gotchas we hit:

- **One namespace for CSS.** The page, the player and the city share class names and `@keyframes` names. A second `@keyframes bob` once replaced the walking animation, and two `pop`s changed the speech bubbles. Every keyframe name must be unique; check with:

  ```bash
  grep -o "@keyframes [a-zA-Z0-9_-]*" index.html | sort | uniq -d
  ```

  The output must be empty.

- **Class names collide.** `.dock` is the side nav. Giving the ISS `.dock` hid it on desktop and pinned it to the right edge on mobile. The ISS uses `.issdk`, and `.fdk` is the food truck, not `.ftk` (the fire truck). Check the class names before you reuse one.
- **Hoisted `var`.** A `var x = null` placed later in the file resets a value assigned earlier. Declare it without the initialiser.
- **Animation durations.** `go()` and `move()` clamp their durations, because `animate()` throws on a negative or NaN duration (it happened with a missing `_x`).
- **Leftover upper stages.** A new launch removes every old `.msn` and `.bstr`.

## Where things are documented

- `docs/structure.md`: files and every section of the page.
- `docs/content.md`: projects, screenshots, the stats terminal and the timeline.
- `docs/player.md`: the music player, songs and lyrics.
- `docs/deploy.md`: InfinityFree, both domains, which files go where.
- This file: rules, the footer city, gotchas.

Keep these up to date in the same commit as the change, so another agent can pick the work up.

## Skills

The skills used to build this site live in `D:\Adam_Project\SKILLS\` (see its `README.md`), each linked into `~/.claude/skills`:

- `anti-slop`, `impeccable`, `taste-skill`, `humanizer`;
- `adam-workflows`: `infinityfree-deploy`, `playwright-viewport-check`, `lyric-forced-alignment`, `no-ai-attribution-commit`, `anchored-html-patch`.
