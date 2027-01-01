# 21 Mini golf

**State:** Done, 1 January 2027 · **Needs:** 19 · **You own:** `app/src/games/golf/`, `app/src/rules/games/golf.js` (one line: `export default sport(course)`), `app/src/rules/courses/golf.js`, `app/tools/golf/`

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
- [x] The checker proves every hole can be done at par or better, and none is stuck
- [x] Passes `npm run shots`. All nine holes fit and read well at 320 wide
- [x] Fun after playing all nine twice. Write down which two holes are weakest and improve them
- [x] The line shown and the ball's first metre agree exactly
- [x] Smooth when slowed 4 times, with 14 other dots

## What was built
- **Nine holes** in `src/rules/courses/golf.js`, as numbers: Cedar Hill, The Square, The Dunes, Off the Wall, Downhill, The Harbour, The Garden Gate, The Tunnel, The Caravan. Each game takes one easy, one middling and one hard (two of each with six holes), in that order, the same for everyone.
- **Four small places** around them, by night and by day: cedar hills, a city square with a fountain, a desert camp, a harbour with boats. The green takes the person's cloth and the walls their wood.
- **The whole hole always fits on the screen**, so there's nothing to drag around for: a pull works from anywhere, and the finger never covers the ball. That replaces "drag elsewhere to look around".
- **The line is the truth**: it's the same ball on the same green, worked out a moment ahead with the gate moving too. A test compares the two on all nine holes. With "Easier aim" it also shows what happens after the walls.
- **The ball** in `green.ts`: planck from above. It slows on sand, runs down slopes, drops into the cup if it's slow enough, goes round the rim if not, and jumps over when it's fast. The gate has round ends, so a ball caught between it and a wall slides off; before that, one was once pushed out of the course. If one ever gets out, it goes back to where it last was.
- **The checker**, `node tools/golf/check.mjs` (three minutes; `--quick`; or one hole by name): from every place a ball can stop, is the cup still reachable, in how few strokes, and how do made-up beginners and careful people do? All nine can be done at par or better, and nothing is stuck. `--ways` saves one way for each hole in `ways.json`, and the tests play those.
- **The weakest two were The Harbour and The Caravan** (the gate was third). Three of twelve beginners gave up at the harbour, and eight of twelve at the caravan. The water is now narrower, the hill gentler, and there's one post less and a slower gate: careful people take 2.4 and 3.1 strokes (par 3 and 4), and one or two beginners in twelve run out. Off the Wall became par 3.
- **While you play** people are put in order by more or fewer than par, for the holes they've finished: three strokes after one hole isn't better than six after three. What's shown is always strokes, and "Good: 3" instead of "Par 3" (changed in 27: testers didn't know the word, or what −2 meant).
- Where a ball lies is kept through a pause or a reload. The others' balls are faint dots that glide.
- New sound: `splash`.

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/golf.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 19 (1 January 2027): A moving gate must follow `this.p.now() - this.p.start`. `lower: true` and `unfinished()` are ready and tested in `shots.js`; the standings and live scores turn round by themselves.
- From 20 (1 January 2027): `feel("putt")` is there for the stroke, and `cup` for the hole. planck lives in the late part: import it only from files that `all.ts` reaches.
