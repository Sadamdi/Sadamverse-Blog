---
name: check-page
description: Use after any visible change, and to look into a bug a visitor saw. Covers local servers, stills and frame-by-frame films with agents/tools/look.mjs, the Playwright tests, previews of any day or theme, and how to write a test that also holds on a slow machine.
---

# Check the page

## Serve it

```bash
npm run dev                              # while you edit, http://localhost:4321
npm run build && npm run preview         # what visitors get. Use this for tests, films and speed
```

`PW_CHANNEL=chrome` makes the tools and tests use the Chrome on this machine (PowerShell: `$env:PW_CHANNEL='chrome'`). Without it, run `npx playwright install chromium` once.

## Look at it

`agents/tools/look.mjs` opens the page like a visitor and puts one sheet of pictures in `agents/work/out/`. Open the sheet; don't trust "no errors" alone.

| You want to see | Command |
|---|---|
| a few places, on a phone and a computer | `node agents/tools/look.mjs still "home,#work,playground.html"` |
| a theme and one of its looks | `node agents/tools/look.mjs still "#season-imlek-3"` |
| another day and hour | `node agents/tools/look.mjs still home --day 2027-06-15T19:00 --theme dark` |
| an animation, frame by frame | `node agents/tools/look.mjs film home` |
| the reload | `node agents/tools/look.mjs film home --reload --step 130 --frames 12` |
| all pictures of a theme's looks | `node agents/tools/look.mjs art natal,hantu` |
| a video or gif of the page | `node agents/tools/clip.mjs "#work" --scroll 1600 --as mp4` |
| the live site after a deploy | `node agents/tools/look.mjs live https://<first>,https://<second>` |

Previews by address: `#season-<theme>`, `#season-<theme>-<look>`, `#season-2027-12-28` (the whole site as on that day), `#p/<project>` (a project's details), `#evtest` (the city's test handle, `window.__ev`).

A phone on the desk beats all of this for touch. `tools/_adb.py` drives an Android emulator.

## Test it

```bash
npx playwright test arrival phone                   # the files about your place, both sizes
npx playwright test arrival --project=mobile        # one size
npx playwright test -g "reload"                     # by name
```

Build first; the tests read `dist/`. Run the files about your place yourself and leave the whole set to CI, it takes most of an hour on one machine. At most two test browsers at a time.

| Place | Test files |
|---|---|
| arrival and reload | `arrival`, `light-page` |
| hero, page motion, phone layout | `hero-sky`, `page-fx`, `scroll-scenes`, `phone`, `skills-map` |
| player | `player` |
| themes | `season`, `season-themes`, `editions`, `edition-games`, `season-places`, `special-days` |
| city, Moon, Mars | `events`, `stories`, `world-stories`, `actions-events`, `city-life`, `city-cheats`, `crew`, `soak-stories` |
| old page against new page | `port` |

## Write a test

- Import `test` and `expect` from `tests/base.ts`, never from Playwright: it sets an ordinary day. `onDay()` gives another one.
- Wait for a state (`expect.poll`, `toHaveCount`), never for a number of seconds.
- For something short, put a watcher in `addInitScript` that acts and writes down what it saw in one go.
- Check what a visitor would notice, then make the test fail once by undoing the fix.
