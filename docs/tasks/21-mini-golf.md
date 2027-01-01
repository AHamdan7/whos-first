# 21 Mini golf

**State:** To do · **Needs:** 19 · **You own:** `app/src/games/golf/`, `app/src/rules/games/golf.js` (one line: `export default sport(course)`), `app/src/rules/courses/golf.js`, `app/tools/golf/`

## Goal
Little handmade holes, seen from above at a slight angle, with a putt that feels exact.

## How it plays
- **Three holes a game** (six as a setting), chosen from nine, the same for everyone. Each has a par. No more than 8 strokes a hole.
- **Pull back from the ball and let go.** A line shows direction; its length and colour show power. Slide back to the ball to cancel. Drag anywhere else to look around the hole.
- Everyone plays at once. You see the others' balls as faint dots on the same hole, moving about once a second (`onAt([hole, x, y])`, and `at` in `others`). They don't touch yours.
- Fewest strokes wins. A hole in one gets its moment.

## Build
- **Nine holes** as data: outline, walls, sand (slows), water (back to where you were, one stroke), slopes (push), bumpers, tunnels, something that moves. In order, they teach: straight, one corner, sand, a bank shot, a slope, water, a moving gate, a tunnel, and everything together.
   Each has its own small world in the chosen look, with a nod to somewhere: cedar hills, a desert camp at night, a city garden square, a harbour. Shapes, not famous buildings.
- **Movement:** planck from above with rolling friction, 1/120 s steps, never missing a wall at full power. The ball drops if it crosses the cup slowly enough, rims out if it's a bit fast, and jumps it if it's very fast.
- **Moving parts** follow the room's clock (`now() - start`), so everyone's gate is in the same place at the same time.
- **Course checker** (`tools/golf`): a small program that plays each hole thousands of ways, to prove it can be done, find its best, set par, and find spots where a ball could get stuck.
- The score is strokes; `lower: true`. A hole not finished, or never started, counts as 8: give the course an `unfinished()`, so leaving early can't win.
- **Replay:** the best single putt: the longest that went in.

## Done when
- [ ] The checker proves every hole can be done at par or better, and none is stuck
- [ ] Passes `npm run shots`. All nine holes fit and read well at 320 wide
- [ ] Fun after playing all nine twice. Write down which two holes are weakest and improve them
- [ ] The line shown and the ball's first metre agree exactly
- [ ] Smooth when slowed 4 times, with 14 other dots

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/golf.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 19 (1 January 2027): A moving gate must follow `this.p.now() - this.p.start`. `lower: true` and `unfinished()` are ready and tested in `shots.js`; the standings and live scores turn round by themselves.
- From 20 (1 January 2027): `feel("putt")` is there for the stroke, and `cup` for the hole. planck lives in the late part: import it only from files that `all.ts` reaches.
