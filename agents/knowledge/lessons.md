# Lessons

Traps that already cost time on this project. Add yours at the end of its group: what happened, why, what to do.

## The host

- **A new browser never lands on the page directly.** The host shows a check page first, which comes back to the same address with `?i=1`. The referrer is then the site itself. Code that reads `document.referrer` has to count that as a visit from outside. It repeats when its cookie runs out, after six hours.
- **New pictures often arrive cut off,** and the deploy never sends a media file twice, so a broken one stays. Give a changed picture a new file name. If it still breaks, keep it as text with `agents/tools/picture_to_php.mjs`. After a deploy with a new picture, open the picture on both addresses.
- **Bots don't get past the check page,** so a link to the site has no preview in chat apps. The share pages in `docs/seo.md` exist for that. It can't be fixed in this repo.
- **`public/music/tracks.js` is not deployed.** The list on the server is kept by hand. A local change to it belongs to the owner: never commit it.

## Loading and motion

- **The 3D desk blocks the page for a moment while it is built.** Anything that animates at that time stutters. Wait for `window.__ready` (with a limit), or move only `transform` and `opacity`, which run without the page's scripts.
- **Scripts arrive after the first picture.** Something that must have the right colours from the first frame needs them in the page or in `sessionStorage` from the page before, like the reload bar.
- **A time limit started before a busy moment ends too early.** Finish on `transitionend` or `finished`, with a time limit only as a net.
- **The keys of a reload are still down when the new page starts.** Ctrl, F5 and repeated keys must not count as "skip".
- **`overflow: hidden` on the page leaves a strip** where the scrollbar was. Lay a fixed layer over the page instead.

## Tests and checks

- **An automated browser doesn't see what a visitor sees.** The arrival animation is skipped when `navigator.webdriver` is set. `agents/tools/look.mjs` and `tests/arrival.spec.ts` hide it.
- **The site changes with the date.** Tests import from `tests/base.ts`, which sets an ordinary day and the first look. A test written with the plain Playwright `test` breaks on the next holiday.
- **Don't act on a short moment from outside the page.** Between two `page.evaluate` calls a slow machine loses seconds and the animation is over. Put a small watcher in `addInitScript` that does it all in one go and writes down what it saw.
- **A test that blocks requests with `page.route(..., abort)` and reloads can hang when its browser closes.** Leave the requests alone if the test doesn't need it.
- **Two desktop-size browsers with the live city open crashed a tab once.** The cause was never found. Run at most two test browsers on one computer.
- **"It works" in numbers isn't "it looks right".** A reload once played a shorter version of the arrival. Every test was green, and the owner still saw "the intro again", because the pictures were the same. Look at the frames yourself (`agents/tools/look.mjs film`) and ask what a visitor would call it.
- **When the owner says something is odd, believe it and copy what they did:** the same address with its `#part`, a phone, a reload, a second visit. The cause was found that way each time.
- **One long test that walks through many looks runs out of time on a slow CI machine.** Some machines are half as fast as others, so a test that needs more than half its limit there fails now and then: give every game or theme a test of its own instead of a longer limit.
- **A slow CI machine puts the page in the power saver.** `perf.js` measures the frames while the city is on screen and switches motion off below 40 a second, so a game can lose the cue a test waits for. A test that needs the cue sets `localStorage['sv-saver']` to `off` before the page loads.
- **Something hidden low in a section is only free for a short scroll.** The next section slides over it, and any change in the page's height moves the edge by a few pixels. Put it higher in the section instead of lowering the number in the test.

## Data and pictures

- **Every row of a letter picture must have the same length.** One short row shifts the drawing.
- **A picture picked by chance has to be picked once.** Drawn again by a later script it changes in front of the visitor.
- **`public/assets/projects.js`, `media.js` and `readmes.js` are generated.** A change by hand is gone after the next run.
- **`sizes.json` belongs to the logos.** Run `node scripts/vendor-icons.mjs` after adding one, or it looks too big or too small.
- **A picture can hold what the checks look for in text.** A screenshot can show an email, an address or a face, and no search finds it. Open every picture before it goes into the repo.

## Windows

- **Git Bash turns an argument that starts with `/` into a Windows path.** Write `#season-natal`, not `/#season-natal`.
- **A linked `node_modules` in a worktree:** take the link away before `git worktree remove`, or the real folder may be emptied. See the `ship-change` skill.
- **Python reads files as cp1252** unless you say `encoding='utf8'`. This repo is full of emoji. Write with `newline='\n'`.
