---
name: make-asset
description: Use to make or change anything visible or audible on this site - pixel pictures, voxel objects, stickers, 3D props, SVG drawings, logos, project covers, screenshots, clips, the hero desk picture, the share image, sounds, songs and lyrics - or when a picture arrives broken on the live site.
---

# Make an asset

**Draw it in code first.** A picture written in code weighs almost nothing, takes the colours of the day and can't be broken by the host. A file is for photos, screenshots, covers and music.

| Asset | Made with | Lives in | See it |
|---|---|---|---|
| Small pixel picture (themes, arrival, cable, what drifts by) | rows of letters | `ART`, `THING` in `season-looks.js`, `DRAW` in `season-days.js` | `node tools/look.mjs art <theme>` |
| Pixel town of the arrival | canvas, one pixel to a cell | `intro-scene.js` (`SKY`, `LOOK`, `BUILD`) | `node tools/look.mjs film "#season-<theme>"` |
| Voxel object | cubes from `add` and `box` | `SHAPES` in `voxel-shapes.js`, `shape()` in a theme's pack | the page, or as a sticker |
| Section sticker | `node tools/build_stickers.mjs` (dev server on) | `src/assets/stickers/*.webp` | the page |
| Prop in the 3D room | three.js through `room-kit.js` | `season-rooms.js`, `playground.astro` | `node tools/look.mjs still playground.html` |
| People, vehicles, houses in the city | SVG strings | `city/data.js`; Moon and Mars in `worlds/art.js` | `#evtest`, or the ⚙ menu |
| Hero desk without WebGL | `node tools/build_hero_picture.mjs hero-desk-<n>` (dev server on) | `public/assets/` | open the file |
| Logo of a tool | list in `scripts/vendor-icons.mjs`, then run it | `src/assets/icons/` | Skills section |
| Project cover | PNG in `tools/covers/`, name in `COVERS`, `node tools/build_images.mjs` | `public/assets/*.webp` | Projects section |
| Project screenshots and clips | `python tools/build_media.py` | `public/assets/shots/` | the project's details |
| Interface sound | notes for WebAudio, no files | `sfx.js`; the city has its own `snd` | click it |
| Song, cover, lyrics | `docs/player.md`, `tools/align_lyrics.py` | `public/music/` | the player |
| Share image | plain JPEG, 1200 x 630 | `public/assets/og-sadamverse-<n>.jpg` and `og.php` | `docs/seo.md` |

## Pixel pictures

```js
gift: ['.22.22.', '...2...', '1112111', '1112111', '2222222', '1112111', '1112111'],
```

- One letter is one cell, `.` is empty. Letters are colours from `PAL` (`r` red, `g` green, `y` gold, `w` white, `k` near black …). `1` and `2` take the two colours of whoever uses the picture.
- **Every row has the same length.** Small ones are 5 to 11 cells wide, a look's big thing 9 to 14.
- Start with the outline, then one light and one dark tone. It must be clear at 20 px; if you have to explain it, draw it again.
- `picture()` and `flatSvg()` draw them on canvas and as SVG. Scale by whole numbers and keep `image-rendering: pixelated`.

## Voxel objects

A shape is a function of `add(x, y, z, colour)` and `box(x, y, z, w, h, d, hollow, colour)`, in cubes. Colours are numbers in `voxel-shapes.js` (listed at its top) and hex values in a theme's pack. Keep it under about 14 cubes on a side. One mesh per object (`InstancedMesh`), so it costs one draw.

## three.js scenes

- Procedural only: boxes, cylinders and textures drawn on a canvas. No model files, no textures from the web.
- Stop off screen and in a hidden tab, draw at most what `gl-pace.js` allows, no shadows on a weak device (`lite()`).
- Give back what you made: `geometry.dispose()`, `material.dispose()`, and tell the scene its shadows changed.

## SVG for the city

Inline strings with a small `viewBox` in street units, flat fills, a thin darker edge, `aria-hidden="true"`. Parts that move are their own `<g>` with a class, and CSS moves them. Class names start with the prefix of their part of the city (`AGENTS.md` lists them), and every `@keyframes` name is unique.

## Motion

- `transform` and `opacity` only. In: `cubic-bezier(.23,1,.32,1)`. Across the screen: `cubic-bezier(.77,0,.175,1)`. Pixel things move in `steps()`.
- Interface motion stays under 300 ms. Only a first visit or a win may take longer, and it can be skipped.
- Nothing moves with `prefers-reduced-motion`, off screen, or at graphics level 1.

## Files

- WebP for pictures (quality 80 to 84), WebM and a small MP4 for clips. Covers at most 1280 px wide.
- **A changed picture gets a new file name.** The deploy skips a name the server already has.
- No picture from the web without a licence that allows it, and no picture made to look like a real screenshot. Screenshots show the real project with test data.

## A picture arrives broken

The host cuts some uploads off. Keep the picture as text:

```bash
node tools/picture_to_php.mjs public/assets/<picture>.webp     # makes or updates the copy and prints the line for .htaccess
node tools/picture_to_php.mjs --check                          # is every copy the same as its picture?
```
