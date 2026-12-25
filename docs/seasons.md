# Seasons

The site changes its mood by itself around the holidays, every year, on Jakarta's calendar. Outside those days it looks the way it always does and downloads no theme.

- `src/scripts/events/calendar.js`: the dates. `cal()` gives the flags of one day; the city's stories use the same ones.
- `src/scripts/season.js`: which themes are on, how two share a day, and the code that fills the page.
- `src/scripts/seasons/<id>.js`: one theme's pack (up to 60 kB gzip). `special-q<n>.js` holds the special days of a quarter (45 kB). None exist yet; each comes with its own pull request.
- `src/scripts/personal-days.js`: the owner's own dates. Empty; only the owner fills it in.

## Dates

| What | Where it comes from |
|---|---|
| Ramadan, Lebaran, Iduladha, 1 Muharram, 27 Rajab | A table by Hijri year. 2027 follows the joint decree (SKB 3 Menteri); 2028 to 2030 are forecasts. A year that isn't in the table is calculated with the browser's `islamic-umalqura` calendar. The table always wins |
| Imlek | A table to 2040. Never `Intl`'s Chinese calendar: some versions are a day off in 2027 and 2030 |
| Easter, Good Friday, Ascension | The Gregorian Easter formula |
| Nyepi, Waisak, Diwali, mid-autumn, the Olympics | Tables. A missing year shows nothing |

When a new decree is out, put its dates in the tables. Ramadan is stored as a full range, because it starts twice in 2030 and runs over New Year.

A flag that a story already uses never changes its meaning. Add a new one, and add its name to `CAL` in `events/story.js`.

## Themes

Nine big themes have a strength for each day: 0.2 on the first day, up in a straight line to 1 at the peak, back to 0.2 on the last. A theme without a peak is always 1. The two strongest show together, each with its part of the sum. A third is a guest: one sticker, and its game. A tie goes by the order in `THEMES`.

`seasonOf('2027-12-28')` returns `{date, main, second, share, strength, guests, special, mini, personal, quiet, combos}`. `plan(season)` turns that into one list per place:

- shared by percent and spread evenly: `cable` (16), `stickers` (6), `street` (12), `people` (a pattern of 20);
- the main theme only: `monitor`, `intro`, `timeline`, `carousel`, `contact`, `player`, `playground`, `sky`, `pad`, `moon`, `mars`;
- both: `desk` (main first, on the right), `toyPage`, `toyCity`, the terminal line.

A theme that is alone shows less when it is weak. Below 0.4: cable, two stickers, half of `street`. From 0.4 to 0.8 also the desk, terminal, timeline and people. Above 0.8 everything, and `plan.peak` is true. Its games are there at every level. Two themes together show everything.

A special day inside a big theme takes one sticker, a line in the terminal, one person in five and its game. Nyepi (`quiet: 'full'`) empties every place. On Good Friday, 1 October and 10 November (`quiet: 'calm'`) nothing new can be played.

## Writing a pack

Add a loader to `PACKS` in `season.js`. The module resolves to `{ slots: { cable(ctx) {…}, … } }`; leave out the places the theme doesn't dress. A slot function draws its part and returns a function that removes it. `ctx` has `el` (the place), `mine` (which numbers of a shared place are this theme's), `first`, `random` (the same numbers all day), `season`, `plan`, `reduce`, `city` and `finish()`, which the game calls when it is done.

- Draw with the voxel shapes or SVG in code. No new image files.
- Theme colours are for decorations only; text, buttons and the teal accent stay.
- At most two moving decorations on one screen. Nothing moves with reduced motion, on a weak phone or at graphics level 1, and everything stops off screen.
- A game never covers content, never holds the scroll, and works with finger, mouse and keyboard.
- Worship, places of worship and slaughter are never a game or a joke. When two holidays meet, their symbols stand side by side.

The page fills a place when the visitor gets near it. At midnight in Jakarta a decoration on screen stays until it is out of view, except on New Year's Eve.

## Preview, menu and stamps

- `#season-natal` shows one theme; `#season-2027-12-28` shows the whole site as on that day, with its events, and arrows for a day back and on. The playground takes the same addresses. A preview gives no stamps.
- The season menu is in the footer city under 🎚️: auto, off, or one theme. It lists the themes that have a pack. Saved as `sv-season`.
- Finishing a theme's game in its season gives a stamp with the year, and both games of a shared day give one for the pair. They show under the achievements (🏆), saved as `sv-stamps`.

`tests/season.spec.ts` checks all of this; `npm run check:size` checks the sizes.
