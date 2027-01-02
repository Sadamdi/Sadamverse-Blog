# Map

Every file and what it is for. Written by `node agents/tools/map.mjs` from the comment at the top of each file: change it there, not here.

## Top folder

| File | For |
|---|---|
| `.gitignore` | What stays out of git |
| `AGENTS.md` | Rules and where to start |
| `CLAUDE.md` | Points to AGENTS.md |
| `GEMINI.md` | Points to AGENTS.md |
| `LICENSE` | Licence |
| `README.md` | The project for visitors on GitHub |
| `astro.config.mjs` | How the site is built |
| `package-lock.json` | Exact versions |
| `package.json` | Packages and commands |
| `playwright.config.ts` | Checks the built site against the current live version (the main branch) at the two sizes in AGENTS.md. npm run build first |
| `tsconfig.json` | Types for the editor |

## `.agents/skills/check-page/`

| File | For |
|---|---|
| `SKILL.md` | Use after any visible change, and to look into a bug a visitor saw |

## `.agents/skills/city-story/`

| File | For |
|---|---|
| `SKILL.md` | Use to add or change something that happens in the footer city, on the Moon or on Mars - a story, a big event, a person, a vehicle, a building stage, a sound or a menu entry |

## `.agents/skills/content-update/`

| File | For |
|---|---|
| `SKILL.md` | Use to change what the portfolio says - projects, screenshots, covers, skills and logos, the timeline, the stats terminal, the CV, songs and lyrics, or texts on the page |

## `.agents/skills/design-page/`

| File | For |
|---|---|
| `SKILL.md` | Use to add or change a section, card, dialog, button, menu, form or layout of the portfolio, to restyle something, or to repair how it looks on a phone, a tablet or in dark mode |

## `.agents/skills/make-asset/`

| File | For |
|---|---|
| `SKILL.md` | Use to make or change anything visible or audible on this site - pixel pictures, voxel objects, stickers, 3D props, SVG drawings, logos, project covers, screenshots, clips, the hero desk picture, … |

## `.agents/skills/make-mascot/`

| File | For |
|---|---|
| `SKILL.md` | Use to make a character or mascot and bring it to life - a pixel or voxel creature with poses such as idle, walk, wave, jump, sad and sleep - or to change one, film it, or put it on the page, in … |

## `.agents/skills/make-motion/`

| File | For |
|---|---|
| `SKILL.md` | Use to add, choose or repair an animation or transition - something arriving, leaving, answering a tap, looping, scrolling, an opening scene, confetti or fireworks - and when a movement stutters, feels slow or looks wrong |

## `.agents/skills/season-work/`

| File | For |
|---|---|
| `SKILL.md` | Use to add or change a yearly theme, one of its looks, a special day, a game of a theme, a date in the calendar, or what a theme does in the arrival animation, the 3D room, the city, the Moon or Mars |

## `.agents/skills/ship-change/`

| File | For |
|---|---|
| `SKILL.md` | Use for every change to this repo, from the first edit to the check on the live site |

## `.github/workflows/`

| File | For |
|---|---|
| `ci.yml` | Builds the site and checks it against the live version (the main branch) at 412 px and 1440 px |
| `deploy.yml` | Builds the site and uploads dist/ to both domains over FTPS, on every push to main (or by hand from the Actions tab) |

## `agents/`

| File | For |
|---|---|
| `README.md` | agents/ |

## `agents/characters/`

| File | For |
|---|---|
| `cat.mjs` | A cat, seen from the side. 1 is its fur and 2 its stripes: --c1 and --c2 give it another coat |
| `robot.mjs` | A small robot, seen from the front |

## `agents/knowledge/`

| File | For |
|---|---|
| `design.md` | Design |
| `features.md` | Features |
| `lessons.md` | Lessons |
| `project.md` | The project and its owner |

## `agents/tools/`

| File | For |
|---|---|
| `README.md` | Tools |
| `check.mjs` | Everything that can be checked in a minute, before a pull request |
| `clip.mjs` | Records the page as it moves, into a file to send or to put in a project's details. node agents/tools/clip.mjs home --seconds 6 the page, webm node agents/tools/clip.mjs "#season-natal-3" --as gif … |
| `gallery.mjs` | What is already drawn, with the names to use |
| `hero_picture.mjs` | Draws public/assets/hero-desk-<n>.webp, the desk shown when WebGL can't start (.hero.no3d in site.css): the finished desk in the light theme, without the halo behind the monitor and the glowing edge of the desk, on a clear ground |
| `lesson.mjs` | Writes a trap down in agents/knowledge/lessons.md, so the next one doesn't fall into it. node agents/tools/lesson.mjs "Tests and checks" "What happened, in one sentence |
| `lib.mjs` | Shared by the tools in this folder: arguments, the browser, sheets of pictures, letter pictures, and files for clips |
| `look.mjs` | Look at the page the way a visitor does |
| `map.mjs` | Writes agents/knowledge/map.md: every file of the project with what it is for, the keys kept in the browser, the page's own events, the tests and the commands |
| `mascot.mjs` | Characters that move: built from letter pictures (a head, eyes, arms …) in agents/characters/<name>.mjs, with poses made of frames. node agents/tools/mascot.mjs new owl a new character, copied … |
| `motion.mjs` | Ready movements for the page: look at them, compare them, and take the CSS. transform and opacity only, so they stay smooth while the page is busy, and each comes with its rule for reduced motion. … |
| `picture_to_php.mjs` | Keeps a picture as text in a PHP file |
| `pixel.mjs` | Letter pictures: draw them from an image, look at them, check them, save them |
| `sound.mjs` | Interface sounds without audio files: hear and see the ones of the site, and try new ones before they go into the code. node agents/tools/sound.mjs site every sound of src/scripts/sfx.js as a WAV, … |
| `voxel.mjs` | Things made of cubes: turn a letter picture into one, and look at it from all sides without opening the site. node agents/tools/voxel.mjs sheet rack,mug shapes of voxel-shapes.js from eight sides … |

