# 13 Quiz writer

**State:** To do · **Needs:** 12 · **You own:** `app/src/screens/Writer*`, `app/src/rules/quizfile.js`

## Goal
A relative opens a link, writes a quiz or a set of votes on their phone or computer, and sends it back without anyone else seeing the answers. They managed it in version 1; make it a pleasure.

## What's there
`Writer` and `myQuiz` in `lamma/js/pages.js`; `quizfile.js`; `pics.js` for pictures (about 60 KB each, scrambled, sent phone to phone). Links: `#write`, `#votes`, and `#quiz-…` and `#votes-…`, which carry a whole quiz or set of votes (`pack` and `unpack`, already brought over in task 02; `toFile` and `fromFile` are yours to bring). Saved on the writer's phone as `myquiz` and `myvotes`.

## Build
1. **One question at a time,** with the list along the top to jump, reorder and delete (with undo). Big preview of how it'll look in the game.
2. Kinds as now: pick one (2 to 4 answers), true or false, closest number, vote. Options as now: picture, blurry start, double points, a story afterwards. Hidden under "More" until wanted.
3. **Saved as they type,** and it says so. Coming back later carries on.
4. **Try it:** plays the quiz with pretend players, as the family will see it.
5. **Send it:** one button. On the night the writer just joins the room and it arrives by itself. Otherwise by WhatsApp, as a file (with pictures) or a link (without). Say which to use, in one line.
6. It says "**12 questions ready**" or what's missing: "Question 4 needs a right answer".
7. Version 1's quizzes and files open in version 2. Old links carry on working through task 26.
8. Works well on a computer too: this is the one screen people use at a desk.

## Done when
- [ ] A quiz with 15 questions and 6 pictures, written, sent both ways, and played by 6 phones
- [ ] A version 1 file opens with nothing lost
- [ ] The master sees the number of questions and who wrote it, never the contents
- [ ] Losing signal or closing the page half way loses nothing

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
- From 02 (1 January 2027): `pack`, `unpack` and `picIds` are in `src/rules/quizfile.js`, squeezed by fflate. Tested: links open both ways between version 1 and 2. `toFile` and `fromFile` were not brought.
- From 07 (1 January 2027): Quiz pictures: `pickPhoto('photos')`, then shrink. Don't import `expo-image-picker` anywhere but `src/net/photo.ts`; the website doesn't need it.
- From 12 (1 January 2027): A quiz is given with `session.giveQuiz(quiz, fun)` and then Family Quiz and Family Votes can be started. `test/help/quizzes.mjs` has one question of each kind, and `give(list, by, fun)` puts them in a room for a test.
- From 12 (1 January 2027): To show a question while it is being written, use the pieces in `src/ui/quiz` (`Question`, `Picture`, `Answers`, `Tile`), so it looks as it will in the game. They are not in `ui/index`, and must not be.
