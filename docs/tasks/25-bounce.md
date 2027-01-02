# 25 Bounce

**State:** Done, 1 January 2027 · **Needs:** 19 · **You own:** `app/src/games/bounce/`, `app/src/rules/games/bounce.js` (one line: `export default sport(course)`), `app/src/rules/courses/bounce.js`

## Goal
One thumb, one ball, one more go. Tap to keep a ball going up through turning rings, passing only where the ring matches it.

## How it plays
- Each tap gives the ball a small hop; otherwise it falls. Rings and bars turn in its way, each in four colours. **You can only pass through the part that matches your ball.** A star between them gives a point, and a small gem changes your colour.
- Touch the wrong part, or fall off the bottom, and that go is over. Start again at once: **as many goes as you like in 2 minutes, and your best counts.**
- The same course for everyone. It gets harder slowly: one ring, slower; two rings turning opposite ways; bars; small rings.
- You see the others' best heights as thin lines with their faces (`others`, `sc`), so you pass people on the way up.

## Build
- **Everyone can play, colour-blind or not.** Each colour also has a pattern or mark on the ring and on the ball (dots, lines, waves, plain), and the four colours are checked for the common kinds of colour blindness.
- **Course:** sections from the seed, by height, so it has no end and is always possible. Turning follows the time since this go began, so a go can be repeated exactly.
- **Movement** needs no planck: height and speed in 1/120 s steps, and exact sums for whether the ball touches a piece of ring. Kind at the edges: 2 points of slack.
- A go starts on the first tap. The first two obstacles can be passed by anyone.
- **Drawing:** glowing rings on deep ground, or clean enamel on pale. A short trail. The end of a go is quick: the ball breaks into a few bits and you're back at the start in under a second. Never make them wait.
- `add` is the best score so far. Send only a new best; `n` is how many goes you've had.
- **Replay:** the last 6 seconds of the best go.
- The owner described this from a picture, and has said this is the right idea. If they send a recording of the one they know, compare and adjust.

## Done when
- [x] Passes `npm run shots`. You want another go every time
- [x] A program that plays well gets past height 60 on 500 seeds, so none is impossible
- [x] Simulated beginners reach 3 to 8, good players 20 to 40
- [x] Every tap is felt within one frame
- [x] Playable with the colours turned to grey

## What was built
- **The course** comes from the seed by height and has no end: rings, two bars, squares, two rings turning opposite ways, a windmill, and small rings. Two bars, and two rings, are each other's mirror image, so both open at the same moment. The first two things are rings with the ball's colour on two sides, and turn slowly.
- **One go** is `hop.ts`: height and speed in steps of 1/120 s, and exact sums for how close the ball is to a part that isn't its colour. 2 points may be touched. A test compares the sums with what the picture really draws, for every kind.
- **500 courses, all climbed past 60** by a program that tries many taps at once (`climbs` in `test/help/bounce.mjs`). The usual check does 100; after changing the course or the ball, run `ALL=1 node --test test/rules/bounce.test.mjs`.
- **Made-up people**: beginners reach 3, usual players 8, good players 23 in two minutes. How unsteady a real thumb is, is a guess: see task 28.
- **Colours**: ivory (ink by day), amber, red and blue, at least 30 apart in Lab for everyone and for the three kinds of colour blindness. Plain, dots, lines and waves on the rings and the ball. Looked at in grey.
- **Where you are** is enough to know everything else: stars and gems are behind you once you've been higher. So the replay is only heights, about 700 letters for six seconds.
- **A tap** counts when the finger touches, not when it leaves, and a second thumb works too. On a computer the space bar is a tap. The ball is back at the start in 0.7 s; a tap after a third of a second starts at once.
- **The others' faces** stand at the line of their best go, and your own best is a gold line.
- Instead of "Easier aim" there's "Slower turning", three quarters of the speed, from your next go.
- A pause, or time running out, in the middle of a go: it counts as far as it got.
- **Found on the way:** a kept picture (`pen.still`) disappeared when its own middle was past the right or bottom edge of the screen, in every sport. Fixed in `Pen.ts`.
- Bonuses: roofs, clouds, the moon and a planet as you climb, three new sounds, sparks when the ball breaks.
- Drawing takes 0.4 ms a picture, and under 2 ms slowed four times.

## Two ways to play (2 January 2027, asked for by the owner)
- **Endless** is what there was, and is still what you get if nobody changes it. **Race** is a set number of obstacles, 8, 12 or 16, and the first to the top wins.
- **Each obstacle passed is kept.** Past it there's a small tray with a lamp: the ball rests there, and a fall goes back to that tray with the colour it had. There's no other punishment. The clock runs on, which is enough.
- **Time:** 2, 3 and 4 minutes, so that about nine beginners in ten reach the top in time: made-up people took 37 (usual) to 89 seconds (slow) for 8, and 76 to 212 for 16. Someone good needs about half a minute for 8.
- **Points:** whoever reaches the top always has more than anybody who didn't, and quicker is more, to the tenth of a second. Who didn't is counted by how far they came.
- **The others** are on a rail up the side, each at the height they've reached (`Rail.tsx`). A moment at the top, with paper in the air, before the scores.
- **In the code:** `hop.race` is how many, `hop.floor` the tray. In a race an entry in the list is the tenths of a second when an obstacle was passed, or 0 for a fall. `course.way(cfg)` says which way is played, and `ways` in `index.tsx` has the pictures of how to play it.

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/bounce.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 19 (1 January 2027): `course.done` can end a game early (the ball falls). `p.at([height])` shows the others how high someone is.
- From 24 (1 January 2027): `src/games/tally.tsx` is the board for a game against the clock. It needs `n` in the hud to change with every shot, or "+3" twice running shows once.
- From 24 (1 January 2027): A thing in a path with other than three numbers needs `n` (its count), or the replay reads rubbish.
