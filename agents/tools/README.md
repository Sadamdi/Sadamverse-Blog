# Tools

Run them from anywhere in the repo: `node agents/tools/<name>.mjs`. Without words each prints its manual, the comment at its top. Results go to `agents/work/out/` (ignored by git). `PW_CHANNEL=chrome` uses the Chrome on your machine; clips need `ffmpeg`.

## Make

| Tool | For | First try |
|---|---|---|
| `mascot.mjs` | characters with poses: build, check, film, and export for the page | `mascot.mjs sheet robot` |
| `pixel.mjs` | letter pictures: from an image, show, flip, mirror, outline, check, save | `pixel.mjs show gift,lamp` |
| `voxel.mjs` | things of cubes: from eight sides, spinning, as a sticker; also from a pixel picture or a character | `voxel.mjs sheet gift --deep 3` |
| `motion.mjs` | fifteen ready movements: frame by frame, as a film, as CSS with a free name | `motion.mjs list` |
| `sound.mjs` | interface sounds as WAV and wave, and new ones from notes | `sound.mjs site` |
| `hero_picture.mjs` | the desk picture for browsers without WebGL | |
| `picture_to_php.mjs` | keeps a picture as text when the host cuts it off | `picture_to_php.mjs --check` |

## Look

| Tool | For | First try |
|---|---|---|
| `gallery.mjs` | everything already drawn, with its name | `gallery.mjs city` |
| `look.mjs` | stills on phone and computer, animations frame by frame, a theme's pictures, the live site | `look.mjs still home` |
| `clip.mjs` | the page as a video or gif, scrolling or clicking | `clip.mjs home --scroll 1600` |

## Keep in order

| Tool | For |
|---|---|
| `check.mjs` | all quick checks before a pull request, also for private words and AI names |
| `map.mjs` | writes `agents/knowledge/map.md` from the comments at the top of the files |
| `lesson.mjs` | adds a trap to `lessons.md` |
| `lib.mjs` | what the tools share: browser, sheets, letter pictures, clips |

## In other folders

| Tool | For |
|---|---|
| `tools/build_projects.py`, `build_media.py`, `build_images.mjs` | projects, screenshots and clips, covers. They read files that lie next to them, so they stay there |
| `tools/build_stickers.mjs` | the section stickers, with `npm run dev` running |
| `tools/align_lyrics.py` | lyrics timed word by word |
| `tools/_adb.py`, `_cap.py`, `_pw.py` | screenshots of other apps for the project details, from an Android emulator or a browser |
| `scripts/vendor-icons.mjs` | logos |
| `scripts/check-*.mjs` | what CI checks: keyframes, sizes, stories |

## A new tool

Say at the top what it does and how to run it, take everything through arguments, use `lib.mjs`, put results in `agents/work/out/`, add it to a table here, `git add` it, and run `map.mjs`. That tool and `check.mjs` read only what git knows, so the owner's own files in the folder stay out.
