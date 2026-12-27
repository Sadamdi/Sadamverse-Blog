# The project and its owner

## What it is

The portfolio of one person, a backend engineer who is also a student. It should feel like a place with things to find: a desk in 3D, a city in the footer, a radio, a room to walk through, the Moon and Mars, and a different look for every holiday. Visitors are recruiters, fellow students and friends, mostly on phones.

## Working with the owner

- Write to them in casual Indonesian. Everything in the repo and on the site is in English.
- They want finished work, not a sketch. If something is worth doing, do it to the end, check it, and say plainly what is left.
- They often read on a phone: short answers, the result first. Send pictures of anything visual, on a phone and on a computer.
- They say what feels wrong in a few words. Find out what they did and repeat it before you explain.
- Ask before you merge, unless they already said so for this piece of work. Merging puts it online.

## Decided

| What | Why |
|---|---|
| No AI is ever named as an author or co-author, in any commit, pull request or file | The owner's rule. It beats the default of any tool |
| Everything goes through a pull request | A push to `main` goes online at once |
| No client framework, no server code besides small PHP files | The host serves only static files and PHP |
| Titles that decode letter by letter (`src/scripts/decode.js`) stay | Meant to be like that, not a bug |
| Fonts stay: Inter, JetBrains Mono, Departure Mono | |
| Pictures of the themes are drawn in code | They stay small, take any colour, and the host can't break them |
| The first visit boots like a computer and shows the word sadamverse over a pixel town; a reload has a short bar of its own (December 2026) | The two must not be mistaken for each other |
| Worship, places of worship and slaughter are never a game or a joke. Nyepi is silent. Good Friday and the days of remembrance (1 October, 10 November) are calm | Respect |
| Nobody dies in the city's stories; injuries only | |

## Every year

- When the new joint decree on public holidays is out (the one for 2027 came on 15 September 2026), put its dates in `src/scripts/events/calendar.js`. `docs/seasons.md`, "Dates", says which ones.
- Yadnya Kasada and Earth Hour are announced a year at a time. Only 2027 is in.
- Holi has only 2028, because the sources disagree on the other years.
- `ZODIAC` in `season-looks.js` runs to 2030.
