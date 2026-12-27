# Design

What makes something look like it belongs here (the very first design is in [`docs/design/`](../../docs/design/README.md)). The values are in `src/styles/site.css`; this says when to use them.

## The idea

A tidy, warm page of a person who likes machines: paper-coloured, one teal, code-like labels, and pixel lettering for titles. The fun (city, themes, room) lives in places of its own and never gets in the way of reading.

## Colours

| Variable | Light | Dark | For |
|---|---|---|---|
| `--bg` | `#f7f5ef` | `#0e0f0e` | the page |
| `--panel` | `#fff` | `#171816` | cards, windows |
| `--line` | `#d8d4c8` | `#2c2d29` | borders |
| `--tx` | `#1c1b19` | `#ecebe6` | text |
| `--mu` | `#6b6860` | `#9a988f` | secondary text |
| `--ac` | `#0f766e` | `#2dd4bf` | the one accent: links, main button, what is on |
| `--acs` | `#e3f1ee` | `#0f2f2b` | a quiet teal ground |
| `--ink` | `#141413` | `#050505` | places that are dark in both themes: Contact, screens |

- Use the variables. A hex value belongs only in a drawing.
- Themes have colours of their own for decorations (`PAL` in `season-looks.js`). Text, buttons and links stay as they are.
- Terminal places are dark in both themes: ground `#0a0f12` to `#18201f`, text `#a9bcbb`, teal `#2dd4bf`.

## Type

| Variable | Font | For |
|---|---|---|
| `--sans` | Inter | text, buttons, forms |
| `--mono` | JetBrains Mono | kickers (`GET /skills`), tags, numbers, the terminal, small labels |
| `--pix` | Departure Mono | the logo, `h1`, `h2`, the arrival. Never for text to read, never under about 15 px |

`h1` `clamp(33px, 5vw, 66px)`, `h2` `clamp(30px, 3.6vw, 44px)`, text 17 px at 1.55. Canvas text takes the same families.

## Space and shape

- Content is `min(1200px, 100% - 48px)` wide (`.wrap`). Text columns stay under about 560 px.
- Corners: 4 px tags, 8 px buttons and inputs, 10 to 14 px small panels, 18 to 24 px cards and big blocks. Borders are 1 px `--line`.
- Shadows are soft and lie under things. No glow on the light page.
- Buttons are 48 px high and everything to tap is at least 40 px.
- A section is one `.s > .unit > .wrap` with a kicker, a title and one sticker.

## Phones are a layout of their own

- One breakpoint: 860 px. Check 412 and 1440 px, then 360, 768 and 1024.
- Long lists start folded, side things step aside while you scroll down, and what floats keeps away from the thumb and from the edge.
- Touch gets no hover. What a hover explains must be there without it.

## Motion

- In: `cubic-bezier(.23,1,.32,1)`, 150 to 300 ms. Across the screen: `cubic-bezier(.77,0,.175,1)`. Out is faster than in.
- `transform` and `opacity` only. Pixel things move in steps.
- One thing moves at a time where people read. Loops are slow, small, and stop off screen.
- With reduced motion everything is there, and stands still.
- Ready ones: `node agents/tools/motion.mjs list`.

## Drawing styles, one for each place

| Place | Style |
|---|---|
| Themes, arrival, cable, characters | pixels: rows of letters, no outline or a dark one, 2 to 4 tones |
| Beside titles, the floating figure | voxels: small cubes, light from the upper left, a white die-cut edge |
| City, Moon, Mars | flat SVG: plain fills, thin darker edge, rounded corners, seen from the side |
| Hero desk, 3D room | three.js boxes with soft light and real shadows |

Don't mix them in one place. To see everything there is: `node agents/tools/gallery.mjs all`.

## Words

Short, concrete, first person, English. Say what a thing does, not how great it is. Labels look like requests (`GET /projects`). A joke is dry and small. No filler under pictures.

## What it must not look like

Purple gradients, glass cards, everything centred, three equal boxes with icons, glowing borders, emoji as icons in the page (the city log and small stamps may), text that praises itself.
