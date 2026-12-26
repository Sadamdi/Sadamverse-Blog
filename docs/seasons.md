# Seasons

The site changes its mood by itself around the holidays, every year, on Jakarta's calendar. Outside those days it looks the way it always does and downloads no theme.

- `src/scripts/events/calendar.js`: the dates. `cal()` gives the flags of one day; the city's stories use the same ones.
- `src/scripts/season.js`: which themes are on, how two share a day, and the code that fills the page.
- `src/scripts/seasons/<id>.js`: one theme's pack (up to 60 kB gzip). `special-q<n>.js` holds the special days of a quarter (45 kB), `special-holidays.js` six holidays that came later (Isra Mikraj, Maulid, Good Friday, Labour Day, Ascension Day, the birth of Pancasila), `pairs-<name>.js` the pairs that have something of their own. They are: `newyear.js`, `imlek.js`, `ramadan.js`, `lebaran.js`, `adha.js`, `liburan.js`, `merdeka.js`, `hantu.js`, `natal.js`, `pairs-lunar.js`, `pairs-autumn.js`, `pairs-december.js`, `special-q1.js` (Valentine, leap day, Nyepi, Easter), `special-q2.js` (April Fools, Songkran, Earth Day, Vesak, Islamic new year, World Music Day), `special-q3.js` (summer games, Moon landing, Sysadmin Day, Cat Day, Programmers' Day, Mid-Autumn Festival) and `special-q4.js` (Batik Day, Diwali, 11.11, 12.12).
- `src/scripts/season-kit.js`: what the packs share on the page (voxel pictures as SVG, lights on the cable, objects on the desk, hiding places, a game's panel, saved progress, coins). `src/scripts/season-city.js`: the same for the footer city. `src/scripts/fireworks.js` and `src/scripts/lanterns.js`: fireworks and paper lanterns on a canvas, with the same calls.
- `src/scripts/season-rooms.js`: the nine themes in the 3D room, with the tools of `room-kit.js`. `src/scripts/season-worlds.js`: the same for the Moon and Mars. Each is downloaded only when that place is open.
- `src/scripts/season-looks.js`: the editions of each theme, their pictures and what drifts through the page. `src/scripts/season-days.js`: the five lighter looks of every special day. `src/scripts/season-air.js` draws the drifting pieces, `src/scripts/season-menu.js` is the button in the top bar. All three are downloaded only while something is on.
- `src/scripts/events/packs/pack-earth-6.js` and `pack-earth-7.js`: one city scene for each mini day (Kartini, Children's Day, the Perseids, Youth Pledge Day, Heroes' Day, Teachers' Day, the Geminids and Mother's Day are in `pack-earth-3.js`). `day: 1` plays it first on its day.
- `src/scripts/personal-days.js`: the owner's own dates. Empty; only the owner fills it in.

## Dates

| What | Where it comes from |
|---|---|
| Ramadan, Lebaran, Iduladha, 1 Muharram, Maulid, Isra Mikraj | A table by Hijri year. 2027 follows the joint decree (SKB 3 Menteri); 2028 to 2030 are forecasts. A year that isn't in the table is calculated with the browser's `islamic-umalqura` calendar. The table always wins |
| Imlek | A table to 2040. Never `Intl`'s Chinese calendar: some versions are a day off in 2027 and 2030 |
| Easter, Good Friday, Ascension | The Gregorian Easter formula |
| Nyepi, Waisak | A table. 2027 follows the joint decree; 2028 to 2030 are forecasts, each found in at least two independent sources. A missing year shows nothing |
| Diwali, mid-autumn, the Olympics | Tables. A missing year shows nothing |
| Galungan, Kuningan | Every 210 days from 13 January 2027 (the pawukon year); Kuningan ten days later |
| Yadnya Kasada, Earth Hour | Announced a year at a time by the park office of Bromo and by the organiser of Earth Hour. Only 2027 is in |
| Holi, Nowruz, Hanukkah | Tables, only the years on which the sources agree. Holi has 2028 only: for 2027, 2029 and 2030 they are a day apart |
| Eclipses | The ones that can be seen from Indonesia, on the Jakarta date of their middle, without the faint penumbral ones. From NASA's list and a second one for Jakarta; the Indonesian weather office publishes its own only shortly before |
| Thanksgiving | The fourth Thursday of November |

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
| `timeline`, `carousel`, `contact`, `player` | their own section | main only |
| `playground`, `moon`, `mars` | the 3D room and the two worlds, see below | main only; a special day without a big theme puts its object in the room |
| `toyPage`, `toyCity` | the games | every theme of the day, guests too, and a pair's own game |

One exception: from 28 December the monitor shows the countdown, also while Christmas is the stronger one.

A theme that is alone shows less when it is weak. Below 0.4: cable, two stickers, half of `street`. From 0.4 to 0.8 also the desk, terminal, timeline, people, the 3D room, the Moon and Mars. Above 0.8 everything, and `plan.peak` is true. Its games are there at every level. Two themes together show everything.

A special day inside a big theme takes one sticker, a line in the terminal, one person in five and its game. On its own it also stands on the desk and on a stand in the 3D room, and the ones in `HUNG` (the torches of the Islamic new year, the rabbit lanterns of the Mid-Autumn Festival) hang on the cable. Nyepi (`quiet: 'full'`) empties every place. On Good Friday, 1 October and 10 November (`quiet: 'calm'`) nothing new can be played.

## Editions

Every big theme has six looks (Iduladha five), so it isn't the same each year or on each device.

    look = 1 + (device number + year the season starts) mod number of looks

The device number is drawn once, from 0 to 59, and kept in `localStorage['sv-ed']` as `{n, pick}`. So a device sees another look every year, all of them before one comes back, and two devices usually differ. The look doesn't change over New Year. Without storage the number is 0. `pick` holds what the visitor chose, as `{natal: [2026, 3]}`, for that season only.

Look 1 is the theme's pack as it is. The others come from `season-looks.js` and replace what hangs on the cable, the stickers, the thing on the desk and what drifts through the page. They also put that thing in the city's street (`inStreet()`), and for some themes in the playground (`roomThing()`). Pictures are rows of letters, one letter a colour from `PAL`; `1` and `2` take the colours of the one that uses them.

| Theme | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Christmas | soft snow | gingerbread house | gift workshop | snow train | tropical christmas (rain, no snow) | candle night |
| New Year | fireworks | drone show | clock tower | time capsule | the big bulb | paper trumpets |
| Lunar New Year | barongsai | liong dragon | lantern market | the year's animal | plum blossom garden | potehi puppets |
| Ramadan | takjil market | lantern village | sahur kitchen | sahur patrol | night rooftop | date palm garden |
| Lebaran | the way home | the living room | ketupat kitchen | the old village | paper balloons | family photo |
| Iduladha | woven boxes | the meadow | the delivery truck | food for the neighbours | the village pen | |
| Summer break | the beach | mountain camp | swimming pool | holiday train | night fair | small island |
| Independence Day | village games | decorated bikes | the greased pole | boats with flags | open-air cinema | the alley gate |
| Halloween | pocong and tuyul | the empty house | ghost market | pumpkin field | ghost train | the laboratory |

The animal of Lunar New Year is in `ZODIAC`, up to 2030; a year without one shows a gold medal.

New Year's looks also play differently: 2 sends up drones, 3 has a bell to ring while the hand is at the top, 4 keeps a line to yourself in this browser (`sv-toys`, `capsule`) and opens it next new year in any look, 5 lets a bulb down with every firework, 6 blows paper ribbons. The countdown and the year in the sky are in all of them. A pack reads `ctx.edition` for this.

The other eight themes have a page game of their own in every look. Look 1 plays the pack's own (ornaments, red envelopes, takjil card, sack race, biscuit tin, the lost cow, the kite, the torch), the others a panel under the terminal in Stats:

| Look | Christmas | Lunar New Year | Ramadan | Independence Day |
|---|---|---|---|---|
| 2 | make the gingerbread house like the recipe | steer the dragon to six pearls | carry a flame past ten houses, each one once | keep the bicycle upright for a hundred metres |
| 3 | presents down the chute with their mark | five lantern riddles | three pans off the fire in time | up the greased pole without losing grip |
| 4 | turn the tracks into one loop | the twelve animals in order | knock on ten dark windows | a boat through the gaps between the logs |
| 5 | an umbrella over the present that gets rained on | six pairs of buds | four things to find with a telescope | six film frames in order |
| 6 | six candles, each changes its neighbours | repeat the puppets' bows | bunches of dates that add up exactly | stack the beams of the gate |

| Look | Lebaran | Iduladha | Summer break | Halloween |
|---|---|---|---|---|
| 2 | sort the biscuit jars | dog, goat and leaves across the stream | draw between the stars in one line | the hall where only one board per row is quiet |
| 3 | weave the ketupat | the same weight on both sides of the truck | the duck that glides until it bumps | the coin under one of three pumpkins |
| 4 | find the other sandal | fill the tiffin from memory | brake in time for the platform | carve the mirror image |
| 5 | keep the paper balloon level | fence the cow in | the right cabin of the big wheel | points for the ghost train |
| 6 | a photo with all eyes open | | three shells under the sand | three colours in the right order |

- They are in `seasons/games-<id>.js`, downloaded only for look 2 and up. `byLook()` in `season-kit.js` picks one. On a day that two themes share with a game of their own, the first look's game stays too, because that game builds on it (the ornaments go up as fireworks, an envelope holds a takjil).
- `season-games.js` has the tools: `game(title, text, build)` makes the panel, and everything that goes through `g` stops off screen, after the win and when the theme ends. Every game has to work with `g.quiet` (no motion), with a finger, a mouse and the keyboard, and it never holds the scroll. `lanes()` is shared by the umbrella and the boat.
- A won game gives the theme's stamp and its place in the album, and 10 coins once a year for each look.
- What an Iduladha game is about: animals in the meadow and boxes for the neighbours. Never the slaughter, never worship.
- `tests/edition-games.spec.ts` plays all thirty-nine to the end, with and without motion. A new game needs a player there.

Every look past the first of these eight also sends a parade down the city's street, `ride` in `LOOKS`: about once a minute, and after a tap on the look's thing. `rideSvg()` in `season-city.js` draws it on carts, on wheels, carried by people or as one long dragon. Flags are always red above white, also the small ones.

### The looks of the special days

Every special day has five looks, chosen the same way as those of the themes, and lighter: `DAYS` in `season-days.js` has one line for each, with its name, its picture, three colours, what drifts through the page, three things people say and the line in the city's log. The picture is the sticker, the thing on the desk and on the stand in the 3D room, and it stands by the road in the city, where it answers a tap (`dayCity()` in `season-city.js`). `tinted()` gives the clothes the colours of the look.

The game stays the same, but starts another way in each look: `turn(c, [...])` in `season-kit.js` picks one of five. The piano has five tunes, the torches start in another place, the truck gets the same parcels in another order (each order is checked: it fits), the cables are tangled differently, the hurdles are five to eight. On Nyepi only the stars change: from the second look on they are Orion, Scorpius, the Southern Cross and the Pleiades, with the name they have in Java.

Good Friday stays quiet like the days of remembrance (`CALM`): a sticker and a thing on the desk, no game, nothing in the air and nothing in the street.

To add a look, add a line to `DAYS` and draw its picture in `DRAW` (all rows of one picture have the same length). Look at it with `#season-<id>-<n>`.

### What drifts through the page

`AIR` lists it per look and for most special days: snow, petals, leaves, confetti, rain, fireflies. Nyepi and the days of remembrance have nothing. Two themes on one day share it by percent. `season-air.js` keeps to these limits:

- at most 64 pieces on a computer and 26 on a phone, fewer at a low graphics level, about a third beside text, and less after half a minute;
- on a wide page most of it stays in the margins beside text;
- snow, petals and leaves settle on the frames and cards, and the pointer brushes them off;
- it stops in a hidden tab, over the footer city, and when the visitor turns it off in the season menu (`sv-air`);
- under reduced motion, on a weak device or at graphics level 1 a few pieces lie still in the hero.

### Adding a look

1. Add its name to `NAMES`, its `{ thing, charms, ride }` to `LOOKS` and its list to `AIR`, in the same order, and raise the number in `EDITIONS` (`season.js`). Changing that number gives most devices another look.
2. Draw the thing in `THING`, 9 to 14 letters wide. All rows of one picture have the same length.
3. Look at it with `#season-<id>-<n>`. `tests/season.spec.ts` checks that nothing is missing, `tests/editions.spec.ts` looks at every one.

## What is in the packs

| Theme | On the page | In the city |
|---|---|---|
| New Year | countdown, fireworks from the hero | fireworks from seven roofs in a row |
| Lunar New Year | a red envelope in each of seven parts, 5 coins each (this table is about look 1) | drum on the beat for the barongsai; Cap Go Meh lanterns on the last evening |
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
| Isra Mikraj, the Prophet's birthday | seven stars from small to big; ten eggs in three colours, no two alike side by side | light five lanterns; boxes of food for four neighbours |
| Labour Day, Ascension Day, birth of Pancasila | the right tool for six people; four shapes in the clouds; the five symbols in their order | four people get the afternoon off; five kites; five flags, red above white |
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

## The 3D room, the Moon and Mars

A theme dresses each of them as a whole and brings one thing to use there. Every look of a theme has the same one; the look's own object stands on the desk in the room.

| Theme | In the room | On the Moon | On Mars |
|---|---|---|---|
| New Year | pull the rope: the ball comes down, fireworks outside | fireworks without a sound while midnight goes round the Earth | wind up the clock, the lamps count down |
| Christmas | seven ornaments and a star | bring three presents to the crew | build a sandman |
| Lunar New Year | five beats wake the lion | let lanterns go | put the lion's head on the rover and drive it round |
| Ramadan | set five dishes while the sun goes down | look at the Earth in its real phase | wait for the evening at a sundial |
| Lebaran | let guests in and refill the jars | the crew photo | answer the call from home |
| Iduladha | pack six boxes and take them to the door | drive food to the dome next door | drive food to the greenhouse |
| Summer break | the robot throws the beach ball back | keep the ball up, a hit in the air counts double | keep a kite up for 15 seconds |
| Independence Day | cracker race with the robot | hopping race, the best time is kept | raise the flag |
| Halloween | three ghosts that only show in the torch's beam | follow footprints nobody makes | a shadow in the dust |

- **Room:** `ROOMS[id](k, c)` in `season-rooms.js`. `k` has `mood` (lamp and wall light colours), `window` (draws the view), `rug`, `bed`, `hat` (the robot's), `add` (a voxel object), `use` (the thing to use: a label, a button first in the bottom row, E or a tap), `say`, `burst`, `person`, `anim` and more. Whatever goes through `k` is taken back by itself when the theme ends. Keep the ways from the middle to every corner free; `block` marks where Adam can't walk.
- **Worlds:** `MOON[id](z, c)` and `MARS[id](z, c)` in `season-worlds.js`. `z` has `hat` (everyone in the crew), `lamps` (along the base), `chat` (what the crew says), `hello` (one line that tells where to go), `thing` (`P.add()` of `worlds/play.js`), `put` (only stands there) and `won`. The free ground is west of the base, around `z.W0`.
- A finished one gives the theme's stamp, on the Moon and Mars also 15 coins once a year.

`tests/season-places.spec.ts` plays them and checks that nothing stays behind.

## Adding a theme

1. Add it to `THEMES` in `season.js` with its window (a special day goes in `SPECIAL`, a mini day in `MINI`, both with a flag in `calendar.js`).
2. Write `seasons/<id>.js` and add its loader to `PACKS`. The season menu lists it from then on.
3. Add its preview to `LOOKS` in `tests/season-themes.spec.ts`.

A pack exports `{ slots: { cable(ctx) {…}, … } }`; leave out the places the theme doesn't dress. A slot function draws its part and returns a function that removes it. `ctx` has `el` (the place), `mine` (which numbers of a shared place are this theme's), `first`, `random` (the same numbers all day), `season`, `plan`, `edition` (1 to 6), `look` (what `season-looks.js` has for it, or null), `reduce`, `city` and `finish()`, which the game calls when it is done.

- To hide something, use `hide(i, …)`: seven places that are checked for finger size and for nothing lying over them. Keep a new one away from the last lines of a section: the section stays pinned while the next one slides over it, so what sits there is covered almost at once. A game that needs room gets a panel from `shelf(…)`, under the terminal in Stats.
- Draw with the voxel shapes or SVG in code. No new image files.
- Theme colours are for decorations only; text, buttons and the teal accent stay.
- At most two moving decorations on one screen. Nothing moves with reduced motion, on a weak phone or at graphics level 1, and everything stops off screen.
- A game never covers content, never holds the scroll, and works with finger, mouse and keyboard.
- Worship, places of worship and slaughter are never a game or a joke. The games of the days of faith are about lamps, food, neighbours and the sky. When two holidays meet, their symbols stand side by side.

The page fills a place when the visitor gets near it. At midnight in Jakarta a decoration on screen stays until it is out of view, except on New Year's Eve.

## Preview, menu and stamps

- `#season-natal` shows one theme, `#season-natal-3` its third look; `#season-2027-12-28` shows the whole site as on that day, with its events, and arrows for a day back and on. The playground takes the same addresses. A preview gives no stamps.
- The button in the top bar shows today's theme while one is on. It has the looks, the album, the switch for the drifting pieces and an address to share a look.
- The season menu is in the footer city under 🎚️: auto, off, or one theme, and its look. It lists the themes that have a pack. Saved as `sv-season`.
- Finishing a theme's game in its season gives a stamp with the year, and both games of a shared day give one for the pair. They show under the achievements (🏆), saved as `sv-stamps`. The album beside them counts the looks whose game was finished in season (`alb` in the same key).

`tests/season.spec.ts` checks the counting, `tests/season-themes.spec.ts` looks at every theme that has a pack, and `npm run check:size` checks the sizes.
