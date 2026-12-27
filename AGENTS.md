# AGENTS.md

Guide for AI coding agents (Claude Code, Cursor, Copilot, Codex, Gemini and others) working on this repo.

## Start here

1. Read this file, then in [`agents/knowledge/`](agents/README.md): [`project.md`](agents/knowledge/project.md) (what the owner wants and what was decided), [`features.md`](agents/knowledge/features.md) (everything there is), [`lessons.md`](agents/knowledge/lessons.md) (traps). For anything visible also [`design.md`](agents/knowledge/design.md). To find a file: [`map.md`](agents/knowledge/map.md).
2. Open the skill for your job. Each is a short manual; a tool that knows `.agents/skills/` finds them by itself, any other just reads the file.
3. Work in the order of [`docs/AI_AGENT_WORKFLOW.md`](docs/AI_AGENT_WORKFLOW.md): from the request to the live site, who decides what, and what may never go into a public repo.
4. Say how you will do it if it takes more than one step, do it, and check it before you call it done.

| Job | Skill |
|---|---|
| every change, from branch to live site | [`ship-change`](.agents/skills/ship-change/SKILL.md) |
| look at the page, chase a bug, write or run tests | [`check-page`](.agents/skills/check-page/SKILL.md) |
| a section, card, dialog or layout, phone and dark mode | [`design-page`](.agents/skills/design-page/SKILL.md) |
| a character or mascot with poses | [`make-mascot`](.agents/skills/make-mascot/SKILL.md) |
| animations and transitions | [`make-motion`](.agents/skills/make-motion/SKILL.md) |
| draw, render, record or fix a picture, 3D thing, icon, sound or song | [`make-asset`](.agents/skills/make-asset/SKILL.md) |
| yearly themes, looks, special days, their games and dates | [`season-work`](.agents/skills/season-work/SKILL.md) |
| stories and events in the city, on the Moon and Mars | [`city-story`](.agents/skills/city-story/SKILL.md) |
| projects, screenshots, skills, timeline, texts, songs | [`content-update`](.agents/skills/content-update/SKILL.md) |

Tools for all of this are in [`agents/tools/`](agents/tools/README.md): characters, pixel pictures, voxels, movements, sounds, a gallery of what is drawn, stills, films and clips of the page, and `check.mjs` before a pull request.

## Project

A static, single-page portfolio built with Astro (static output, no server code besides `stats.php`).
`npm run build` writes plain files to `dist/`, which is what goes to the web host.

- Markup: one component per section in `src/components/`, put together in `src/pages/index.astro`.
- CSS: `src/styles/site.css`. JS: `src/scripts/` (bundled) and `public/js/` (classic scripts, copied as is).
- `public/` holds everything served under its own name: `stats.php`, `music/`, `assets/`. The playground is `src/pages/playground.astro`, built to `playground.html` (`build.format: 'file'`), and shares the three.js chunk with the hero.
- `public/assets/hero-desk-2.webp` is the hero desk picture shown when WebGL can't start (`.hero.no3d`). One picture serves both themes, so it is rendered in the light theme, without the halo and the glowing desk edge. It is rendered from the scene; if the desk changes, render it again under a new file name with `agents/tools/hero_picture.mjs`, because the deploy skips media that is already on the server.

Project data is in `public/assets/projects.js` (`window.PROJECTS`) and `public/assets/media.js` (`window.MEDIA`). Both are generated; never edit them by hand, see `docs/content.md`.

## Hard rules

- **No AI attribution anywhere:** no `Co-Authored-By` for an AI, no `noreply@anthropic.com`, no "Generated with ...". This applies to commits, PRs, releases and files. Check `git log -1 --format=%B` before every push.
- **Never invent facts.** Numbers, roles, dates and awards come from the owner only. The stats terminal, timeline and project metrics must stay true.
- **Keep it light.** Astro builds the site to static files; no client-side framework (React, Vue and the like) and no server runtime, because the host serves only static files and PHP. Add a library only when the plan in the rework doc names it. A new 3D effect uses CSS 3D, or three.js from npm. It must:
  - pause when offscreen (IntersectionObserver);
  - respect `prefers-reduced-motion`.
