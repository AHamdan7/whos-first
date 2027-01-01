# 24 Cup Toss

**State:** To do · **Needs:** 19 · **You own:** `app/src/games/cups/`, `app/src/rules/games/cups.js` (one line: `export default sport(course)`), `app/src/rules/courses/cups.js`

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
- [ ] Passes `npm run shots`, and is fun after 20 games
- [ ] Simulate 1,000 players: beginners clear 4 to 6 cups, good players clear the rack with 15 to 30 seconds left
- [ ] Every cup in every layout can be hit, both straight in and with a bounce
- [ ] What you see and what you score always agree, checked on 5,000 throws
- [ ] Smooth when slowed 4 times

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/cups.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 19 (1 January 2027): Two throws for the same number would be too easy to copy from each other: seed the rack, not the hand. `src/stage/README.md` is the how-to.
- From 21 (1 January 2027): `feel("splash")` is there.
- From 22 (1 January 2027): `needs()` in Basketball finds the throw that lands exactly somewhere, by trying the real ball. Cheaper than working out the air by hand.
- From 22 (1 January 2027): Let what is ordinary for this person become the ordinary throw (`usual` in Basketball): beginners were far happier.
- From 23 (1 January 2027): Draw a thing that can hold a ball in two halves, as with the rings on the ramp: far half, ball, near half.
- From 23 (1 January 2027): `room` ends above the "Easier aim" button. Something in the middle may reach about 34 points lower: the button is at one side.
