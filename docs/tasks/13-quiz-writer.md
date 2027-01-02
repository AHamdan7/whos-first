# 13 Quiz writer

**State:** Done, 1 January 2027 · **Needs:** 12 · **You own:** `app/src/screens/Writer*`, `app/src/rules/quizfile.js`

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
- [x] A quiz with 15 questions and 6 pictures, written, sent both ways, and played by 6 phones
- [x] A version 1 file opens with nothing lost
- [x] The master sees the number of questions and who wrote it, never the contents
- [x] Losing signal or closing the page half way loses nothing

## What was built
- **The writer** (`Writer`, `WriterCard`, `WriterList`, `WriterSee`, `WriterSend`, `WriterDraft`, `WriterIdeas`): one question at a time, numbers along the top with a mark for finished or not, a list to move and delete with undo, and the question as it will look in the game, before and after. At a desk all three sit side by side.
- **Saved with every letter,** and it says so, or warns if this browser won't keep it. Closing it half way loses nothing.
- **Three ways to the host:** by itself when the writer joins the room; a WhatsApp link; a file when there are pictures or it's long. The page says which, in one line.
- **For the host,** on the game's page: whose it is, how many and how many pictures have come, and never what's in it. Ask someone to write one, write one, open a file, paste a link.
- **Extra:** ideas to start from, twelve ready-made votes, a question may be in both languages, the last quiz can be brought back, and a played one doesn't come along to the next evening.
- **Tested** on simulated phones: `test/rules/writer.test.mjs`, `test/ui/back.test.mjs`, `npm run sim -- writer-web` (15 questions and 6 pictures, closed half way, played by 6), `npm run shots -- writer` and `bring`. Not on a real phone: the photo picker, WhatsApp and the share sheet.
- **Different from the plan:** the extras are four small buttons under the answers, not hidden under "More".

**In both languages (2 January 2027).** A switch under the question. Each text can be written in the other language by hand, or all of it at once: copy the numbered lines, have them translated, paste what comes back. Each line finds its place by its number, in any order, with Arabic numerals too. The app sends nothing anywhere. Whatever isn't translated shows as it was written.
- In the draft: `two`, `tr` (each text and its other language), `out` (every line that was ever copied: its place there is its number for good, so an answer to an older copy still fits) and `gave` (the last ones copied). `tr` goes by the text itself, so a changed answer lets go of its old translation. To be played they become one text, "English · عربي", as before: the file, the link and the screens didn't change. Which half is which goes by how much of it is Arabic (`apart` and `halves` in `util.js`), so an English question may have an Arabic word in it.

## Notes from earlier tasks
- From 02 (1 January 2027): `pack`, `unpack` and `picIds` are in `src/rules/quizfile.js`, squeezed by fflate. Tested: links open both ways between version 1 and 2. `toFile` and `fromFile` were not brought.
- From 07 (1 January 2027): Quiz pictures: `pickPhoto('photos')`, then shrink. Don't import `expo-image-picker` anywhere but `src/net/photo.ts`; the website doesn't need it.
- From 12 (1 January 2027): A quiz is given with `session.giveQuiz(quiz, fun)` and then Family Quiz and Family Votes can be started. `test/help/quizzes.mjs` has one question of each kind, and `give(list, by, fun)` puts them in a room for a test.
- From 12 (1 January 2027): To show a question while it is being written, use the pieces in `src/ui/quiz` (`Question`, `Picture`, `Answers`, `Tile`), so it looks as it will in the game. They are not in `ui/index`, and must not be.
