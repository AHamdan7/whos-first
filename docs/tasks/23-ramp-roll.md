# 23 Ramp Roll

**State:** Done, 1 January 2027 · **Needs:** 19 · **You own:** `app/src/games/ramp/`, `app/src/rules/games/ramp.js` (one line: `export default sport(course)`), `app/src/rules/courses/ramp.js`

## Goal
The fairground game of rolling balls up a ramp into rings (skee ball). Our name is Ramp Roll, because Skee-Ball is a trademark.

## How it plays
- **Nine balls.** Flick one up the ramp. It jumps off the end and lands in a ring: 10, 20, 30, 40, 50, and two small ones worth 100 in the top corners.
- Power decides how far, direction decides which side. The 100s ask for both to be right.
- The ninth ball is gold and counts double. Best is 1,000.
- All nine at your own speed, 90 seconds at most.

## Build
- **Movement:** rolls up a lane (planck from above is enough), then flies with `throwBall()` from the lip, then lands: bounces off the rings' edges and drops into whichever hole it ends above. Balls that fall short roll back and can be thrown again, once.
- The rings are circles at a slope in space; the same camera for all.
- **Drawing:** a warm wooden cabinet with brass rings and small lamps that light as you score; old mechanical number wheels for the score. Light and dark looks: afternoon fair, evening fair. Not garish.
- Sounds: `roll`, a wooden knock, a soft bell for 50 and a brighter one for 100.
- **Replay:** the best ball; a 100 before a 50, the later one if equal.

## Done when
- [x] Passes `npm run shots`, and is fun after 20 games
- [x] Simulate 1,000 players: beginners 180 to 260, good players 380 to 520. Aiming at 100 every time is a real gamble, not the best plan
- [x] Every ball ends somewhere within 5 seconds
- [x] What you see and what you score always agree, checked on 5,000 throws
- [x] Smooth when slowed 4 times

## What was built
- **The machine** is numbers in `roll.ts`: a lane, a lip at 60 degrees, and a board at 34 degrees with six brass rings, a hole at the lowest point of each. Everything that misses them rolls down into the 10, so a ball on the board is never worth nothing.
- **The ball** is worked out in steps of 1/120 s, four parts each on the board: bounces off brass, rails and wood, rolls down, drops through the hole it's over. What's scored is the hole it fell through, never a guess. 5,000 balls: every one in the hole it was scored for, the longest 4 s. Two slats and a corner of solid wood stop a ball lying behind the hundreds.
- **How far** grows with the logarithm of the flick, so twice as quick is the same step further for everyone.
- **Made-up people** (`test/help/ramp.mjs`): beginners 244, good players 431 going for the fifties, 409 always going for the hundreds and much less steady, 388 for the forties. Easier aim adds a little.
- **One that rolls back** can be thrown again, once. A second time it's lost, and counts nothing.
- **Number wheels** over the cabinet turn to the new score. They're four small columns in the page, not in the scene, so they can be read aloud. Nine circles below show what each ball made.
- **Rings are drawn in halves**: a ball is behind the near half of every ring it's in, and behind the whole of a ring it's above.
- The lane starts nearer the board than planned (1.2 m), so the rings are large enough to read on a small phone.
- Bonuses: lamps that run faster after a fifty, a big wheel turning slowly behind, a slower second look in the replay.
- Drawing takes 0.6 ms a picture, and 2 to 3 ms slowed four times.

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/ramp.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 19 (1 January 2027): `throwBall()` and `fly()` in `src/stage/flight.ts` are tested. `Finger.speed()` gives points a second over the last 80 ms.
- From 22 (1 January 2027): `ball.ts` in Basketball has a small `off()` that pushes a ball off the nearest point of something round or flat: copy the idea for the rings on the ramp.
- From 22 (1 January 2027): On this test computer a picture can take 200 ms, so a finger seems to stop before letting go. Set `globalThis.seldom = .5` before a real flick in a picture test.
