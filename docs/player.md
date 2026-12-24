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
cover slot of `.mp-now`: it replaces the 72×72 album thumbnail (48×48 at `w-s`) while a YouTube track plays, and
is pushed off-screen (`left:-9999px`, `.off`) when that slot is not on screen.

Rules that keep it working:

- **Never put the iframe inside a `display:none` ancestor.** Hiding it stops playback dead: the player goes to
  state 3 then back to -1 and the time stays at 0. `.mp-ytf` must not be added to any `display:none` list
  (`mini`, `h-xs`, `w-xs`), and it must stay on `<body>` — not inside `#mp`, which gets `hidden` when the card closes.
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

## Lyrics

`music/lyrics/<name>.json` holds `{d, src, l:[{s, e, x, w:[[start, end, word], …]}]}`:

- times are in seconds;
- `l` is one entry per line, `w` one entry per word.

Make it with `tools/align_lyrics.py`: lrclib.net text, timed by forced alignment (stable-ts + demucs). The skill `lyric-forced-alignment` describes the steps. Without a file, lyrics are fetched from lrclib.net at play time.

Each visitor's per-song timing offset is saved in `localStorage` under `ly-off`.

## Window behaviour

The player is a window with these states:

- **Resize:** drag any edge or corner (`.mp-eg` grips).
- **Snap:** after a drag it glides to the nearest corner. The `.snap` class carries the eased transition.
- **Dots:** minimise (`mini`) and zoom (`big`). Zoom remembers the size it had before.
- **Height classes:** `h-s` and `h-xs` change the layout at small heights. Don't add an `height:auto` rule for them, because it blocks vertical resize.

The size and position are stored in `localStorage`, together with the queue (`mp-list`).

## Check after changing it

At 412 px and 1440 px, test the following:

- dragging, resizing from every edge, snapping;
- minimise and zoom;
- that the lyric line stays near the top;
- no horizontal overflow.

`tools/_pw.py` takes the screenshots.
