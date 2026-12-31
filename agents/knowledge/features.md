# Features

Everything a visitor can find, where it lives and how to try it. For a single file see [`map.md`](map.md).

## The page

| Feature | Code | Read | Try | Tests |
|---|---|---|---|---|
| Arrival: boot log, pixel town, word into the logo | `Intro.astro`, `intro-scene.js` | `structure.md` | a private window | `arrival` |
| Reload bar in the colours of the day | the same | `structure.md` | reload | `arrival` |
| Hero desk in 3D that builds as you scroll, with a sky that follows the clock | `hero-scene.js`, `gl-pace.js` | `structure.md` | scroll; click monitor, PC, mug | `hero-sky`, `light-page` |
| Titles that decode | `decode.js` | | scroll to a title | |
| Stacked sections, network cable, stickers | `scroll-scenes.js`, `Sticker.astro` | `structure.md` | scroll through Work | `scroll-scenes` |
| Floating voxel figure and the burst to the playground | `voxel-fx.js`, `voxel-shapes.js` | `structure.md` | a wide window | `light-page` |
| Skills as a system diagram | `Skills.astro`, `sections-fx.js`, `icons.js` | `structure.md` | tap a part | `skills-map` |
| Stats terminal with live numbers | `Stats.astro`, `public/stats.php` | `content.md` | | `page-fx` |
| Projects: carousel, search, filters, details, share link | `Projects.astro`, `main.js`, `share.js` | `content.md`, `seo.md` | `#p/kelilink` | `phone`, `port` |
| Resume as a train line | `Resume.astro`, `page-fx.js` | `content.md` | | `page-fx` |
| Certificates, fold and large view | `Certs.astro`, `certs.js`, `data/certs.js` | `content.md` | | `certs` |
| CV in an envelope | `CvViewer.astro` | | "Download CV" | `light-page` |
| Contact form | `Contact.astro` | `structure.md` | don't send it for a test | |
| Interface sounds | `sfx.js` | | the speaker button | |
| Dark mode, graphics levels | `main.js`, `events/perf.js` | `structure.md` | the switch; 🎚️ in the city | `light-page` |
| Phone layout: dock, folded lists, things that step aside | `phone.js`, `dock.js` | `structure.md` | 412 px | `phone` |
| Music player: own songs, a visitor's files, search, synced lyrics, window or sheet | `MusicPlayer.astro`, `public/js/player.js`, `mp-window.js` | `player.md` | the pill at the bottom | `player` |
| Search engines and share pages | `Base.astro`, `site.php`, `share/` | `seo.md` | | |

## The city in the footer

| Feature | Code | Read | Tests |
|---|---|---|---|
| Eleven stages, from a rack to a spaceport | `city/index.js`, `city/data.js` | `AGENTS.md` | `city-life` |
| Stories, actions of passers-by, props | `events/`, `city/props.js` | top of `events/story.js` | `stories`, `actions-events`, `soak-stories` |
| Defences, invasion, damage and repair | `city/index.js` | `AGENTS.md` | `events` |
| Coins, shop, achievements, album, stamps, zoom, full screen | `city-game.js` | `AGENTS.md` | `events` |
| Event Book, campaigns | `events/book.js`, `events/campaigns.js` | top of the files | `events` |
| Cheats and settings with search | `city/index.js`, ⚙ and 🎚️ | `AGENTS.md` | `city-cheats` |

## Other places

| Feature | Code | Read | Tests |
|---|---|---|---|
| 3D room: seven spots to walk to, a robot that waves, room mood | `playground.astro`, `room-kit.js` | `seasons.md` | `season-places` |
| Moon: seven days, samples, ice mine, lunar night | `worlds/moon.js`, `mission.js` | top of the file | `world-stories` |
| Mars: ten sols, rock cores, greenhouse, oxygen machine | `worlds/mars.js`, `mission.js` | top of the file | `world-stories` |
| The ride there, crews with names | `worlds/ride.js`, `crew.js` | top of the files | `crew` |

## The year

| Feature | Code | Read | Tests |
|---|---|---|---|
| Nine themes with five or six looks each, their games, parades and pairs | `season*.js`, `seasons/` | `seasons.md` | `season-themes`, `editions`, `edition-games` |
| Special days with five looks each, small days with a scene in the city | `season-days.js`, `seasons/special-*.js` | `seasons.md` | `special-days` |
| What drifts through the page | `season-air.js` | `seasons.md` | `editions` |
| The menu in the bar | `season-menu.js` | `seasons.md` | `editions` |
| Themes in the room, on the Moon and Mars | `season-rooms.js`, `season-worlds.js` | `seasons.md` | `season-places` |
| The calendar | `events/calendar.js` | `seasons.md` | `season` |

## How it hangs together

- **Loading.** `main.js` is small. The desk, the voxels, the cable, the city, each world and each theme are chunks that load when they are near or needed. `npm run check:size` keeps them in their budgets.
- **Talking.** Parts don't reach into each other. The city offers `ft._city` and sends the event `city`; the room hands its pieces to `room-kit.js`; themes fill named places ("slots") and give back a function that clears them.
- **Saving.** Only in the visitor's browser. All keys are in `map.md`.
- **Slowing down.** `lite()` and the graphics level decide how much moves. Every loop stops off screen and in a hidden tab.
