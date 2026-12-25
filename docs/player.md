# Music player

The floating player (`#mp`) and its collapsed pill (`#mpPill`) live in `src/components/MusicPlayer.astro`. Its code is `public/js/player.js` (songs, search, lyrics) and `public/js/mp-window.js` (dragging and resizing the window).

On phones the pill shrinks to its cover while the page scrolls down (`html.scr-dn`, see `docs/structure.md`). `putP()` keeps the edge it hangs from in place while the width changes.

## Songs

`public/music/tracks.js` sets `window.TRACKS`. Each entry has:

| Key | Meaning |
|---|---|
| `a` | artist |
| `t` | title |
| `f` | mp3 path under `music/` |
| `c` | cover under `music/covers/` |
| `d` | length in seconds |
| `ly` | `1` if `music/lyrics/<same name>.json` exists |

The script tag loads it with `?v=N`: bump `N` when the list changes.

Other sources, shown by the label under the title:

- `yt`: YouTube, played with the official embed (`youtube-nocookie.com`).
- `audius`: a full track streamed from Audius.
- `itunes`: a 30 s preview.

YouTube search goes through public Piped instances (`PIPED` in `player.js`). They are asked all at once and the first
answer with songs wins, with a 7 s limit in total. A host that errors is skipped for 30 minutes
(`localStorage['mp-piped-dead']`). If none answers, the results show Audius and iTunes only.
- `local`: a song the visitor dropped in. It stays in their own IndexedDB and never leaves the device.

The YouTube player (`#mpYtBox`, `.mp-ytf`) is the official embed (`youtube-nocookie.com`). It is docked into the
cover slot of `.mp-now`: it replaces the 72×72 album thumbnail (48×48 at `w-s` and `h-c`) while a YouTube track plays, and
is pushed off-screen (`left:-9999px`, `.off`) when that slot is not on screen.

Rules that keep it working:

- **Never put the iframe inside a `display:none` ancestor.** Hiding it stops playback dead: the player goes to
  state 3 then back to -1 and the time stays at 0. `.mp-ytf` must not be added to any `display:none` list
  (`mini`, `h-s`), and it must stay on `<body>` — not inside `#mp`, which gets `hidden` when the card closes.
  To make it invisible, move it off-screen; to bring it back, measure `#mpC` and copy its rect.
  `placeYt()` does exactly that and runs on resize, on `#mp` class/hidden changes (MutationObserver) and when the
  slot resizes (ResizeObserver).
- **Autoplay is muted.** The iframe is created muted by the browser, so the first `play()` unmutes it inside that
  same user gesture (`ytArm()`); later tracks stay unmuted. Calling `playVideo()` from a timer instead of a click
  leaves it silent.
- `YT.Player` **replaces** the target `<div id="mpYt">` with an iframe. `#mpYt` is the iframe afterwards, so
  look for `document.getElementById('mpYt').tagName === 'IFRAME'`, not a child `<iframe>`.
- Play, pause, seek, volume and the progress line all go through the `au` façade, which forwards to `yt.p`. That is
  why the page's own controls work while the embed is a 72px square.

**Policy note.** YouTube's developer policies forbid modifying or blocking any part of a YouTube player
(§III.I.6), separating or isolating its audio (§III.I.7) and playing content from a background player
(§III.I.9). A shrunken visible embed keeps the player and its controls intact; a fully hidden one does not.

## Covers

A download that breaks off halfway can still count as finished. The browser then shows half a picture and keeps it for
30 days. So `cover()` in `player.js` reads a bundled cover whole and checks its last bytes before it is shown. A cut one is fetched
again past the cache, twice at most. `CV` (`?v=2`) is part of the address: bump it to drop copies visitors already have.

A song without a cover, or one that can't be fetched, gets one drawn from the initials of its title (`drawn()`). `art()`
puts a cover in the window, the pill and the list; covers in the list load when their row comes into view.

## Lyrics

`music/lyrics/<name>.json` holds `{d, src, l:[{s, e, x, w:[[start, end, word], …]}]}`:

- times are in seconds;
- `l` is one entry per line, `w` one entry per word.

Make it with `tools/align_lyrics.py`: lrclib.net text, timed by forced alignment (stable-ts + demucs). The skill `lyric-forced-alignment` describes the steps. Without a file, lyrics are fetched from lrclib.net at play time.

Each visitor's per-song timing offset is saved in `localStorage` under `ly-off`.

The line being sung stands 12% down the pane (`UP` in `player.js`, the same share as the space above the first line in
`player.css`). The space is a percentage of the pane's height, so the line keeps its place while the player changes size. Before the first
line, three dots count down to it. The timing buttons and "back to the beat" have a row of their own (`.mp-ft`) under
the lyrics and never cover them.

## Window and sheet

`mp-window.js` puts the player on the page in one of two ways:

- **Window** (wider than 860 px): drag the bar and it glides to the nearest side. Resize from any edge or corner, or with
  the arrow keys on the corner grip (Shift for bigger steps). It keeps its side while it is resized. At least 280×200. Two
  clicks on the bar bring its own size back. The dots minimise (`mini`) and zoom; zoom remembers the size before it.
- **Sheet** (up to 860 px wide, or a touch screen at most 500 px high; class `sheet`): the full width at the bottom, with three heights:
  small (`sh-s`), half (`sh-h`) and full (`sh-f`). Pull its top, tap the handle or use the arrow keys on it. Thrown past the small height it
  closes. On a low screen there is no half.

The layout follows the size through classes that `fit()` sets:

| Class | When | Effect |
|---|---|---|
| `w-s` | narrower than 340 px | small cover, no volume |
| `h-c` | lower than 420 px (600 px in the sheet) | small cover |
| `h-v` | lower than 420 px with tabs, 236 px without | no visualizer |
| `h-s` | lower than 300 px | only the controls |
| `wide` | at least 620 px wide and lower than 440 px | two columns, lyrics on the right |

Rules that keep it working:

- **Measure with `offsetWidth` and `offsetHeight`, never `getBoundingClientRect()`.** The opening turn squashes the box on
  screen, and a size measured then hides the tabs for good.
- **Keep nothing from an earlier size.** Every class comes from the size of now, with 10 px of slack against flicker.
- The visualizer stops when its canvas has no room; a `ResizeObserver` starts it again.

The place and size are stored in `localStorage` (`sv-mp-lay2`, in the playground `sv-mp-lay-pg`): `a` the anchor shared with the pill, `w` the window's
size, `sh` and `sl` the sheet's height upright and on its side. Anything unreadable in there is ignored. `mp-list` holds the queue.

## Check after changing it

At 412 px and 1440 px, test the following:

- dragging, resizing from every edge, snapping, and the three heights of the sheet;
- small and large again in one drag, then closed and opened;
- minimise and zoom;
- that the lyric line stays near the top;
- no horizontal overflow.

`tests/player.spec.ts` does all of this, on the home page and in the playground.
