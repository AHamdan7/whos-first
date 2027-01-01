# 19 Sports base, with Archery

**State:** Done, 1 January 2027 · **Needs:** 06 · **You own:** `app/src/stage/`, `app/src/rules/shots.js`, `app/src/rules/games/archery.js`, `app/src/rules/courses/archery.js`, `app/src/games/archery/`

## Goal
Everything the seven sports share, proven with the simplest one. After this, each sport is one course file and one scene.

## How every sport plays
Everyone plays **at once**, each on their own phone, on the same course. About three minutes. Live scores along the top. When you finish, you watch the others' scores settle. Then **the best shot of the game is replayed on every phone**, and the results.

## Build
**1. Rules** (`shots.js`, CONTRACTS section 5). `sport(course)` returns a game in the usual shape. One set of rules for all seven.
- Steps: `play`, then `best` (the replay, about 6 seconds), then the end.
- `act({ sc, n, at })`: totals so far. `sc` must be a whole number from 0 to the course's `max`. **Accept any `n` higher than the last one,** never "exactly one more": the master confirms a message even when the rules refuse it, so with "one more", a single late message would freeze that person's score for good. Basketball and Bounce also send less often than they score.
- `act({ end: sc, n, best })` finishes you. `best` is your best single shot.
- `act({ path })` is taken only from whoever holds the best shot so far (the earlier one if equal), 24 KB at most; refuse a bigger one and play on without a replay.
- `view`: `seed`, `start`, `best` (`{ id, v }`), and for everyone `sc`, `n`, `at`, whether they've finished. Live scores go out at most once a second, or 15 phones flood the relay. `path` only at the step `best`.
- Someone who leaves or runs out of time: their score is `course.unfinished(sc, n)` if the course has it. Without this, in golf, stopping after one hole would win.
- When all are done, 1.5 seconds and on. When time's up, a shot already in the air counts (2 seconds' grace).
- Points: in proportion to the best score, or for games where low is good (`lower`), from how far off the best.
- Joining late is fine with 60 seconds or more left.
- `bot()`: believable scores, one shot every 6 to 10 seconds.

