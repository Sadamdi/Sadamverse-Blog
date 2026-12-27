---
name: design-page
description: Use to add or change a section, card, dialog, button, menu, form or layout of the portfolio, to restyle something, or to repair how it looks on a phone, a tablet or in dark mode.
---

# Change the page

Read `agents/knowledge/design.md` first: colours, type, space, motion, words.

## Before you draw

1. Say what the visitor should know or do after this part. If two parts say the same, one goes.
2. Look at the page as it is: `node agents/tools/look.mjs still "home,#<section>"`, and with `--theme dark`.
3. See what is there to reuse: buttons (`.btn`), tags, cards, the terminal, `shelf()`, stickers, `gallery.mjs`.

## A section

- `src/components/<Name>.astro`, added to `src/pages/index.astro`: `<section class="s" id="…"><div class="unit"><div class="wrap">`, a kicker with its number, an `h2`, one sticker.
- New number, so renumber all kickers. Add it to the nav, the dock (`Nav.astro`) and the table in `docs/structure.md`, and give it a higher `z-index` than the one before.
- Never `position: fixed` inside a `.unit`.
- Scripts load when it is near, not with the page.

## On a phone it is another layout

- Think of the phone first: what is the one thing on this screen? Then the wide layout.
- One column, full-width buttons, at least 40 px to tap, no text under 12 px, inputs at 16 px or iOS zooms in.
- Nothing scrolls sideways: `min-width: 0` on grid children, `overflow-wrap: anywhere` on names and links.
- What floats (player, dock) covers the bottom and the right edge: keep important things away from there.

## Everyone can use it

- A button is a `<button>`, a link an `<a>`, with a name. An icon alone gets an `aria-label`.
- The focus ring stays visible. Escape closes what opened, and the focus goes back.
- Contrast of at least 4.5 to 1 for text, in both themes and on every theme's ground.
- It works without the script as far as it can, and with reduced motion.

## Finish

- 360, 412, 768, 1024 and 1440 px, light and dark, a long name, an empty list, a slow connection.
- A holiday lays decorations over the page: look at `#season-natal` and `#season-merdeka` too.
- New CSS goes to the part it belongs to in `site.css`. Search for the class name first; everything shares one namespace.
- Then `ship-change`.