## `docs/`

| File | For |
|---|---|
| `AI_AGENT_WORKFLOW.md` | Workflow for AI agents |
| `content.md` | Updating content |
| `deploy.md` | Deploy |
| `player.md` | Music player |
| `seasons.md` | Seasons |
| `seo.md` | Search and sharing |
| `structure.md` | Structure |

## `docs/design/`

| File | For |
|---|---|
| `README.md` | The first design |
| `first-prototype.html` | The first prototype of this site, kept to look back at |
| `first_design.py` | Draws the first design of this site as one SVG |

## `public/`

| File | For |
|---|---|
| `.htaccess` | Each domain names itself to search engines: the pages, robots.txt and sitemap.xml go through site.php, which puts in the address of the domain they were opened on |
| `gandengin.php` | assets/gandengin.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `hero-desk-2.php` | assets/hero-desk-2.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `himatif-berita.php` | assets/himatif-berita.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `himatif-enco.php` | assets/himatif-enco.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `himatif-store.php` | assets/himatif-store.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `himatif.php` | assets/himatif-2.jpg kept as text: the .jpg arrives corrupt over FTP (see og.php) |
| `hosts.txt` | The two addresses, filled in by the deploy |
| `og.php` | The share image (assets/og-sadamverse-2.jpg) kept as text |
| `robots.txt` | For search engines |
| `shots-gandengin-00.php` | assets/shots/gandengin/00.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-gandengin-01.php` | assets/shots/gandengin/01.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-gandengin-02.php` | assets/shots/gandengin/02.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-gandengin-03.php` | assets/shots/gandengin/03.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-gandengin-04.php` | assets/shots/gandengin/04.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-gandengin-05.php` | assets/shots/gandengin/05.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `site.php` | Serves the pages, robots.txt and sitemap.xml with the address of the domain they were opened on, so each of the two domains points search engines at itself (canonical, og:url, sitemap, robots) |
| `sitemap.xml` | For search engines |
| `stats.php` | Live numbers for the stats terminal on the home page. views: the GitHub profile-view counter (komarev), bumped once per visit. repos / commits: public GitHub data, cached for an hour to stay under the API limit |

## `public/assets/`

| File | For |
|---|---|
| `media.js` | Generated: screenshots and clips per project |
| `projects.js` | Generated: all projects |
| `readmes.js` | Generated: the README of every project |

## `public/js/`

| File | For |
|---|---|
| `mp-window.js` | The music player's box. On a wide screen it is a window: drag it by its bar, resize it from any edge, corner or with the arrow keys. On a phone it is a sheet at the bottom with three heights: … |
| `player.js` | music player: bundled songs (music/tracks.js) + songs a visitor drops in, kept in their own IndexedDB |
| `transition.js` | page transition to and from the playground: a curtain that grows from the click |

## `public/music/`

| File | For |
|---|---|
| `tracks.js` | The list of songs. Not deployed: the one on the server is kept by hand |

## `public/pics/`

| File | For |
|---|---|
| `certs-2-amd-classroom-2024.php` | assets/certs-2/amd-classroom-2024.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-animate-book-2024.php` | assets/certs-2/animate-book-2024.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-arabic-programme-2025.php` | assets/certs-2/arabic-programme-2025.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-berinovasi-dengan-ai.php` | assets/certs-2/berinovasi-dengan-ai.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-blockchain-2024.php` | assets/certs-2/blockchain-2024.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-code-to-impact-2025.php` | assets/certs-2/code-to-impact-2025.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-computational-thinking-2024.php` | assets/certs-2/computational-thinking-2024.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-dicoding-web-2019.php` | assets/certs-2/dicoding-web-2019.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-flutter-fusion-2026.php` | assets/certs-2/flutter-fusion-2026.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-gemini-certified-student.php` | assets/certs-2/gemini-certified-student.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-google-student-ambassador.php` | assets/certs-2/google-student-ambassador.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-gsa-mini-bootcamp-2025.php` | assets/certs-2/gsa-mini-bootcamp-2025.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-hackerrank-problem-solving.php` | assets/certs-2/hackerrank-problem-solving.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-it-incubation-2024-best-project.php` | assets/certs-2/it-incubation-2024-best-project.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-it-incubation-2025-speaker.php` | assets/certs-2/it-incubation-2025-speaker.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-it-incubation-2026-committee.php` | assets/certs-2/it-incubation-2026-committee.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-it-incubation-2026-speaker.php` | assets/certs-2/it-incubation-2026-speaker.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-kajian-islami-2025.php` | assets/certs-2/kajian-islami-2025.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-maliki-tech-fest-express.php` | assets/certs-2/maliki-tech-fest-express.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-maliki-tech-fest-webinar.php` | assets/certs-2/maliki-tech-fest-webinar.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-maliki-tech-fest-winner.php` | assets/certs-2/maliki-tech-fest-winner.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-mti-webinar-2025.php` | assets/certs-2/mti-webinar-2025.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-roar-2026.php` | assets/certs-2/roar-2026.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-seminar-dot-2026.php` | assets/certs-2/seminar-dot-2026.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-stack-2026.php` | assets/certs-2/stack-2026.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-tech-for-good-2025.php` | assets/certs-2/tech-for-good-2025.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-vibes-coding-2025.php` | assets/certs-2/vibes-coding-2025.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `certs-2-web-in-action-2025.php` | assets/certs-2/web-in-action-2025.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `cv-3-p1.php` | assets/cv-3-p1.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `cv-3-p2.php` | assets/cv-3-p2.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-sekitarkampus-2-00.php` | assets/shots/sekitarkampus-2/00.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-skakmat-2-00.php` | assets/shots/skakmat-2/00.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-skakmat-2-01.php` | assets/shots/skakmat-2/01.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-skakmat-2-02.php` | assets/shots/skakmat-2/02.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-skakmat-2-03.php` | assets/shots/skakmat-2/03.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-skakmat-2-04.php` | assets/shots/skakmat-2/04.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-skakmat-2-05.php` | assets/shots/skakmat-2/05.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-00.php` | assets/shots/smart-2/00.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-01.php` | assets/shots/smart-2/01.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-02.php` | assets/shots/smart-2/02.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-03.php` | assets/shots/smart-2/03.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-04.php` | assets/shots/smart-2/04.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-05.php` | assets/shots/smart-2/05.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-06.php` | assets/shots/smart-2/06.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-07.php` | assets/shots/smart-2/07.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-08.php` | assets/shots/smart-2/08.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-09.php` | assets/shots/smart-2/09.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-10.php` | assets/shots/smart-2/10.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-11.php` | assets/shots/smart-2/11.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-12.php` | assets/shots/smart-2/12.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-13.php` | assets/shots/smart-2/13.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-14.php` | assets/shots/smart-2/14.webp kept as text: the upload arrives broken over FTP (see og.php) |
| `shots-smart-2-15.php` | assets/shots/smart-2/15.webp kept as text: the upload arrives broken over FTP (see og.php) |

## `scripts/`

| File | For |
|---|---|
| `check-events.mjs` | Checks every story in the event packs (src/scripts/events/packs/pack-*.js) and counts stories and variants |
| `check-keyframes.mjs` | Fails when two @keyframes share a name |
| `check-size.mjs` | Size budget from the rework plan (section 4), checked after npm run build |
| `vendor-icons.mjs` | Copies the skill and social logos from npm packages into src/assets/icons, so the page no longer loads them from jsDelivr or cdn.simpleicons.org |

## `share/`

| File | For |
|---|---|
| `build.mjs` | Builds the share link pages into the folder given as the first argument: index.html the whole site p/<project>/ one per project, with the project's name and summary in the preview, opening its details Usage |
| `index.html` | Template of the share pages |

## `src/`

| File | For |
|---|---|
| `seo.ts` | Google Search Console verification (HTML tag method) |

## `src/assets/icons/`

| File | For |
|---|---|
| `sizes.json` | How big each logo is drawn, written by scripts/vendor-icons.mjs |

## `src/components/`

| File | For |
|---|---|
| `Certs.astro` | The certificates below the resume timeline: a wall of small pictures, each opens large in #cfD (src/scripts/certs.js) |
| `Contact.astro` | Contact: form, links, the mailbox |
| `Curtain.astro` | The curtain to and from the playground |
| `CvViewer.astro` | The CV as a letter that comes out of an envelope |
| `Footer.astro` | The footer with the city and its buttons |
| `Hero.astro` | Hero: the 3D desk, the name, the first links |
| `Intro.astro` | The arrival animation and the reload bar (markup and the script that decides who gets which) |
| `MusicPlayer.astro` | The music player |
| `Nav.astro` | The bar at the top and the dock at the side |
| `PlaygroundTeaser.astro` | The door to the 3D room |
| `Projects.astro` | All projects: search, filters, cards and the details dialog |
| `Resume.astro` | Timeline of work, study and organisations |
| `Skills.astro` | Skills as a system diagram with logos |
| `Stats.astro` | Numbers in a terminal, and the panel of the theme games |
| `Sticker.astro` | A voxel sticker beside a title |
| `Work.astro` | Selected work: five screens on a cable |

## `src/data/`

| File | For |
|---|---|
| `certs.js` | Every certificate in the Resume gallery, newest first |

## `src/layouts/`

| File | For |
|---|---|
| `Base.astro` | Head, fonts, share tags and the scripts every page needs |

## `src/pages/`

| File | For |
|---|---|
| `index.astro` | The home page: puts the sections together |
| `playground.astro` | The 3D room: markup, style and its three.js scene |

## `src/scripts/`

| File | For |
|---|---|
| `certs.js` | The certificates in the Resume section (src/components/Certs.astro): the fold button, and the large view with arrows, keys and swipe |
| `city-game.js` | The game layer on top of the footer city (src/scripts/city/index.js) |
| `crew.js` | Named crews for the Moon and Mars flights |
| `decode.js` | Titles "decode" like terminal output the first time they scroll into view: every letter cycles through random glyphs, then locks, left to right |
| `dock.js` | the open dock covers the right edge of the page, so it folds as soon as you tap or drag something else (the ring, the search box) or start typing; a swipe that scrolls ends in pointercancel and … |
| `fireworks.js` | Fireworks on a small 2D canvas laid over a place (the hero, the footer city) |
| `gl-pace.js` | Keeps a three.js scene light: while nothing is happening it draws at a lower frame rate, and when frames come in slow it lowers the pixel ratio a step at a time (never raises it again, so it can't flip back and forth) |
| `hero-scene.js` | Hero desk scene, split out of main.js so three.js loads as a separate chunk after the page script runs |
| `icons.js` | The skill logos, in a chunk of their own so they stay out of the first script (see scripts/check-size.mjs). how big to draw each logo in its tile, so wide and full-square ones look alike (measured … |
| `intro-scene.js` | The world behind the letters of the arrival animation (Intro.astro): a small pixel town that rises, turns its lights on and sinks again when the page opens |
| `lanterns.js` | Paper lanterns that rise slowly, on a small canvas like fireworks.js and with the same calls, for a new year that falls in Ramadan: no bangs and no flashes |
| `main.js` | Main page module: hero desk scene, skills, projects, stats, contact and the footer city loader |
| `page-fx.js` | Page extras loaded after the first paint (main.js, on idle): the navbar's sliding marker, the Resume line as an MRT line with a small train, odometer numbers in the stats terminal, the playground … |
| `personal-days.js` | Personal days: the site's birthday and other dates of the owner |
| `phone.js` | Phone layout helpers (max-width 860px): what steps aside while you read down, and the two long lists that start folded |
| `room-kit.js` | What a yearly theme may do in the 3D room (playground.astro): colour the lights, the view in the window, the rug and the bed, put a hat on the robot, set things down, and add one thing the visitor can use |
| `scroll-scenes.js` | Scroll scenes that need a script (main.js loads this when the visitor gets near the first section below the hero) |
| `season-air.js` | What drifts through the page while a theme is on: snow, petals, confetti, fireflies |
| `season-city.js` | What the season packs do in the footer city, on top of ft._city (city/index.js) |
| `season-days.js` | The looks of the special days |
| `season-games.js` | The page games of a theme's second look and up (seasons/games-<id>.js) |
| `season-kit.js` | What the season packs (seasons/*.js) share: voxel pictures drawn as SVG, things hung on the network cable, a small object on the hero desk, a sign beside a button |
| `season-looks.js` | The editions of the big themes |
| `season-menu.js` | The small season button in the bar at the top, only there while a theme or a special day is on |
| `season-rooms.js` | The 3D room (playground.html) dressed for each yearly theme: the light, the view in the window, the rug, a few big things, a hat for the robot and one thing to use |
| `season-worlds.css` | The Moon and Mars in a yearly theme (season-worlds.js) |
| `season-worlds.js` | The Moon and Mars dressed for each yearly theme: lamps along the base, a hat for everyone in the crew, something to look at and one thing to play with, put on the ground with P.add() … |
| `season.js` | Yearly themes. The first half only counts: seasonOf(day) says what a day looks like, plan(season) shares the places between the themes. No DOM there, so tests/season.spec.ts runs it in Node. The … |
| `sections-fx.js` | Section extras that load only when the visitor gets near them (main.js): the stack listing in Skills, and the project cards as small windows (accent colour per project, screenshot drifts slowly while on screen) |
| `sfx.js` | 8-bit interface sounds, made with WebAudio (no files) |
| `share.js` | Share buttons hand out the share pages on sadamdi.github.io (built by share/build.mjs), not this site's own address: the host here turns away the bots that build link previews, the share pages carry the preview and send people on |
| `voxel-fx.js` | Voxel layer: one three.js canvas of small cubes, shared by two moments |
| `voxel-shapes.js` | The voxel objects: the floating figure (voxel-fx.js) and the section stickers (tools/build_stickers.mjs) are built from these. a point is [x, y, z, colour] in cube units; colour 0 keeps the cube's … |

## `src/scripts/city/`

| File | For |
|---|---|
| `data.js` | Drawings (inline SVG), tables and small pure helpers for the footer city (./index.js) |
| `index.js` | The footer city: a server rack that grows into a small city |
| `props.js` | Props a story or an action can put down in the city (events/story.js p:name), in the city's flat style |

## `src/scripts/events/`

| File | For |
|---|---|
| `book.js` | The Event Book: which events the visitor has seen on each world |
| `calendar.js` | The real calendar in Jakarta (UTC+7, no daylight saving). cal() is what the city's stories ask ("is it Ramadan?"), seasonOf() in ../season.js builds the yearly themes on it |
| `campaigns.js` | Campaigns: three short arcs across the worlds, made of stories the packs already have |
| `engine.js` | The shared event engine: how every world picks its next event |
| `perf.js` | How much animation this device can take |
| `story.js` | Stories: the small scenes that make up most of the events |

## `src/scripts/events/packs/`

| File | For |
|---|---|
| `pack-acts-1.js` | City actions: tap a person in the street and pick one of these |
| `pack-acts-2.js` | City actions, part 2: things a passer-by can do with anyone in the street |
| `pack-acts-3.js` | City actions, part 3: things a passer-by does with a prop, so every one of them puts something new in the street (city/props.js draws and moves the props) |
| `pack-earth-1.js` | Earth pack 1: everyday life in the city |
| `pack-earth-2.js` | Earth pack 2: weather, disasters and the people who help |
| `pack-earth-3.js` | Earth pack 3: the calendar and the seasons (Ramadan, Lebaran, 17 Agustus, Imlek, school days, rainy and dry season) |
| `pack-earth-4.js` | Earth pack 4: the sky, the spaceport and stories that lead into each other |
| `pack-earth-5.js` | Earth pack 5: scenes that bring something new into the street |
| `pack-earth-6.js` | Earth pack 6: the small holidays (the mini days of season.js), one scene each. day |
| `pack-earth-7.js` | Earth pack 7: more small holidays (mini days of season.js), one scene each. day |
| `pack-mars-1.js` | Mars pack 1: the crew at mars-1 |
| `pack-mars-2.js` | Mars pack 2: crew scenes with things to see at mars-1 |
| `pack-moon-1.js` | Moon pack 1: the crew at luna-1 |
| `pack-moon-2.js` | Moon pack 2: crew scenes with things to see |

## `src/scripts/seasons/`

| File | For |
|---|---|
| `adha.js` | Iduladha, the day before to three days after |
| `games-adha.js` | Iduladha, look 2 to 5: a game for each, about the animals in the meadow and the boxes for the neighbours |
| `games-hantu.js` | The night of ghosts, look 2 to 6: a game for each, with friendly ghosts only and nothing that jumps out |
| `games-imlek.js` | Lunar New Year, look 2 to 6: a game for each |
| `games-lebaran.js` | Lebaran, look 2 to 6: a game for each, about the house, the kitchen and the visits |
| `games-liburan.js` | The summer break, look 2 to 6: a game for each |
| `games-merdeka.js` | Independence Day, look 2 to 6: a game for each |
| `games-natal.js` | Christmas, look 2 to 6: a game for each |
| `games-ramadan.js` | Ramadan, look 2 to 6: a game for each, about the evening, the kitchen and the street |
| `hantu.js` | The night of ghosts, 25 to 31 October, the local version of Halloween: friendly ones only, no blood and no sudden noise |
| `imlek.js` | Lunar New Year, five days before to Cap Go Meh |
| `lebaran.js` | Lebaran, from the night of takbiran to a week after |
| `liburan.js` | The long school holiday, 20 June to 14 July |
| `merdeka.js` | Independence Day, 10 to 20 August: red and white all over the page, a sack race at the bottom of it, and in the city a contest against the building next door |
| `natal.js` | Christmas, 18 to 31 December |
| `newyear.js` | New Year, 28 December to 3 January |
| `pairs-autumn.js` | The pairs of August and October that have something of their own |
| `pairs-december.js` | natal+newyear, 28 to 31 December: the ornaments on the tree in Contact go up as fireworks, the gift train carries fireworks, and the big tree on the plaza is the stage of the countdown. natal.js … |
| `pairs-lunar.js` | The pairs around Ramadan and Lunar New Year that have something of their own |
| `ramadan.js` | Ramadan. A calm evening: moon and star lights that brighten at 17:30, the real phase of the moon over the hero desk, one takjil hidden in the page every day, and a takjil market in the city. … |
| `special-holidays.js` | Six holidays of the Indonesian calendar |
| `special-q1.js` | The special days of January to March |
| `special-q2.js` | The special days of April to June |
| `special-q3.js` | The special days of July to September: the summer games, Moon landing day, Sysadmin Day, Cat Day, Programmers' Day and the Mid-Autumn Festival. season.js loads this file on those days only |
| `special-q4.js` | The special days of October to December |

## `src/scripts/worlds/`

| File | For |
|---|---|
| `art.js` | Drawings for the Moon and Mars worlds, as inline SVG strings (no image files) |
| `evnames.js` | Names for the Event Book of the events on the Moon and Mars (moon.js and mars.js keep only a short key per event) |
| `index.js` | The Moon and Mars worlds. city-game.js imports this file the first time the visitor switches worlds, so a visitor who only reads the portfolio never downloads it |
| `mars.js` | The Mars mission at mars-1 (run by mission.js): ten sols, a sol is a minute and a half, gravity about twice the Moon's |
| `mission.js` | A mission on a world: the clock (days on the Moon, sols on Mars), the suit battery, the job board, the HUD, saving, the back button, and the end with the reward |
| `moon.js` | The Moon mission at luna-1 (run by mission.js): seven days on the surface, a day is a minute |
| `play.js` | Walking around a world: the astronaut, the rover, the camera, the keys and the touch buttons, and the things you can walk up to and use |
| `ride.js` | The ride between worlds, seen from the cabin: a capsule window, a sky that turns from blue to black, clouds, stars, and the Earth, Moon or Mars growing or shrinking outside |
| `scene.js` | One world's landscape (the Moon or Mars): a sky, three layers of ground that move at different speeds when the camera pans, and the base |
| `stories.js` | The crew's small scenes on the Moon and Mars: the stories of events/story.js, played at the base while a world is open |
| `worlds.css` | The Moon and Mars worlds and the cabin ride (src/scripts/worlds/) |

## `src/styles/`

| File | For |
|---|---|
| `player.css` | music player, shared by the home page and the playground (both import this file) |
| `site.css` | All CSS of the home page, the city, the Moon and Mars. One namespace for class names and keyframes |

## `tests/`

| File | For |
|---|---|
| `actions-events.spec.ts` | City actions: tap someone walking in the street, pick one of three things for them to do, watch it play with its props, and find it in the Event Book's Actions tab |
| `arrival.spec.ts` | The arrival animation (Intro.astro): who gets it, and that the letters land on the logo |
| `base.ts` | The site changes with the calendar, so every test runs on an ordinary day |
| `certs.spec.ts` | The certificates below the resume timeline: folded wall, large view, and the buttons on the awards |
| `city-cheats.spec.ts` | The ⚙ menu: jumping stages while scenes play (up and down), the search-and-pick boxes and the graphics levels |
| `city-life.spec.ts` | City life: people swing their arms, wheels turn, the bakso cart is drawn, mountains sit behind the city and move with the pan, and the 📍 chip in the log zooms to the event |
| `crew.spec.ts` | The crew capsule must stay close to person-sized and keep one size from the pad to the landing |
| `edition-games.spec.ts` | The game of every look of the big themes (New Year’s are in editions.spec.ts and season-themes.spec.ts) is played to its end, with and without motion |
| `editions.spec.ts` | The editions of the big themes: the season menu in the bar, what drifts through the page, and New Year's own games |
| `events.spec.ts` | The Event Book lists every event on the three worlds and marks the ones that ran, with the campaigns on top; the graphics menu switches power saver |
| `hero-sky.spec.ts` | The hero desk and the contact card follow the city's clock and weather: night, dusk and rain reach both |
| `light-page.spec.ts` | The first download stays small, and a weak device gets the lighter hero: see "Light by default" in docs/structure.md |
| `page-fx.spec.ts` | Page extras: navbar marker, Resume as a rail line with stations, stats odometer, playground preview |
| `phone.spec.ts` | Phone reading: what steps aside on the way down, and the lists that start folded (src/scripts/phone.js) |
| `player.spec.ts` | The music player's box and its covers (public/js/mp-window.js, public/js/player.js): a window on a wide screen, a sheet with three heights on a phone |
| `port.spec.ts` | Phase 1 check: the Astro build must look and behave like the old single index.html |
| `scroll-scenes.spec.ts` | Stickers, stacked sections, and the cable that switches the screens on in Selected work |
| `season-places.spec.ts` | The yearly themes in the 3D room, on the Moon and on Mars: every theme dresses the place, its toy can be played to the end, and the place is as it was once the theme is gone |
| `season-themes.spec.ts` | Every theme that has a pack, and every pair with its own game: both sizes, light and dark, no errors, no sideways scroll, still under reduced motion |
| `season.spec.ts` | The yearly themes: which one is on, how two share a day, and what the page does with it |
| `skills-map.spec.ts` | The Skills section lists the stack as a folder tree; tapping a folder filters the chips, and project cards get their own accent |
| `soak-stories.spec.ts` | Soak test: 200 stories from the Earth packs back to back on the city, fast-forwarded (no waits, moves in one frame). Every person, car and bubble a story makes is gone when it ends, no task blocks … |
| `special-days.spec.ts` | The special days and their five lighter looks (season-days.js), the six holidays of special-holidays.js, and the street props of the small days |
| `stories.spec.ts` | Stories from the event packs: one runs, the Event Book lists it and counts its variant |
| `world-stories.spec.ts` | The crew's stories on the Moon: the pack loads when the world opens, a story plays at the base with its radio log, and the Event Book's Moon tab lists it and counts its variant |

## `tools/`

| File | For |
|---|---|
| `_adb.py` | Dev helper (not deployed): drive the Android emulator and save screenshots to tools/_cap/. usage: python tools/_adb.py prefix "step;step" step: wait:ms / tap:x,y / text:abc / key:CODE / … |
| `_cap.py` | Dev helper (not deployed): headless screenshot of any URL into tools/_cap/. usage: python tools/_cap.py URL name [W H] [wait_ms] |
| `_err.py` | Dev helper (not deployed): run the page headless and report JS errors, card count and layout widths |
| `_pw.py` | Dev helper (not deployed): drive a local app with Playwright and save screenshots to tools/_cap/. usage: python tools/_pw.py URL prefix W H "step;step;..." step: wait:ms / click:x,y / shot:name / … |
| `_shot.py` | Dev helper (not deployed): headless screenshot of index.html. usage: python _shot.py name W H pos theme [modal] pos |
| `align_lyrics.py` | Word-level lyric timing for the bundled songs |
| `build_certs.py` | Certificates for the Resume section: one webp each in public/assets/certs-2/, from the owner's own folder of certificates |
| `build_images.mjs` | Makes WebP copies of big PNG covers (max 1280 px wide), so cards and the playground load a fraction of the bytes |
| `build_media.py` | Collect real screenshots, design renders and demo clips for each project into assets/shots/ and write assets/media.js (window.MEDIA = {project key |
| `build_projects.py` | Fetch every public, non-fork repo of the owner with its README and write assets/projects.js |
| `build_stickers.mjs` | Draws the section stickers (src/assets/stickers/*.webp) from the voxel objects in src/scripts/voxel-shapes.js: one light, one camera angle, a white die-cut edge |

## Pictures, clips, songs and fonts

| Folder | Files |
|---|---|
| `docs/design/` | 2 webp |
| `public/assets/` | 7 svg, 11 webp, 1 pdf, 1 png, 4 jpg |
| `public/assets/certs-2/` | 28 webp |
| `public/assets/shots/apk-resep-ai/` | 4 webp |
| `public/assets/shots/bgn/` | 1 webp |
| `public/assets/shots/deep-notes/` | 2 webm, 4 webp |
| `public/assets/shots/gandengin/` | 6 webp |
| `public/assets/shots/gdgoc-ecommerce/` | 2 webp |
| `public/assets/shots/kelilink/` | 1 jpg, 1 mp4, 1 webm, 13 webp |
| `public/assets/shots/sahabatbuku/` | 1 webp |
| `public/assets/shots/sekitarkampus/` | 3 webp |
| `public/assets/shots/sekitarkampus-2/` | 1 webp |
| `public/assets/shots/skakmat-2/` | 6 webp |
| `public/assets/shots/smart-2/` | 16 webp |
| `public/assets/shots/smartcook/` | 10 webp |
| `public/assets/shots/soko/` | 6 webp |
| `public/assets/shots/talenthub/` | 6 webp |
| `public/img/` | 1 png |
| `public/music/` | 14 mp3 |
| `public/music/covers/` | 14 jpg |
| `public/music/lyrics/` | 4 json |
| `src/assets/icons/` | 92 svg, 7 webp |
| `src/assets/stickers/` | 6 webp |

## Kept in the visitor's browser

| Key | Storage | Used in |
|---|---|---|
| `city-mars` | local | `worlds/mars.js` |
| `city-moon` | local | `worlds/moon.js` |
| `city-museum` | local | `city/index.js` |
| `city-notes` | local | `city/index.js`, `worlds/mission.js` |
| `city-ride` | local | `city-game.js`, `worlds/index.js` |
| `city-save` | local | `city-game.js`, `season-kit.js` |
| `city-snd` | local | `pages/playground.astro`, `city/index.js` |
| `city-worlds` | local | `city-game.js`, `city/index.js`, `crew.js`, `worlds/index.js` |
| `ly-off` | local | `public/js/player.js` |
| `mp-list` | local | `public/js/player.js` |
| `mp-now` | session | `public/js/player.js` |
| `mp-piped-dead` | local | `public/js/player.js` |
| `pg-help` | local | `pages/playground.astro` |
| `pg-joy` | local | `pages/playground.astro` |
| `pg-mood` | local | `pages/playground.astro` |
| `pt` | session | `components/Curtain.astro`, `components/Intro.astro`, `pages/playground.astro` |
| `stats` | local | `main.js` |
| `sv-air` | local | `season-menu.js` |
| `sv-bar` | session | `components/Intro.astro`, `intro-scene.js` |
| `sv-ed` | local | `season.js` |
| `sv-evbook` | local | `events/book.js` |
| `sv-evdeck` | local | `events/engine.js` |
| `sv-evvar` | local | `events/book.js` |
| `sv-mp-lay-pg` | local | `pages/playground.astro` |
| `sv-mp-lay2` | local | `public/js/mp-window.js` |
| `sv-quiet` | session | `public/js/player.js`, `season.js` |
| `sv-saver` | local | `events/perf.js` |
| `sv-season` | local | `season.js` |
| `sv-sfx` | local | `sfx.js`, `worlds/ride.js`, `worlds/stories.js` |
| `sv-stamps` | local | `season.js` |
| `sv-tap` | local | `city/index.js` |
| `sv-toys` | local | `season-kit.js` |
| `sv-visit` | local, session | `components/Intro.astro` |
| `theme` | local | `layouts/Base.astro`, `main.js` |

## The page's own events

| Event | Sent by | Heard by |
|---|---|---|
| `city` | `city/index.js`, `season-kit.js`, `worlds/mission.js`, `worlds/stories.js` | `city-game.js`, `city/index.js` |
| `hero-ready` | `hero-scene.js` | `season-kit.js` |
| `m3-intro` | `components/Intro.astro` | `dock.js`, `main.js` |
| `sv-angpao` | `seasons/imlek.js` | `seasons/ramadan.js` |
| `sv-leave` | `public/js/transition.js`, `voxel-fx.js` | `seasons/newyear.js`, `voxel-fx.js` |
| `sv-music` | `public/js/player.js` | `pages/playground.astro`, `city/index.js` |
| `sx-drop` | `seasons/natal.js` | `seasons/pairs-december.js` |

## Tests

| File | Tests | The first ones |
|---|---|---|
| `actions-events` | 1 | a passer-by can be tapped and given an action |
| `arrival` | 9 | a new browser that the host checks first still gets the full animation, then the short one on a reload; moving inside the site, a deep link and reduced motion open the page at once |
| `certs` | 3 | every certificate has a picture, and the newest is first; the wall folds, a certificate opens large, and arrows go around |
| `city-cheats` | 1 | cheats work while events run, and graphics has levels |
| `city-life` | 1 | city life details and event chip |
| `crew` | 1 | crew capsule keeps its size next to people |
| `edition-games` | 2 | a look’s game gives its stamp, its place in the album and coins once a year; a shared day keeps the first game too; the city: every look sends its own parade down the street |
| `editions` | 6 | the season menu: other looks, the switch for the air, and Escape; a device keeps its look, and without storage there is one all the same |
| `events` | 1 | event book and power saver |
| `hero-sky` | 1 | hero and contact follow the city sky |
| `light-page` | 8 | pictures further down wait, and the CV page loads when its button is pressed; a weak device skips the voxel layer, still gets past the boot screen, and draws the hero one to one |
| `page-fx` | 1 | page extras load after first paint |
| `phone` | 3 | phone: the music pill and the nav button step aside while reading down; long lists start folded on phones only, and open with their button, a filter or a search |
| `player` | 11 | ${where}: a player that was resized before opens with its tabs and lyrics; ${where}: small and large again in one drag |
| `port` | 2 | new build loads with no script errors and no sideways scroll; new build renders the same content as the live version |
| `scroll-scenes` | 5 | every section title has its sticker, and the pictures wait until they are near; the cable comes down with the page and switches each screen on |
| `season-places` | 6 | the room, lebaran: a guest empties a jar, and it can be filled again; the room: a theme that ends takes its toy along, and a special day puts its object on a stand |
| `season-themes` | 40 | the shared day hangs 12 and 4 lights, and the lights stay on the cable; new year game: five fireworks from the button give the stamp, by pointer and by keyboard |
| `season` | 20 | strength runs from 0.2 to 1 and back; the first and last day of every theme in 2027 |
| `skills-map` | 1 | skills map filters and cards get an accent |
| `soak-stories` | 1 | 200 stories in a row leave nothing behind |
| `special-days` | 6 | muharram: the torches, ${OLDER}; musicday: the piano, ${OLDER} |
| `stories` | 1 | a story runs and its variant lands in the book |
| `world-stories` | 2 | a Moon story plays at the base and lands in the book; a Mars story plays at the base and lands in the book |

## Commands

- `npm run dev`: `astro dev`
- `npm run build`: `astro build`
- `npm run preview`: `astro preview`
- `npm run check:css`: `node scripts/check-keyframes.mjs`
- `npm run check:size`: `node scripts/check-size.mjs`
- `npm run check:events`: `node scripts/check-events.mjs`
