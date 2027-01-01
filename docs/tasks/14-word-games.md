# 14 Word games

**State:** Done, 1 January 2027 · **Needs:** 06 · **You own:** `{letters,words}` in `app/src/games/`, `app/src/rules/games/` and `app/src/rules/content/`

## Goal
Letter Rush (name, food, country, city… against the clock) and Secret Words (one clue, many words), in the new look.

## What's there
Rules, finished and tested: `letters` and `words` in `src/rules/games/`. Version 1's screens: `Letter`, `Letters`, `LetterForm` in `lamma/js/play.js`; `Words`, `ClueForm`, `Seats` in `play2.js`.

## Letter Rush
- The letter arrives with a moment of suspense: a tile turning over, one for English and one for Arabic if both are played. Each person writes in either.
- **One box at a time, big,** with the categories along the top as chips that fill in, and Next on the keyboard. Version 1 showed seven small boxes under the keyboard, which was hard on small phones. Show how many are left and keep the time in view above the keyboard.
- "Done!" by the first person gives everyone else a last 10 seconds, as now.
- **Checking answers together** is the fun part: one category at a time, everyone's answers as cards, same answers stacked together (fewer points), as the rules do now: anyone can tap "Not sure?" on someone's answer, and it stops counting once a third of the players have (at least two). The master can settle it either way. Say what it takes on the card: "1 more to rule it out". No rule change needed.

## Secret Words
- Two to four teams. The grid of words is the whole screen (20 for two teams, 24 for three, 28 for four; 16 when everyone's on one side): tiles like good paper cards, turning over to show whose they were.
- The clue-giver's phone shows the secret colours, each with a **sign** as well. Everyone else sees plain tiles. Warn the clue-giver once: "Don't let your team see your screen."
- The clue sits large at the top with how many guesses are left. Teammates' suggestions show as small faces on the tile. The captain, or anyone if that's the setting, taps to choose and taps again to confirm.
- The one to avoid needs no skull: a dark tile.
- Needs at least 4 people: say so on the shelf.
- **More words:** 130 now, in `content/words.js`, which the drawing game also reads. Each entry is its accepted answers, English first, so add nothing else to it. Add to reach at least 300, each in English and Arabic, all things with a picture in the mind and more than one meaning or connection.

## Done when
- [x] Both pass `npm run shots`
- [x] Letter Rush: everything needed is visible with the keyboard open at 320 by 568, in both languages
- [x] Only clue-givers' phones ever receive the secret colours
- [x] A clue-giver's phone drops out: a teammate can take over
- [x] 15 phones play each game to the end

## What was built
**Letter Rush** (`src/games/letters/`): `Tiles` (a letter on a tile), `Write` (one large box, Next on the keyboard, the rest as a sheet of small boxes, or as a row of chips while the keyboard is up), `Check` (one box at a time, the same word on one card), and turning over, looking on and points in `Screen`. What someone has written stays on their phone as well (`letters` in the store), so opening the page again loses nothing.
- Three more boxes to choose from: Job, Famous person, Sport or game. Name comes first, as on paper. Checking starts at the first box anyone wrote in.
- Doubting is now about the word, so it counts once for everyone who wrote it, and nobody can doubt their own. `{doubt, on: 1|0}` says it outright instead of turning it over. The host can settle a word, or hand it back to everyone (`{fix, p: null}`).
- Alone, the letters are ones the pretend players know words for (`env.easy`).

**Secret Words** (`src/games/words/`): `Table` (the cards, as large as the room allows, never scrolling), `Screen` (sides, clue, clue-giver), `look.ts`. The clue-giver taps the words they mean and the clue goes with that number, so the two always agree; the marks stay on their own phone while the side guesses. Tapping the clue opens who's on each side and every clue so far. One setting for how many sides, one for who turns cards over.
- 350 words, each fitting a small card: no part over 9 letters in either language. A test keeps it so.
- Sides called Red, Blue, Green and Yellow get the heart, square, triangle and circle, in that order (`signOf`).

**For every game:** `useKeyboard()` (`src/ui/keyboard.ts`): in a phone's browser the page is now made as tall as what's left above the keyboard, instead of sliding out of view. `onTile` and `onWord` in `theme/fonts.ts` size letters on tiles and cards. `Icon` and `Sign` take a `color` when they lie on something with its own. `test/help/keyboard.mjs` pretends a keyboard is open.

**Checked:** both games' pictures (222 and 332 checks), largest text, and `npm run sim -- wordgames`: 15 simulated phones play both to the end, with lost connections and a clue-giver gone.

**Not checked:** a real keyboard on a real phone. At 320 by 568 with four sides the cards are 37 high, a little under the usual 44.

## Notes from earlier tasks
*None yet.*
- From 06 (1 January 2027): The sides, and who gives the clues (`role: 'giver'`), are chosen in `src/screens/Sides.tsx`: only the phrases `role` and `role.is` are yours.
- From 10 (1 January 2027): `Glide` in `src/ui/moves` is the easiest way to move something: give it a new `to`.
- From 12 (1 January 2027): `src/ui/quiz` has `Page`, `Answered`, `Won` and `Leaders`, which suit any game where everyone answers at once. `useLow()` says when the screen is short.
- From 12 (1 January 2027): The picture tests now show the watcher at 390 by 664, which is how tall a page is in a phone’s browser with its bars showing.
- From 13 (1 January 2027): `S.quiz` and `S.votes` may now have `done`. Alone, a room gets five sample questions and the ready-made votes, so every quiz game can be tried. `Game.Extra` puts more on a game’s page for the host, as Family Quiz does.