- **Mobile is its own layout.** The breakpoint is `max-width:860px`. Verify at 412 px and 1440 px (`npx playwright test` does both) with:
  - no horizontal overflow (`document.documentElement.scrollWidth - innerWidth === 0`);
  - no console errors.
- **Don't expose the email in plain HTML.** It is assembled in JS (`EM` in the misc block).
- Never push secrets, `.env` files, or the `tools/_cap/` screenshots.

## Style

- **Palette:**
  - Neutrals: warm (`--bg`, `--panel`, `--line`, `--mu`).
  - Accent: one teal, `--ac`.
  - Dark mode via `[data-theme=dark]`.
- **Fonts:** Inter Variable for text, JetBrains Mono Variable for code-like labels (`GET /projects` kickers, the terminal) and Departure Mono for pixel lettering (the logo, the name, the arrival), self-hosted from npm via `--sans`, `--mono` and `--pix` in site.css. Use those variables, including in canvas text, never a hard-coded family.
- **Icons:** logos live in `src/assets/icons/`. To add one, add it to the list in `scripts/vendor-icons.mjs`, run `node scripts/vendor-icons.mjs` and reference the file name in main.js with `I('name.svg')`. Don't load logos from a CDN. The script also rewrites `sizes.json`, which evens out how big the logos look, and draws the two heaviest ones (Linux, Zustand) as small webp files. Run it after adding a logo by hand too.
- **Sections:** each one is `<section class="s" id="…"><div class="unit"><div class="wrap">`. The unit slides under the next section while it leaves (see "Scroll scenes" in `docs/structure.md`), so never put `position:fixed` inside one.
- **Section kickers:** numbered in page order (`<span class="kn">01</span>GET /skills`). Renumber them all when a section is added or moved.
- **Links into a project:** `#p/<name>` opens that project's details (name lowercased, anything that isn't a letter or digit becomes `-`, e.g. `#p/kelilink`). Renaming a project breaks its old link.
- **Contact form:** the hidden `_gotcha` field is Formspree's spam trap. Keep it hidden and empty.
- **Copy:** short, concrete and first person. No hype words, no filler captions under images.

## Workflow

1. `npm ci` once, then `npm run dev` and edit `src/` (or run the generators in `tools/`).
2. `npm run check:css`, then `npm run build`.
3. Check desktop and mobile: `npx playwright test` builds nothing itself, so build first. CI runs the same check on every pull request, split over five machines (`--shard`), and keeps screenshots of the old and new page.
   The site changes with the calendar, so tests import `test` from `tests/base.ts`, which sets the date to 15 June 2027. Use its `onDay()` for another day.
4. Commit on a branch, open a pull request, and merge it when CI is green and the owner agrees. A push to `main` goes online at once, so never push there directly. The `ship-change` skill has every step.

`tools/_shot.py`, `_err.py` and `_pw.py` still read the old single `index.html` and are kept only for reference.

## Footer city (easter egg)

The server rack in the footer grows into a small city: 11 stages, from one rack to a ground station with rockets, an ISS and defences, then an orbital spaceport (stage 11, `stage11()`): four shuttle flights from the pad build it in the sky strip, then a shuttle leaves for the planet. The city can't crash after stage 11 (before, after stage 10). The spaceport sits lower and smaller on phones (`.spport.lo`) because the HUD covers the top of the sky there. Events `spaceport shuttle` and `Mars shuttle` need stage 11 and share the `pad` tag with launches.

- **Code:** `src/scripts/city/index.js`, an ES module with one default export `({$, reduce})`. The drawings (inline SVG strings), data tables and small pure helpers are in `src/scripts/city/data.js`; anything that reads or changes the city's state stays in `index.js`, because it all shares one closure. Its CSS is in `src/styles/site.css`. The loader at the end of `src/scripts/main.js` imports it with a dynamic `import()` only when the footer is within 900 px of the viewport, or when the URL has `#evtest`, so Vite bundles it as its own chunk in `_astro/` with a hashed name. No version bump is needed.
- **Deploy:** pushes to `main` deploy automatically (see `docs/deploy.md`); the city chunk gets a new hashed name in `_astro/` whenever it changes, so browsers always fetch the new one.
- **Events:** the `EVENTS` table holds `[name, condition(h, day), run, prep]`.
  - A scheduler rolls every 12 s.
  - Weights live in `WEIGHT`.
  - An event that ran in the last 6 rolls gets ×0.15; one that has never run gets ×2.5.
  - Names starting with `cheat:` only appear in the ⚙ menu.
  - The ⚙ "run" button queues an event if its place is busy.
  - The ⚙ stage jump stops what is playing: every wait goes through `sleep()`, and `stopScenes()` rejects the pending ones so `finally` blocks tidy up. Use `sleep()` for waits inside a scene, and reset any new "busy" flag in a `finally`.
