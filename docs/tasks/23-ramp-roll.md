# 23 Ramp Roll

**State:** To do · **Needs:** 19 · **You own:** `app/src/games/ramp/`, `app/src/rules/games/ramp.js` (one line: `export default sport(course)`), `app/src/rules/courses/ramp.js`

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
- [ ] Passes `npm run shots`, and is fun after 20 games
- [ ] Simulate 1,000 players: beginners 180 to 260, good players 380 to 520. Aiming at 100 every time is a real gamble, not the best plan
- [ ] Every ball ends somewhere within 5 seconds
- [ ] What you see and what you score always agree, checked on 5,000 throws
- [ ] Smooth when slowed 4 times

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/ramp.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 19 (1 January 2027): `throwBall()` and `fly()` in `src/stage/flight.ts` are tested. `Finger.speed()` gives points a second over the last 80 ms.
- From 22 (1 January 2027): `ball.ts` in Basketball has a small `off()` that pushes a ball off the nearest point of something round or flat: copy the idea for the rings on the ramp.
- From 22 (1 January 2027): On this test computer a picture can take 200 ms, so a finger seems to stop before letting go. Set `globalThis.seldom = .5` before a real flick in a picture test.
