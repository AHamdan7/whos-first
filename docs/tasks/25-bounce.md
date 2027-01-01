# 25 Bounce

**State:** To do · **Needs:** 19 · **You own:** `app/src/games/bounce/`, `app/src/rules/games/bounce.js` (one line: `export default sport(course)`), `app/src/rules/courses/bounce.js`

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
- [ ] Passes `npm run shots`. You want another go every time
- [ ] A program that plays well gets past height 60 on 500 seeds, so none is impossible
- [ ] Simulated beginners reach 3 to 8, good players 20 to 40
- [ ] Every tap is felt within one frame
- [ ] Playable with the colours turned to grey

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/bounce.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 19 (1 January 2027): `course.done` can end a game early (the ball falls). `p.at([height])` shows the others how high someone is.
- From 24 (1 January 2027): `src/games/tally.tsx` is the board for a game against the clock. It needs `n` in the hud to change with every shot, or "+3" twice running shows once.
- From 24 (1 January 2027): A thing in a path with other than three numbers needs `n` (its count), or the replay reads rubbish.
