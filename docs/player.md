# Music player

The floating player (`#mp`) and its collapsed pill (`#mpPill`) live in `index.html`. Its code is the script block that starts with `// ---- music player`.

## Songs

`music/tracks.js` sets `window.TRACKS`. Each entry has:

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
- `local`: a song the visitor dropped in. It stays in their own IndexedDB and never leaves the device.

The YouTube box (`#mpYtBox`) can be made small, but it must stay visible. YouTube's terms don't allow a hidden player.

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
