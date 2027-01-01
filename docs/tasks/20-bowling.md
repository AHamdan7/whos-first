# 20 Bowling

**State:** Done, 1 January 2027 · **Needs:** 19 · **You own:** `app/src/games/bowling/`, `app/src/rules/games/bowling.js` (one line: `export default sport(course)`), `app/src/rules/courses/bowling.js`

## Goal
Ten-pin bowling from behind the ball: a polished lane, a heavy ball, and pins that scatter in a way that looks right.

## How it plays
- **Five frames** (ten as a setting), so 15 people finish together in about three minutes. Two balls a frame. **Real scoring:** a strike adds your next two balls, a spare your next one, and the last frame gives the extra balls. Best with five frames is 150.
- Slide the ball left or right, then **flick** up the lane. Direction and speed come from the flick; a curved flick curls the ball. Gutters are real. A setting puts bumpers up, for children.
- Strike: the camera drops low and slows for half a second. Spare: a smaller moment. The old-style score sheet, five boxes, sits along the top.

## Build
- **The course** (`bowling.js`): `add(list)` does the real scoring from a list of pins. Test it with known games: all strikes, all spares, gutters, a strike in the last frame, strike then spare.
- **Movement:** seen from above in planck, real sizes (lane 1.05 m by 18.3 m, ball 21.6 cm across and about 6.5 kg, pins 12 cm at the widest, 1.5 kg, 30.5 cm apart). The ball slides, then rolls, so curl bites late.
- **Falling pins:** a pin is a circle while it stands. Hit hard enough or pushed more than half its width, it falls: it becomes a long shape pointing the way it was hit, able to knock others. That second part is what makes strikes feel right. Small, seeded differences of a percent or two, so the same throw isn't identical twice.
- **Drawing:** the ball turns as it rolls (a swirl pattern helps). A pin is one picture, shaded once, tipped and turned. The lane shines: a faint upside-down picture of the pins and ball on it.
- After each ball the sweep comes down and the pins are set again.
- Sounds: `roll`, `hit`.

## Done when
- [x] Passes `npm run shots`, and it's fun after 20 games
- [x] A straight, central, firm ball isn't always a strike; a good curl into the pocket often is. Simulate 2,000 throws: beginners average 55 to 80 out of 150, careful players 95 to 120
- [x] All scoring tests pass
- [x] No ball or pin is ever stuck, leaves the lane, or takes more than 6 seconds to settle
- [x] Smooth when slowed 4 times

## What was built
- **Ball and pins** in `src/games/bowling/roll.ts`, worked out with planck seen from above, in real sizes. The ball slides on the oiled part of the lane and grips at the end, so a curl bends late. A pin that's hit hard enough tips over, grows into a long shape, and takes others with it; one that's only touched wobbles and stays. Pins that moved a little are set back where they ended, as on a real lane.
- **One throw is finished in half a second and shown over three**, so a strike is known before it happens: the camera drops and time slows down for it, and lights run up the gutters.
- **The finger**: slide to move the ball, flick to send it. A bent flick curls the ball, and it still arrives about where the flick pointed, so bending is a skill and not a gamble.
- **Made-up people, 120 games each**: beginners 70 of 150, careful players with a straight ball 80, with a curl 104. Strikes: 25%, 32%, 53%. Of 3,300 throws none took longer than 2.7 s to settle, and no pin left the alley.
- The ball counts as heavier than a real one, and the pins livelier. With true weights, careful players got 81 and strikes were rare: right for a real lane, and not much fun in five frames.
- **Settings**: 5 or 10 frames (the time allowed follows), and bumpers for everyone. Anyone can also put up their own bumpers with "Easier aim", which shows the way the ball will go as well.
- **The best ball of the game**: three strikes in a row, or two pins far apart both taken, beat a single strike.
- New sounds: `pins`, and `bounce` and `putt` for the next games.
- A game is about 45 s of rolling and sweeping, and the rest is aiming.

## Notes from earlier tasks
- From 01: the ball and back wall take the person's table colour, the lane their wood (LOOK.md, `bowl`). Each phone shows its own; replays of others' shots use your colours too.
- From 02 (1 January 2027): fill in `src/rules/games/bowling.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 19 (1 January 2027): **Start with `app/src/stage/README.md`**, then copy Archery. Use `Recorder` for the pins (`test/rules/shots.test.mjs` shows ten tumbling pins fit), and give things that don't move too: they cost a few letters, and then the replay knows which pins were standing.
