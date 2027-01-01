# 18 Quick mini games

**State:** To do · **Needs:** 06 · **You own:** `{blink,odd,count,buzz}` in `app/src/games/` and `app/src/rules/games/`; `app/src/rules/content/count.js`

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
- [ ] All four pass `npm run shots`
- [ ] Who's First? is fair: simulated phones with 30 to 400 ms of delay, same real tap time, each wins about equally over 200 rounds
- [ ] Each can be learned from its moving pictures alone. Ask a fresh reviewer who hasn't seen the rules to say how it's played, from the `shots` only

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
*None yet.*
- From 06 (1 January 2027): Copy `src/games/count`. Its words, picture, small moving pictures, screen and test are about 120 lines in all.
- From 14 (1 January 2027): `onTile` and `onWord` in `src/ui/theme/fonts.ts` size a letter on a tile and a word on a card. `LetterTile` is in `src/games/letters/Tiles.tsx`.
- From 16 (1 January 2027): `Huge` and `Big` in `src/ui/Huge.tsx` for words and numbers that fill a space; `Halves` in `src/games/acting.tsx` for two large buttons; `Middle` in `src/ui/Middle.tsx` for the middle of a page.
