# 24 Cup Toss

**State:** Done, 1 January 2027 · **Needs:** 19 · **You own:** `app/src/games/cups/`, `app/src/rules/games/cups.js` (one line: `export default sport(course)`), `app/src/rules/courses/cups.js`

## Goal
Toss a ball into cups of lemonade across a long table (cup pong, for families).

## How it plays
- **Ten cups** in a triangle. Flick to throw. In: the cup slides away and the rest stay.
- Everyone clears their own table at once. 90 seconds, as many throws as you like.
- 10 points a cup. Two in a row 15, three or more in a row 20. A throw that bounces on the table first counts double. All ten cleared: 5 points for each second left, and a fresh rack.
- At 6 and at 3 cups left they close up into a neat shape, so the last one isn't miles away.

## Build
- **Flight** with `throwBall()`; it bounces on the table and off cups' rims. A cup is a tilted ring with a wall: in if the ball comes down inside the ring. Rim hits can tip in or out. Small steps, no passing through.
- Gentle help for a near throw, less on a streak, as in basketball.
- **Drawing:** a long table seen from your end, drinking glasses or paper cups in the look's colours, pale lemonade with a slice, a small splash and ripple when it lands. Cups nearer hide those behind them.
- No beer, no red party cups.
- Scene: a garden table in late sun, or under lanterns.
- **Replay:** the best throw: a bounce, then the furthest cup.

## Done when
- [x] Passes `npm run shots`, and is fun after 20 games
- [x] Simulate 1,000 players: beginners clear 4 to 6 cups, good players clear the rack with 15 to 30 seconds left
- [x] Every cup in every layout can be hit, both straight in and with a bounce
- [x] What you see and what you score always agree, checked on 5,000 throws
- [x] Smooth when slowed 4 times

## What was built
- **The ball and the glasses** are numbers in `toss.ts`: a table, ten glasses 11 cm across (TOP 5.5 cm each side), and steps of 1/120 s, four parts each near the glasses. In, when the ball comes down through the rim; what's scored is the glass it's lying in. 5,000 throws: none in a glass and not counted, the longest settled in under 2 s.
- **Every glass in every layout** (ten, six and three) is hit both straight and off the table, from a finger.
- **How far** grows with the logarithm of the flick (`FLICK`, `FURTHER`). Softer than `SPLIT` and it's a throw that bounces first: the ball lands where it will hop into the glass aimed for. It gets half the help, since it counts double.
- **Made-up people** (`test/help/cups.mjs`, the same people as at basketball): beginners land 6, usual players 8, good players clear the ten with 26 seconds left. With easier aim beginners land 9. Always bouncing pays only about a tenth more, and is less steady.
- **Two balls can go in at once**, so five or two can be left: they still close up, in the front places of the next shape.
- **A pause** brings back exactly the glasses that were left (`keep`).
- **Glasses are drawn in two halves** with the ball between them, lemonade you can see through, lemon and mint by the seed. Each half is kept as a picture, one size, and scaled.
- **The board over the game** (`src/games/tally.tsx`) is now shared with Basketball.
- Bonuses: paper lanterns that sway, ripples and a splash, the ball floats, a tip to try a bounce after a few throws, and a slow second look in the replay.
- Drawing takes 0.5 ms a picture, and under 2 ms slowed four times.

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/cups.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 19 (1 January 2027): Two throws for the same number would be too easy to copy from each other: seed the rack, not the hand. `src/stage/README.md` is the how-to.
- From 21 (1 January 2027): `feel("splash")` is there.
- From 22 (1 January 2027): `needs()` in Basketball finds the throw that lands exactly somewhere, by trying the real ball. Cheaper than working out the air by hand.
- From 22 (1 January 2027): Let what is ordinary for this person become the ordinary throw (`usual` in Basketball): beginners were far happier.
- From 23 (1 January 2027): Draw a thing that can hold a ball in two halves, as with the rings on the ramp: far half, ball, near half.
- From 23 (1 January 2027): `room` ends above the "Easier aim" button. Something in the middle may reach about 34 points lower: the button is at one side.
