# 27 Full check

**State:** Done, 1 January 2027 · **Needs:** 07, 08, 09, 26, and every game · **You own:** fixes anywhere

## Goal
Find what's wrong before the family does. By people, or reviewers, who didn't build it.

## Do
1. **Fresh eyes.** Three separate reviewers who get only the pictures from `npm run shots` and a running copy, not the code: one as a 70-year-old with a small phone and glasses, one as a 10-year-old, one as a designer who has to say what still looks cheap or doesn't match. Rank what they find.
2. **A whole night, simulated:** 15 phones, mixed app-size and small screens, half in Arabic, three hours squeezed into minutes: every game once, people dropping out, joining late, watching, changing language half way, the master lost twice. Scores must add up at the end.
3. **Bad conditions:** 20% of messages lost; 400 ms delays; one relay down; two relays down; no signal for 30 seconds in each game.
4. **Old phones:** the browser slowed 4 and 6 times, 320 by 568. First screen under 2 seconds, and every game playable.
5. **Private things:** record everything sent in one game of each kind. No answer, hand, word or photo goes where it shouldn't. Nothing readable on the relay. Nothing private in the repository or the built website.
6. **Access:** contrast, screen reader on the main path, largest text, Reduce Motion, colours turned grey.
7. **Arabic:** every screen; hunt for left-over English, wrong direction, cut letters, numbers and punctuation in the wrong place. Collect the 30 phrases most worth a native reader's minute for the owner.
8. **Words:** is anything on any screen something a tired relative wouldn't understand? Is there one clear thing to do on each?
9. **Everything against `LOOK.md`.** Put all games side by side in one sheet: do they look like one app?
10. Run a code review of the whole of `app/`, at high effort.

Fix everything serious, then repeat the part that found it. List what's left, honestly, in order of how much it matters.

## Done when
- [x] No known problem that could stop a game, lose a score or show a secret
- [x] The sheet of all games looks like one family
- [x] `docs/CHECK.md` says what was checked, with numbers, and what couldn't be (real phones, sound, tipping)

## What was built
- **The report is [CHECK.md](../CHECK.md):** what was checked, with numbers, what couldn't be, and what's left.
- **Three fresh pairs of eyes** (designer, grandparent, ten-year-old), then three code reviews. What they found and what changed is in the three commits that start with "27:" and "Task 27".
- **New checks:** `npm run sim -- night` (a whole evening, 15 phones, about 75 minutes: it needs the computer to itself), `npm run sim -- tour-web` (every game in one sitting on four real pages, every step looked at), a finger on the very edge of the screen in every sport, and old phones.
- **Changed for everybody:** the line that says what to do (bold beside a brass bar, never a button), one clock at a time, quiz pages that set themselves tighter until they fit, short names, results that stay on "This game", "Play again", your own team first, "Good: 3" instead of "Par 3".
- **New in the menu:** how good this phone's connection is, and how many relays it reaches. Ask for it first when something is slow.
- **Ready for what comes next:** [REHEARSAL.md](../REHEARSAL.md) and [NIGHT.md](../NIGHT.md) are written: messages, plan, questions, running orders, the host's card. **The switch to version 2 is still off.**
- Not done: a real phone, the real relays, sounds by ear. See CHECK.md.

## Notes from earlier tasks
*None yet.*
- From 08 (1 January 2027): If the owner wants a portrait changed: edit it in `tools/portraits/`, then `node tools/portraits/make.mjs`.
- From 10 (1 January 2027): Cards: play one whole game by hand on two real phones, one of them watching. Check the sounds together with the cards landing.
- From 11 (1 January 2027): `npm run sim -- tables` takes about 50 seconds: a whole tournament on 15 phones. `gone` and `lose` measure time, so run them on their own.
- From 12 (1 January 2027): Ask the owner to have the sayings read by someone older who grew up in Lebanon.
- From 15 (1 January 2027): Run `npm run sim -- pen` by itself: it measures time. `baby-web` proves the photos are gone from every phone.
- From 15 (1 January 2027): Arabic to read over: `src/games/{sketch,draw,baby}/words.ts` and the prompts in `src/rules/content/draw.js`.
- From 17 (1 January 2027): `npm run sim -- acting` and `npm run shots -- huge` are part of the full check.
- From 18 (1 January 2027): To film the small moving pictures of a game without words, and show them to someone fresh: see what `18` did. Worth doing for every game, as four were found that could be clearer.
- From 19 (1 January 2027): Look at all seven sports side by side: same size of words, same light. `test/shots/<sport>.mjs` also runs the largest text by itself.
- From 21 (1 January 2027): After changing any hole of Mini Golf: `node tools/golf/check.mjs`, then `--ways`.
- From 22 (1 January 2027): Basketball has only been played by made-up people and a mouse. Try the flick on a real phone: `FLICK` and `help` in `src/games/hoops/World.ts`.
- From 23 (1 January 2027): Ramp Roll on a real phone: is a flick for the fifty easy to repeat? `FLICK` and `FURTHER` in `src/games/ramp/World.ts`.
- From 24 (1 January 2027): Cup Toss on a real phone: is a soft flick for the bounce easy to find? `FURTHER` and `SPLIT` in `src/games/cups/World.ts`.
- From 25 (1 January 2027): `pen.still` was fixed in task 25, which touches every sport: look at all seven again, and at things near the right and bottom edges.
- From 25 (1 January 2027): Run `ALL=1 node --test test/rules/bounce.test.mjs` once: all 500 courses.
- From 26 (1 January 2027): `npm run sim -- moving` checks the whole change-over. Run it after any change to `useScreen.tsx`, `invite.ts`, `store.web.ts`, the writer's saved shape or `public/sw.js`.