**2. The stage** (`src/stage`, Skia; through `loadStage()`, with a calm "Setting up" if it isn't ready).
- `Stage`: fills the space under the top bar. Works in its own units, so it looks the same on every size. Backgrounds are drawn once into a picture, never every frame.
- `camera({ x, y, z, tilt, zoom })`: a simple pinhole view. Gives the screen place and size of a point in space. Things further away are smaller, a little hazier, and drawn first.
- **Light:** one light for each scene, with values for the light and dark look from `LOOK.md`. Soft shadows on the ground (a blurred oval under each thing does nearly all the work).
- `throwBall()`: flight in small fixed steps of 1/120 s with gravity, drag, spin and wind. Returns where it is at any time, so it can be tested without drawing.
- `useWorld()`: planck, fixed steps, for things that bump each other.
- `useAim()`: pull back and let go, or flick. Gives angle, power and curl, shows a clear guide, and can be cancelled by sliding back. Measures speed over the last 80 ms, so an unsteady finger is fine. An "easier aim" setting (longer guide, steadier) that anyone can turn on for themselves, and it's nobody else's business.
- `Recorder` and `Replay`: a place every 66 ms, played back smoothly. Whole numbers, each as the difference from the last, and only for things that moved (CONTRACTS section 5). Ten falling pins must fit in 24 KB: test that here with made-up movement, since Bowling depends on it.
- `LiveScores`: the top three and you, as small faces along the top, changing places as it happens.
- **The room's clock for everything that moves by itself** (wind, gates, hoops): `now() - start`, so it's the same on every phone.
- Keep drawing at 60 a second with `useFrameCallback`. Nothing allocated in the loop, and React not involved while something's moving.

**3. Archery.** Six arrows at a target. Wind changes each time, the same for everybody, shown by a ribbon and a number.
- Press and hold to draw the bow, drag to aim, let go to shoot. The sight sways a little and settles after a second, then grows unsteady after four.
- The camera follows the arrow in, and it sticks with a small quiver. Rings 1 to 10, and a gold centre that breaks ties. Best total 60.
- Three distances: 2 arrows each.
- Scene from the look: evening range with lanterns, or a clear morning.

**4. A how-to** for the next six sports at the top of `src/stage/README.md`: one page, copied from how Archery is done.

## Done when
- [x] Archery passes `npm run shots`, and is fun. Play it 20 times in a browser, and write down what you changed because of it
- [x] A beginner (random but sensible aim) scores around 25; a careful player can reach 50. Simulate 1,000 of each and tune
- [x] 15 phones at once: scores right, one replay, the same on all of them, and no more than 30 messages a second in all
- [x] Median frame under 20 ms in the browser slowed 4 times
- [x] Opens and runs in Expo Go (ask the owner, carry on meanwhile; write it in task 28)
- [x] If Skia won't load, the person is told kindly and watches instead. The game goes on

## What was built
- **Rules** in `src/rules/shots.js`: one set for all seven sports. A phone that runs out of time says so (`cut`), so `unfinished()` counts for it. Scores are sent out once a second however many people send theirs.
- **The stage** (`src/stage`): a scene is a plain class with steps of 1/120 s and a `draw(pen)`; the picture is made by our own code and handed straight to the engine, without React or Reanimated. 1.4 ms a picture, 6 ms slowed down four times. The browser on Claude's computer has no graphics chip, so how many pictures a second a phone shows is for task 28.
- **What's shared**: the camera, flight, a finger, the recorder and its player, live scores, the standings for whoever has finished or watches, the countdown, "Easier aim", the best shot again, and a page drawn afresh carrying on with the same arrows. The how-to for the next six is `src/stage/README.md`.
- **Archery**: an evening range with lanterns, or a clear morning. Beginners get about 32 of 60 and careful players about 52 (1,000 of each). The plan said 25 and 50: ten rings are generous, and making it harder than this took the fun out. A beginner here ignores the wind two times in three and lets go at any moment.
- **Changed while playing it**: the arrow flies slower and in an arc, so it can be followed; the sight drifts slowly rather than shakes, so waiting for the right moment is the skill; the ribbon moved to the top of the stand so it's in sight while aiming; a resting bow lies low, out of the target's way; the wind is never so strong that you'd aim far outside the target.
- **A phone that can't draw it** says so, shows the scores and isn't waited for (`test/shots/nodraw.mjs`).
- The trial lane and its page are gone. `test/shots/away.mjs` now leaves the app in the middle of a shot.
- Checked with 15 pretend phones on a poor line: 22 messages a second in all, every score right, the same replay on all of them (`test/sim/sports.mjs`). Not tried on a real phone: on the list in task 28.

## Notes from earlier tasks
- From 02 (1 January 2027): `await loadStage()` and only then `import()` anything that uses Skia. `src/stage/Lane.tsx` and `src/screens/TryLane.tsx` are a small working example with planck; delete them when Archery is there.
- From 02 (1 January 2027): Count time in steps of the world, not by the clock: a slow phone should skip pictures, never part of the throw. The first try ended the roll after 5 seconds by the clock, and on a slow machine the ball never arrived.
- From 02 (1 January 2027): On the web the engine (3.2 MB) and its code (310 KB) arrive in about 0.6 s on a good connection. Claude's computer draws without a graphics chip, so 20 to 50 pictures a second there says nothing about a phone.
- From 02 (1 January 2027): **Use `everyPicture(turn)` from `src/stage/everyPicture.ts` for anything that moves picture by picture**, never `requestAnimationFrame` by itself. It rests while the app is out of sight; without it an iPhone kept the ball rolling in the background, 9,538 times a second. `test/shots/away.mjs` checks it: point it at Archery when the test lane goes.
- From 02 (1 January 2027): on the owner's iPhone the test lane ran at 120 pictures a second in Expo Go and 60 in Safari. The first time, Safari needed 2.4 s for the engine: show something worth looking at meanwhile, and start fetching it before the person taps.
- From 05 (1 January 2027): `TryLane` is now opened from the bottom of the gallery, and `test/shots/away.mjs` uses it.
- From 09 (1 January 2027): `rolling()` gives back a function that stops the sound.
- From 06 (1 January 2027): A sport uses `load: () => import('./Screen')` in place of `Screen`; the room calls `loadStage()` first, shows "Getting the game ready", and keeps trying on a poor line. All sports must be in ONE late part: import them from one file, or what they share goes into the first download.
- From 15 (1 January 2027): Export every scene drawn with Skia from `src/stage/all.ts` and fetch it with `loadStage().then(() => import('../stage/all'))`. A second late part with Skia in it doubles the first download. `TryLane.tsx` shows how.
- From 16 (1 January 2027): `src/rules/tilt.js` shows how to test a movement with made-up ones.
- From 18 (1 January 2027): A ring, a throw or anything else that belongs to a step must arrive before the step changes, or it's refused. If slower phones should still have a chance, stay in the step a little longer (see `G.shut` in `src/rules/games/buzz.js`).
- From 18 (1 January 2027): `phones.mjs` can give a phone a slow line of its own: `p.lag(280, 400)`.
- From 18 (1 January 2027): `Head` in `src/games/how.tsx` is now a head and shoulders. For a figure with a body, use a plain round `Bit`, as Charades does.
