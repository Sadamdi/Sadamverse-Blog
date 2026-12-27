---
name: make-motion
description: Use to add, choose or repair an animation or transition - something arriving, leaving, answering a tap, looping, scrolling, an opening scene, confetti or fireworks - and when a movement stutters, feels slow or looks wrong.
---

# Make something move

## Should it?

Motion here does one of four things: it answers a tap, shows where something came from, shows that something changed, or is a moment of fun in a place made for fun. If it does none, leave it still. The more often people see it, the shorter it is; something seen on every scroll should hardly be noticed.

## Choose the cheapest way

| You need | Use |
|---|---|
| hover, press, on and off | a CSS transition on `transform` and `opacity` |
| arrive, leave, a loop | CSS keyframes: `node agents/tools/motion.mjs list`, then `css <name> --name <prefix><Name>` |
| start and place known only by the script, or something that can be cut short | `element.animate()`, and keep what it returns |
| follow the scroll | scroll timelines in CSS, as in "Scroll scenes" in `docs/structure.md` |
| many small pieces | one canvas: `season-air.js`, `fireworks.js`, `lanterns.js` |
| cubes, light, a camera | the three.js scene that is there already. Never a new renderer for one effect |
| a character | `make-mascot` |

## Make it feel right

- In 150 to 300 ms, out a little faster. A first visit or a win may take longer and can be skipped.
- Curves: `cubic-bezier(.23,1,.32,1)` in, `cubic-bezier(.77,0,.175,1)` across. Never `ease-in` for something that arrives.
- Start from `scale(.9)`, never from 0. Things with weight squash a little when they land; pixel things use `steps()`.
- Several things come 30 to 80 ms apart, in reading order, all within half a second.
- It leaves the way it came.

## Make it safe

- `transform` and `opacity` only. No width, height, top, margin or blur.
- Every `@keyframes` name is unique in the whole site: `motion.mjs css` refuses a taken one, `npm run check:css` finds the rest.
- With `prefers-reduced-motion` the end state shows at once.
- Loops stop off screen and in a hidden tab. Anything over 5 seconds that people can't stop is too long.
- `animate()` throws on a negative or missing duration: clamp it.
- Wait for the end with `transitionend` or `.finished`, not with a guess in milliseconds.

## Look at it

```bash
node agents/tools/motion.mjs sheet pop,hop --on robot        # single movements
node agents/tools/look.mjs film "#season-natal-3"            # the opening, frame by frame
node agents/tools/clip.mjs "#work" --scroll 1600 --as mp4    # a stretch of the page as a video
```

If it stutters: is the 3D desk being built at that moment (`window.__ready`)? Does it move anything but `transform` and `opacity`? Does a script write styles in every frame? Try it at graphics level 1 and on a phone.