- **Running together:** `runEv(e)` claims a tag from `TAG(name)`: `pad`, `mrt`, `sky`, `crowd`, or a tag of its own. How many events run at once comes from the graphics level (`LEVELS` in `src/scripts/events/perf.js`: 8 levels, 1 to 10 events, one every 12 s down to 3 s; the level also sets the frame cap and footprints on the Moon and Mars, sparks, stars in the ride and how many people there are). Every place (tag) holds one scene at a time on every level; a story whose kind is a place takes that place's tag. A visitor's own pick (⚙ run, tapping a passer-by) skips the level's limit and, when its place is taken, queues ahead of the scheduler.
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
- **Game layer:** `src/scripts/city-game.js` is bundled with the site and loaded right after the city module. It never reaches into the city's DOM; it talks to `ft._city` and listens for the `city` event on `.ft`.
  - The yearly themes (`docs/seasons.md`) draw in the street through `ft._city` too: `wd`, `X`, `put`, `ped`, `move`, `act` (something that moves), `say`, `snd` (one of the city's sounds), `dress` (a set of functions that get every new passer-by), `tell` (a story or event by name), `hush` (0 to 1, how empty the street stays) and `boom`. `season-city.js` wraps the common ones, and its `choose()` puts a few buttons in the bar for one choice. In the hero `HOOK.lamp` dims the PC's lights, and what `_room.add()` returns has the group as `.g`, for something that moves. Every theme has five or six looks (`season-looks.js`), every special day five lighter ones (`season-days.js`), and what drifts through the page is in `season-air.js` (`.sza`), the season button in `season-menu.js` (`.szm`). The arrival animation (`intro-scene.js`, `.m3w`) reads the same looks. A theme's own pieces start with their pack's prefix: `sn-` New Year, `sx-` Christmas, `si-` Lunar New Year, `sr-` Ramadan, `sl-` Lebaran, `sa-` Iduladha, `sh-` summer break, `sm-` Independence Day, `sg-` Halloween, `sp-`, `sw-` and `sy-` pairs, `sq-`, `so-` and `su-` special days of January to March, April to June and July to September, `sb-`, `sd-` and `sk-` those of October to December, `sj-` the six of `special-holidays.js`, `szk-`/`szc-` the kits, `szg-` the games of the looks.
  - `ft._city` (set by `city/index.js`): `stage()`, `life()`, `sats()`, `time()`, `busy()`, `people()`, `goTo(n)`, `log(t)`, `events()` (the events that can run now, without cheats), `run(name)` (waits for a free tag, resolves `true` when it ran), `canShield()/shield()`, `damage()/repair()`, `zoom(z?)` (read or set the zoom, 1 up to `zmax()`), `pan(dx)`.
  - `ft.dispatchEvent(new CustomEvent('city',{detail:{type}}))` with `type` = `ping`, `stage` (`n`, `jump` when the ⚙ menu jumped), `event`, `launch`, `shot` (`me` when the visitor tapped the meteor), `blocked`, `bankrupt`.
  - Zoom and pan live in `city/index.js`: `Wd.b` is the fit-to-width scale, `Wd.z` the zoom, `Wd.k = b × z` the scale on screen and `Wd.px` the pan in screen px. Everything that converts screen to street units divides by `Wd.k`, so it keeps working when zoomed. Use `Wd.b` (as `MOB()` does), not `Wd.k`, to decide how busy a phone-sized street should be. Input: HUD buttons, ctrl/⌘ + wheel, two-finger pinch, drag or shift + wheel to pan; `.ft.big` has `touch-action: pan-y` so the page still scrolls up and down.
  - HUD `.chud`: stage, coins, people, satellites (stage 9+), clock, 🛒 shop, 🏆 21 achievements (`st11` is the spaceport), －/＋ zoom, ⛶ fullscreen. Coins: ping 1, stage 25+5n, event 5, own shot 3, defence shot 1, dome block 2, launch 10. Shop: random event 20, shield 15, repair 25, launch 40; a run that fails is refunded.
  - Save: `localStorage['city-save']` = `{stage,best,coins,earned,pings,events,shots,ach}`. With a save at stage 2+, a "▶ continue / start over" bar appears.
  - Meteors and other threats carry `.tap`; a tap takes one HP off them.
  - Worlds (`src/scripts/worlds/`, its own chunk, imported by city-game.js the first time the visitor switches worlds): the 🌍 button appears once `localStorage['city-worlds']` has a Moon or Mars landing (the Moon mission and Mars mission events write it and emit `world`). `worlds/index.js` draws `.wl-w` over `.site`, calls `ft._city.pause(true)` (the loops stop, `.site.wo` hides the street) and plays `ride.js`, the cabin view: full the first time to each world, then the visitor's choice in `localStorage['city-ride']` (`full`, `short` or `skip`), a fade under reduced motion. `scene.js` and `art.js` draw the world in 380-unit-tall world units like the street. Every class starts with `wl-` and every keyframe with `wl` (`.wl` alone is the player's). A yearly theme's things there come from `season-worlds.js` (`szw-`), its room from `season-rooms.js` (`docs/seasons.md`).
  - Extra events (added to `EVENTS` in `city/index.js`): flood, earthquake, blackout, concert, DevFest, bazar Ramadan (only during Ramadan), malam takbiran (only on the night before Lebaran). The ⚙ menu runs any of them at any time.
