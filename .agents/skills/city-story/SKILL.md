---
name: city-story
description: Use to add or change something that happens in the footer city, on the Moon or on Mars - a story, a big event, a person, a vehicle, a building stage, a sound or a menu entry.
---

# The city and its stories

`AGENTS.md`, "Footer city", is the reference for how the city works. Choose the smallest thing that does the job:

1. **A story** (data only): people meet, talk, a vehicle comes, the log tells how it ended. Nearly everything is one. The language is explained at the top of `src/scripts/events/story.js`; the stories are in `events/packs/pack-<world>-<n>.js`.
2. **An event** (code): something that needs its own drawing or changes buildings. `EVENTS` in `src/scripts/city/index.js`.
3. **A theme's scene**: only while a theme is on. `season-city.js`, see `season-work`.

## A story

- Several people per role, several places and at least two endings, so it isn't the same twice.
- Speech bubbles are a few words, the way people really talk. The log line says what happened.
- Nobody dies and nobody is mocked. Injuries end well.
- `npm run check:events` checks the language, the names and the size, and counts the variants. Then `npx playwright test stories world-stories`.

## An event

- Wait with `sleep()` only, tidy up in `finally`, and take a tag so two scenes don't share a place.
- Clamp every duration: `animate()` throws on a negative one.
- What flies at the city goes through `threat()`, so the defences can answer.
- The game layer and the themes talk to the city through `ft._city` and never reach into its elements.
- The city stays in its own chunk: nothing of it may load with the page.

## Try it

Open `#evtest` at the footer, or the ⚙ menu:

```js
__ev.set(8, 20)          // stage 8, eight in the evening
__ev.run('flood')        // run one event
__ev.list()              // what there is
```

Then leave the page alone for a few minutes and read the log: the scheduler has to pick it up by itself and nothing may stay behind. Check it at phone size too; the street is narrower and the buttons cover the top.
