# 18 Quick mini games

**State:** Done, 1 January 2027 · **Needs:** 06 · **You own:** `{blink,odd,count,buzz}` in `app/src/games/` and `app/src/rules/games/`; `app/src/rules/content/count.js`

## Goal
Four games of one to three minutes, for warming up and filling gaps: Blink, Odd One Out, Count Us In, Who's First?

## What's there
Rules, finished and tested, in `src/rules/games/`: `blink`, `odd`, `count`, `buzz`. Version 1's screens in `lamma/js/play.js`: `Blink` and `Scene`, `Odd`, `CountUs`, `Buzz`. Count Us In was brought over in task 06 as the example; finish it here.

## Build
- **Blink** (remember what you saw): replace the cartoon fruit with a beautiful still scene that fits the look: a shelf, a table laid for dinner, a market stall. Objects drawn once, arranged by the seed. The question comes after it has gone dark.
- **Odd One Out** (find the different one, fast): replace the orange faces with patterns from the look: tiles, glasses, leaves, lanterns. The difference is small but fair, and grows smaller each round. Shape or direction, never only colour. `oddGrid(seed, i)` decides where it is; every phone works out the same.
- **Count Us In** (guess the family's total): everyone gives their own number in private, then guesses the total. The total climbs, and the closest guess lights up.
- **Who's First?** is a buzzer. **The master asks a question out loud on the call;** the first to tap answers out loud, and the master marks it right or wrong. Wrong: the next fastest answers, or it opens again for the rest. One large button with real weight, and for the master Right, Wrong, Nobody. Fairness is the point: it uses the shared clock, not who has the better signal. Show the gaps in hundredths of a second, and a tie as a tie (the rules call it `tied`; the master can run it again).
- More to ask in Count Us In: 10 now (`content/count.js`), make it 50 (friendly, nothing about age, weight or money).

## Done when
- [x] All four pass `npm run shots`
- [x] Who's First? is fair: simulated phones with 30 to 400 ms of delay, same real tap time, each wins about equally over 200 rounds
- [x] Each can be learned from its moving pictures alone. Ask a fresh reviewer who hasn't seen the rules to say how it's played, from the `shots` only

## What was built
All four games, in both languages, light and dark, with a small phone and the largest text. Checked on simulated phones only, never on a real one.

- **Blink** (`src/games/blink`): 18 things drawn once (`things.tsx`), standing on a shelf, a table by a window or a market stall (`Place.tsx`). The light goes out, and then one of three questions comes: how many of something, which one wasn't there, or what stood to the right of something. An answer can be changed until the time is up. The scene goes back up afterwards with the answer ringed.
- **Odd One Out** (`src/games/odd`): six patterns (`patterns.tsx`): tile, glass, leaf, lantern, moon, clock. Only direction or fullness changes, never colour alone. `oddGrid(seed, i)` gives how far each is turned or how full it is. All six come round before any repeats. One to three races of 25 seconds. A phone that comes back carries on from its count.
- **Count Us In**: 50 questions. The ones about things in a home say "one of you counts", so nobody counts the same pillows twice.
- **Who's First?** (`src/games/buzz`): a brass bell with its own sound. The host asks, or everyone in turn (an option). Whoever asks has a card with a question and its answer (`content/aloud.js`, 120 of them), or asks their own. Gaps are shown in hundredths of a second, and a tie can be run again between the tied. If the phone of whoever asks goes away, the host takes over.

**A fault found and fixed:** after the first ring, the room moved on a step, so a ring that was earlier but slower to arrive was refused. Phones on a fast line won nearly every time. Now the step stays the same for 0.7 seconds after the first ring. Over 200 close races with five phones, 30 to 400 ms away, everyone won between 33 and 48 times and nobody was called first wrongly (`test/sim/bell.mjs`, and the plain rules in `test/rules/quick.test.mjs`).

**Learned from the pictures alone:** a reviewer who saw only the small moving pictures understood all four, 65 to 90% sure. What confused them was put right afterwards: people are now drawn as head and shoulders in every game's pictures, and Count Us In shows its sum. They haven't been asked again.

A second reader checked all 170 questions; 31 were reworded.

## Notes from earlier tasks
*None yet.*
- From 06 (1 January 2027): Copy `src/games/count`. Its words, picture, small moving pictures, screen and test are about 120 lines in all.
- From 14 (1 January 2027): `onTile` and `onWord` in `src/ui/theme/fonts.ts` size a letter on a tile and a word on a card. `LetterTile` is in `src/games/letters/Tiles.tsx`.
- From 16 (1 January 2027): `Huge` and `Big` in `src/ui/Huge.tsx` for words and numbers that fill a space; `Halves` in `src/games/acting.tsx` for two large buttons; `Middle` in `src/ui/Middle.tsx` for the middle of a page.