- **Testing:** `#evtest` exposes `window.__ev`:
  - `list()`, `run(name)`, `set(stage, hour)` and `st()`.
  - Jump to a stage with the ⚙ stage menu, then run events.
  - Leave the page idle for a few minutes and read `#ftL3` to see the scheduler working.

Gotchas we hit:

- **One namespace for CSS.** The page, the player and the city share class names and `@keyframes` names. A second `@keyframes bob` once replaced the walking animation, and two `pop`s changed the speech bubbles. Every keyframe name must be unique; check with:

  ```bash
  npm run check:css
  ```

  It fails on any duplicate.

- **Class names collide.** `.dock` is the side nav. Giving the ISS `.dock` hid it on desktop and pinned it to the right edge on mobile. The ISS uses `.issdk`, and `.fdk` is the food truck, not `.ftk` (the fire truck). Check the class names before you reuse one.
- **Hoisted `var`.** A `var x = null` placed later in the file resets a value assigned earlier. Declare it without the initialiser.
- **Animation durations.** `go()` and `move()` clamp their durations, because `animate()` throws on a negative or NaN duration (it happened with a missing `_x`).
- **Leftover upper stages.** A new launch removes every old `.msn` and `.bstr`.

## Where things are documented

- `docs/AI_AGENT_WORKFLOW.md`: the order of the work, for any agent.
- `docs/design/`: the first design and prototype, to look back at.
- `docs/structure.md`: files and every section of the page.
- `docs/content.md`: projects, screenshots, the stats terminal and the timeline.
- `docs/player.md`: the music player, songs and lyrics.
- `docs/seasons.md`: the yearly themes, their dates, previews and how to write one.
- `docs/deploy.md`: auto deploy and the secrets it needs. Never write the host name or domains into the repo.
- `.agents/skills/`: how each kind of job is done, step by step.
- `agents/knowledge/`: features, design, map of the files, lessons, decisions and the yearly upkeep.
- This file: rules, the footer city, gotchas.

Keep these up to date in the same commit as the change, so another agent can pick the work up. A new trap goes in `agents/knowledge/lessons.md`.

## Skills

General skills (design, motion, writing) that helped build this site are not in the repo. On the owner's computer they live in `SKILLS\` (see its `README.md`), each linked into `~/.claude/skills`:

- `anti-slop`, `impeccable`, `taste-skill`, `humanizer`;
- for motion: `emil-skills` (`animate`, `animation-performance`), `motion-design-skill`;
- `adam-workflows`: `playwright-viewport-check`, `lyric-forced-alignment`, `no-ai-attribution-commit`, `anchored-html-patch`.
