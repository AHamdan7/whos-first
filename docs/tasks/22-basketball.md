# 22 Basketball

**State:** Done, 1 January 2027 · **Needs:** 19 · **You own:** `app/src/games/hoops/`, `app/src/rules/games/hoops.js` (one line: `export default sport(course)`), `app/src/rules/courses/hoops.js`

## Goal
Sixty seconds of shooting, where getting into a rhythm feels wonderful.

## How it plays
- Flick up to shoot. A new ball is ready at once. As many as you can in 60 seconds.
- 2 points a basket, 3 if it touches nothing but net. Three in a row and the ball glows, and each is worth one more until you miss.
- After 15 seconds the hoop starts to move slowly from side to side; after 35 a little faster. The same for everyone.
- The last 10 seconds count double.

## Build
- **Flight** in three dimensions with `throwBall()`. The flick's direction and speed decide the throw, with gentle help for a near-right one, less help each time you're on a streak.
- **Rim and board:** the rim is a ring of small balls, the board a flat wall. The ball bounces off both, can roll round the rim and drop in or out. Worked out in small steps, so a fast ball never passes through.
- It counts when the ball goes down through the ring, and only once.
- **Net:** a dozen strings on springs, moved by the ball. Most of the joy is here, so spend time on it.
- **Drawing:** ball with turning lines, shadow on the floor, a court at night or in late sun. In front of or behind the rim must be right: draw the back of the rim, the ball, then the front, depending on where the ball is.
- Seeded movement of the hoop, by the room's clock (`now() - start`).
- The course has `secs: 60, shots: null`. Send the score at most once a second.
- **Replay:** the longest, cleanest basket.

## Done when
- [x] Passes `npm run shots`, and is hard to stop playing
- [x] Simulate 1,000 players: beginners 12 to 25 points, good players 50 to 80. No trick flick that always scores
- [x] Never a basket that looked in and didn't count, or the reverse. Test 5,000 throws against a slow, exact version
- [x] Smooth when slowed 4 times, with three balls in the air

## What was built
- **The ball** is in `ball.ts`: three dimensions, steps of 1/120 s, each cut into five near the ring. The ring is a true ring rather than small balls: the nearest point on it is found at every step, so it can roll right round. 5,000 throws against a version forty times as careful: 99% the same, and the rest were balls dancing on the iron.
- **Made-up people**, `test/help/hoops.mjs`: 1,000 minutes of play. Beginners 17, ordinary people about 38, good ones about 77; a beginner with easier aim about 38. Flicking as hard as you can, or always straight up, gets nowhere.
- **Everyone flicks differently**, so what's ordinary for *this* person slowly becomes the ordinary throw. Only uneven flicks miss.
- **The net**: twelve strings tied in diamonds, held together round each row so they hug the ball. As the ball leaves, the hem flips up. The ring dips when it's hit.
- **Help** for a near-right throw gets weaker with each one in a row, and is much stronger with "Easier aim".
- The board rolls on a rail when the hoop moves, so it looks like a thing that could move.
- **Scoreboard** over the hoop: seconds, points, in a row. Numbers and dots, so it's the same in both languages.
- **Replay**: the best basket once as it was, then slowly from nearby. Clean before touched, then how far the hoop was to the side.
- Drawing takes 0.7 ms a picture, and 3 to 5 ms slowed four times with three balls up.
- Not tried: a real phone, a real thumb. If flicks feel too hard or too easy, `FLICK` (how quick an ordinary one is) and `help` in `World.ts` are the two numbers to change.

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/hoops.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 19 (1 January 2027): `shots: null` for a game against the clock. `p.at()` and `p.shot()` can be called as often as you like: what's sent is limited in `Sport.tsx`.
- From 20 (1 January 2027): `feel("bounce")` and `feel("net")` are ready.
- From 21 (1 January 2027): `p.keep`, `p.mark`, `p.others` and `pen.still` are described in `src/stage/README.md`. What does not move should be one `still`.
