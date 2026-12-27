---
name: make-mascot
description: Use to make a character or mascot and bring it to life - a pixel or voxel creature with poses such as idle, walk, wave, jump, sad and sleep - or to change one, film it, or put it on the page, in the city, in the 3D room or in a theme.
---

# Make a character

A character is a set of small letter pictures (head, eyes, arms …) in `agents/characters/<name>.mjs`. Poses move the parts, so a new pose is a line, not a new drawing. `robot` (from the front) and `cat` (from the side) are there to start from.

## 1. Decide who it is

Write three lines first: who it is, where it lives on the site, and what it does when nobody touches it. Look at who is there already: `node agents/tools/gallery.mjs characters`, `city` and `worlds`. A character needs a reason to be in its place; one that only decorates gets old fast.

## 2. Draw it

```bash
node agents/tools/mascot.mjs new owl
node agents/tools/mascot.mjs sheet owl      # after every change: all frames, and the real size on light and dark
node agents/tools/mascot.mjs check owl
```

- **Shape first.** Fill it with one colour. If you can't tell who it is, the details won't help.
- 14 to 24 cells high. A head of a third to a half of that makes it friendly.
- Two tones per colour and one bright spot. Eyes are the strongest contrast; leave a cell of space around them.
- Parts that move are parts of their own: eyes, blink, arms down, arms up, each leg, tail.
- A drawing on paper or an image helps: `node agents/tools/pixel.mjs from drawing.png --width 18`. Clean it up by hand; it is never right at once.
- It must work at two and three times its size, on both grounds. White parts vanish on a light page: give them a tone or an edge (`pixel.mjs outline`).

## 3. Give it poses

| Pose | Frames | ms a frame | The trick |
|---|---|---|---|
| idle | 4 to 6 | 250 to 300 | the body sinks one cell, the feet stay; one blink in the round |
| walk | 4 | 110 to 140 | legs take turns, the body goes up when a leg passes, arms go against the legs |
| wave | 2 to 3 | 150 to 180 | only the arm and the face |
| jump | 5 to 6 | 80 to 100 | down first, then up, then down again on landing. Without the first and last frame it has no weight |
| glad, sad | 2 | 200, 400 | eyes and height of the head; sad is slow |
| sleep | 3 | 500 and up | low, eyes shut, a small Z that rises |

`node agents/tools/mascot.mjs film owl walk --as gif` shows it moving. A loop must end where it starts. Look at it for half a minute: what bothers you by then bothers a visitor.

## 4. Put it in its place

| Place | How |
|---|---|
| anywhere on the page | `mascot.mjs export owl --poses idle,wave --prefix ow`, put the file in `src/scripts/`, import it where it is needed. It stops off screen and stands still with reduced motion |
| a theme or special day | one frame as a picture in `THING` (`season-work` skill) |
| 3D room, the desk | `node agents/tools/voxel.mjs sheet owl --deep 4`, then `shape()` in the pack or `room-kit.js` |
| city, Moon, Mars | redraw it as flat SVG in the style of `city/data.js`; pixels look foreign there |
| a sticker | `node agents/tools/voxel.mjs still owl --deep 4` |

- It never covers text or a button, never follows the pointer over what people read, and never talks unasked more than once a visit.
- If it can be tapped, it answers at once (`motion.mjs`: hop, wiggle, pop) and is a real button with a name.
- The city has real people of its own. A character with a face people know, or of a brand, doesn't belong here.
- Load it when it is near (`IntersectionObserver` and `import()`), and check `npm run check:size`.
