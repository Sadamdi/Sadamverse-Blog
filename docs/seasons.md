# Seasons

The site changes its mood by itself around the holidays, every year, on Jakarta's calendar. Outside those days it looks the way it always does and downloads no theme.

- `src/scripts/events/calendar.js`: the dates. `cal()` gives the flags of one day; the city's stories use the same ones.
- `src/scripts/season.js`: which themes are on, how two share a day, and the code that fills the page.
- `src/scripts/seasons/<id>.js`: one theme's pack (up to 60 kB gzip). `special-q<n>.js` holds the special days of a quarter (45 kB), `pairs-<name>.js` the pairs that have something of their own. They are: `newyear.js`, `imlek.js`, `ramadan.js`, `lebaran.js`, `adha.js`, `liburan.js`, `merdeka.js`, `hantu.js`, `natal.js`, `pairs-lunar.js`, `pairs-autumn.js`, `pairs-december.js`, `special-q1.js` (Valentine, leap day, Nyepi, Easter), `special-q2.js` (April Fools, Songkran, Earth Day, Vesak, Islamic new year, World Music Day), `special-q3.js` (summer games, Moon landing, Sysadmin Day, Cat Day, Programmers' Day, Mid-Autumn Festival) and `special-q4.js` (Batik Day, Diwali, 11.11, 12.12).
- `src/scripts/season-kit.js`: what the packs share on the page (voxel pictures as SVG, lights on the cable, objects on the desk, hiding places, a game's panel, saved progress, coins). `src/scripts/season-city.js`: the same for the footer city. `src/scripts/fireworks.js` and `src/scripts/lanterns.js`: fireworks and paper lanterns on a canvas, with the same calls.
- `src/scripts/events/packs/pack-earth-6.js`: one city scene for each mini day (Kartini, Children's Day, the Perseids, Youth Pledge Day, Heroes' Day, Teachers' Day, the Geminids and Mother's Day are in `pack-earth-3.js`). `day: 1` plays it first on its day.
- `src/scripts/personal-days.js`: the owner's own dates. Empty; only the owner fills it in.

## Dates

| What | Where it comes from |
|---|---|
| Ramadan, Lebaran, Iduladha, 1 Muharram, Maulid, Isra Mikraj | A table by Hijri year. 2027 follows the joint decree (SKB 3 Menteri); 2028 to 2030 are forecasts. A year that isn't in the table is calculated with the browser's `islamic-umalqura` calendar. The table always wins |
| Imlek | A table to 2040. Never `Intl`'s Chinese calendar: some versions are a day off in 2027 and 2030 |
| Easter, Good Friday, Ascension | The Gregorian Easter formula |
| Nyepi, Waisak | A table. 2027 follows the joint decree; 2028 to 2030 are forecasts, each found in at least two independent sources. A missing year shows nothing |
| Diwali, mid-autumn, the Olympics | Tables. A missing year shows nothing |

**Every year, when the new SKB 3 Menteri is out, put its dates in the tables** in `calendar.js`: Ramadan, Lebaran, Iduladha, 1 Muharram, Maulid, Isra Mikraj, Imlek, Nyepi and Waisak. The one for 2027 came out on 15 September 2026. The dates for 2028 to 2030 are forecasts until then, Nyepi and Waisak too; from 2031 on those two show nothing until they are filled in. Waisak is the day of the full moon in Indonesian time (WIB): in 2028 and 2029 the moon is full soon after midnight, so calendars that count in UTC are a day early. Ramadan is stored as a full range, because it starts twice in 2030 and runs over New Year.

A flag that a story already uses never changes its meaning. Add a new one, and add its name to `CAL` in `events/story.js`.

## Themes

Nine big themes have a strength for each day: 0.2 on the first day, up in a straight line to 1 at the peak, back to 0.2 on the last. A theme without a peak is always 1. The two strongest show together, each with its part of the sum. A third is a guest: one sticker, and its game. A tie goes by the order in `THEMES`.

### Sharing a day

    strength   first day 0.2, straight up to 1 at the peak, straight down to 0.2 on the last day
    part       own strength / (own strength + the other one's)
    28 Dec     christmas 0.6, new year 0.2, so 75% and 25%
    16 lights  round(16 x 25%) = 4 for the second theme, spread evenly, the rest for the first

`seasonOf('2027-12-28')` returns `{date, main, second, share, strength, guests, special, mini, personal, quiet, combos}`. `plan(season)` turns that into one list per place:

| Slot | Where | Who gets it |
|---|---|---|
| `cable` | 16 lights on the cable in Selected work | shared by percent |
| `stickers` | the 6 stickers beside the titles | shared by percent |
| `street` | 12 half roofs in the city | shared by percent |
| `people` | a pattern of 20 people that repeats | shared by percent |
| `desk` | the hero desk | main in front on the right, second on the left and smaller |
| `terminal` | the lines under the stats | both |
| `monitor`, `intro`, `sky`, `pad` | hero monitor, boot intro, city sky, launch pad | main only |
| `timeline`, `carousel`, `contact`, `player`, `playground`, `moon`, `mars` | their own section or world | main only |
| `toyPage`, `toyCity` | the games | every theme of the day, guests too, and a pair's own game |

One exception: from 28 December the monitor shows the countdown, also while Christmas is the stronger one.

A theme that is alone shows less when it is weak. Below 0.4: cable, two stickers, half of `street`. From 0.4 to 0.8 also the desk, terminal, timeline and people. Above 0.8 everything, and `plan.peak` is true. Its games are there at every level. Two themes together show everything.

A special day inside a big theme takes one sticker, a line in the terminal, one person in five and its game. On its own it also stands on the desk, and the ones in `HUNG` (the torches of the Islamic new year, the rabbit lanterns of the Mid-Autumn Festival) hang on the cable. Nyepi (`quiet: 'full'`) empties every place. On Good Friday, 1 October and 10 November (`quiet: 'calm'`) nothing new can be played.

## What is in the packs

| Theme | On the page | In the city |
|---|---|---|
| New Year | countdown, fireworks from the hero | fireworks from seven roofs in a row |
| Lunar New Year | a red envelope in each of seven parts, 5 coins each | drum on the beat for the barongsai; Cap Go Meh lanterns on the last evening |
| Ramadan | one takjil a day on a card, seven for the stamp; the hero stays night, with the moon in its real phase | catch the orders that fall off the takjil cart |
| Lebaran | the biscuit tin | traffic light for the mudik buses, then THR; `hush(.55)` keeps the street half empty for four days |
| Iduladha | walk the cow back to its pen, four nudges | straw, animals in a row the day before, boxes of food to the houses with a light on |
| Summer break | a kite in the wind of the scroll, six clouds | kite fight: pull when the strings cross |
| Valentine, leap day, Easter | paper heart, frog, seven eggs (on 1 April 2029 one is a fake that hops away) | flowers, everybody jumps, egg hunt |
| April Fools, Songkran, Earth Day | the desk upside down and a button that runs away; wipe the wet monitor; water a seedling | people walk backwards and a duck for a satellite; fill five buckets; plant trees on five roofs |
| Vesak | let a lantern go, no score and no stamp | the lanterns rise together after dark |
| Islamic new year | pass the flame along nine torches; the cable lights up with them | the children's torch parade in the evening |
| World Music Day | the desk keyboard is a piano | ask four people to join the band |
| Summer games, Moon landing, Sysadmin Day | six hurdles; land on the project card; untangle five cables | lead the wave; a launch and the first footprints on the Moon; coffee before the pager |
| Independence Day | sack race at the bottom of the page, left and right in turn | greased pole, tug of war or cracker eating against the building next door (`choose()`); on 17 August a flag ceremony at 10:00 in Jakarta |
| Halloween | a torch button turns the lights off, five ghosts hide in the dark, Esc turns them on again | a tuyul runs off with coins and gives them back; nothing is taken from the visitor's own count |
| Cat Day, Programmers' Day | a laser dot for the cat; make a number with four switches | find the cats on roofs and benches; catch five bugs |
| Mid-Autumn Festival | press four mooncakes | lanterns on a river along the road, a rabbit on the Moon |
| Batik Day | draw a motif with the canting | everybody in batik; match four motifs to their city |
| Diwali | lamps along Contact, a rangoli in six taps | a lamp in every window, light one block together |
| Christmas | an ornament in each of seven parts for the tree in Contact, which lights up with the last one | a gift train in the sky: let one go above somebody who waves |
| 11.11, 12.12 | eight parcels into one truck | five parcels to the building with the right sign (`choose()`); on 12.12 drones fly along |
| Nyepi | 30 seconds without moving | `hush(1)`: no lights, people, events or sound; music never resumes by itself |
| Lunar New Year + Ramadan | an envelope also holds a takjil | one market, two sellers |
| Lebaran + Lunar New Year | match ketupat and kue keranjang | two parades give way to each other |
| Ramadan + Christmas | light six houses | neighbours bring food after maghrib |
| Ramadan + New Year | lanterns instead of fireworks | the same from the roofs, no bangs |
| Christmas + New Year | the ornaments on the tree go up as fireworks | the train carries fireworks (it stops the `sx-drop` event of `natal.js`), and the big tree is the stage of the countdown |
| Independence Day + Perseids | | meteors with a red and white tail, five wishes |
| Halloween + Diwali | Contact stays bright, also under the torch | the first three houses keep their lamps (`.sw-lit`), and fog, ghosts and the tuyul stay out |

`moment()` in `season-city.js` is the "press when it lights up" game, `release()` the rising lanterns, `choose()` a few buttons in the city's bar for one choice.

Coins go through `coins(n, ctx)` (the `gift` event of `city-game.js`). A game's progress is in `sv-toys`, by theme and year.

## Adding a theme

1. Add it to `THEMES` in `season.js` with its window (a special day goes in `SPECIAL`, a mini day in `MINI`, both with a flag in `calendar.js`).
2. Write `seasons/<id>.js` and add its loader to `PACKS`. The season menu lists it from then on.
3. Add its preview to `LOOKS` in `tests/season-themes.spec.ts`.

A pack exports `{ slots: { cable(ctx) {…}, … } }`; leave out the places the theme doesn't dress. A slot function draws its part and returns a function that removes it. `ctx` has `el` (the place), `mine` (which numbers of a shared place are this theme's), `first`, `random` (the same numbers all day), `season`, `plan`, `reduce`, `city` and `finish()`, which the game calls when it is done.

- To hide something, use `hide(i, …)`: seven places that are checked for finger size and for nothing lying over them. Keep a new one away from the last lines of a section: the section stays pinned while the next one slides over it, so what sits there is covered almost at once. A game that needs room gets a panel from `shelf(…)`, under the terminal in Stats.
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

`tests/season.spec.ts` checks the counting, `tests/season-themes.spec.ts` looks at every theme that has a pack, and `npm run check:size` checks the sizes.
