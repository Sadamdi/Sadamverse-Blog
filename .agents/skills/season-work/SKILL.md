---
name: season-work
description: Use to add or change a yearly theme, one of its looks, a special day, a game of a theme, a date in the calendar, or what a theme does in the arrival animation, the 3D room, the city, the Moon or Mars.
---

# Themes and special days

Read `docs/seasons.md` first; it is the reference. This is the order that works.

## Where things are

| You want to change | File |
|---|---|
| dates | `src/scripts/events/calendar.js`, windows in `THEMES`, `SPECIAL`, `MINI` in `season.js` |
| a look: its thing, what hangs, what drifts by | `season-looks.js` (`NAMES`, `LOOKS`, `THING`, `ART`, `AIR`), special days in `season-days.js` |
| the first look and the page game | `src/scripts/seasons/<id>.js` |
| games of the other looks | `seasons/games-<id>.js`, tools in `season-games.js` |
| two themes at once | `seasons/pairs-*.js` |
| the arrival | `LOOK` and `FIRST` in `intro-scene.js`: one line each per theme |
| 3D room, Moon and Mars, city | `season-rooms.js`, `season-worlds.js`, `season-city.js` |

## A new look

1. Pick a scene of its own, not another colour of an old one. Look at what is there: `node agents/tools/look.mjs art <id>`.
2. Add it at the same place in `NAMES`, `LOOKS` and `AIR`, draw the thing, and raise the number in `EDITIONS`.
3. A big theme also needs a game in `games-<id>.js` and a player for it in `tests/edition-games.spec.ts`.
4. `node agents/tools/look.mjs still "#season-<id>-<n>"` and `film "#season-<id>-<n>"`, light and dark.
5. `npx playwright test season editions edition-games`, `npm run check:size`, and the tables in `docs/seasons.md`.

## Rules that are easy to break

- A flag of the calendar that a story already uses never changes its meaning. Add a new one.
- A date needs a source: the joint decree, or two sources that don't copy each other. Without one the year stays empty.
- Worship, places of worship and slaughter are never a game or a joke. Nyepi is silent and Good Friday and the days of remembrance are calm: no game, nothing in the air.
- Theme colours are for decorations. Text, buttons and the teal accent stay.
- A game works with a finger, a mouse and the keyboard, without motion too, never covers content and never holds the scroll.
- At most two moving decorations on one screen. Everything stops off screen.
- Class names start with the pack's prefix (`AGENTS.md` lists them).
