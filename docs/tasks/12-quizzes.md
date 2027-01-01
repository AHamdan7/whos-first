# 12 Quizzes and votes

**State:** Done, 1 January 2027 · **Needs:** 06 · **You own:** `{family,quiz,proverb,forecast}` in `app/src/rules/games/`, and with `votes` in `app/src/games/`; `app/src/ui/quiz/`; `quiz.js`, `proverbs.js`, `forecast.js` in `app/src/rules/content/`

## Goal
Five games that share one good question screen: Family Quiz (written by a relative), Family Votes (no points), Big Quiz, Finish the Proverb, Family Forecast (guess what most people will say).

## What's there
Rules, finished and tested: `family`, `quiz`, `forecast`, `proverb` in `src/rules/games/`; questions in `src/rules/content/`; `quizfile.js`. Votes run as `family` with `G.fun = 1`. Version 1's screens: `Quiz`, `FamilyQuiz`, `Picture`, `Forecast` in `lamma/js/play.js`.
Family Quiz has pick-one, true or false, closest number, votes, pictures (blurry at first if wanted), double points and a story afterwards. Times the master sets: reading 0 to 60 s (usually 12), answering 5 to 120 (usually 30), and the gap after each answer, 0 to 60 or "until I tap" (the usual). An answer can be changed until time's up. The round ends about 2.5 seconds after the last answer. **The owner loved that; keep it.**

The other three work differently today:
- **Big Quiz** and **Proverb** refuse a second answer and end 0.8 seconds after the last one. Each person has one **Double** a game (`x2`), worth 20 instead of 10, chosen with an answer.
- **Forecast** asks for two picks at once: my answer (`me`), and what most people will say (`them`). Only the second scores.

**Rule changes to make, with tests:** in Big Quiz, Proverb and Forecast, let an answer be changed until time's up, with `grace: 2500`, as Family Quiz does (`was` and `at` in its `act`). Nothing else.

## Build
1. **One question screen** (`src/ui/quiz/`): the question large at the top, picture under it, answers as calm full-width choices with a letter and a sign, never four loud blocks. Picking one: it fills, the others step back, and "You can change it" shows small. Faces of those who've answered gather at the bottom, without saying what they chose.
2. **The answer:** wrong ones fade, the right one stays and lights, the faces of those who got it right gather on it (`right`), and your points count up. The others show only how many chose them (`n`), never who.
   - **Votes:** bars grow to their lengths, with a number. **Never who voted for what:** version 1 promises that on its how-to-play screen (D16). The rules don't send it, so don't add it.
   - **Closest number:** a line with the three nearest guesses (`near`) and your own.
   - **Forecast:** bars for what people said, and the faces of those who read the family right.
3. **Reading time:** the question is alone on the screen, then the answers arrive.
4. **The writer** of the Family Quiz sits out on their own; they see the answers and how many have answered, and can't be shown anything the others shouldn't see over their shoulder.
5. **One language per phone:** questions carry both where we wrote them. A family member's quiz has the one they wrote in. `Peek` shows the other where there is one.
6. **More questions.** The store is thin: 40 quiz, 16 proverbs, 14 forecasts. Write up to at least **160 quiz** (even across the packs, with a good share on Lebanon, the Gulf, the UK, food and football), **40 proverbs** (well-known Lebanese and Arabic ones, each with its plain English meaning), and **50 forecasts**. Check every fact twice, avoid facts that change (records, populations, office holders), and mark any you weren't sure of for the owner. Wrong answers must be believable and clearly wrong.
7. "No repeats" works across nights: `used` is kept on the master's phone.

## Done when
- [x] All five pass `npm run shots`, with the longest question and answers in both languages at 320 and the largest text
- [x] Right answers are never sent before the reveal. Checked by recording what each phone gets
- [x] Changing an answer, answering at the last moment, and losing signal while answering all count correctly
- [x] 15 phones, whole quiz, no mistakes
- [x] The new questions have been read through once more by a fresh reviewer, for facts and for Arabic

## What was built
- **Rules.** In the big quiz, the sayings and the forecast an answer can now change until time's up (the last tap counts, even if messages arrive out of order), and the round ends 2.5 seconds after the last answer. The double can be taken back with the answer. A phone that was closed gets its own answer back (`secret`), except for votes: nobody's vote is ever sent anywhere. The master can move on from an answer, or cut the reading time short (`next`, see CONTRACTS).
- **One question screen**, `src/games/quiz/Screen.tsx`, made of `src/ui/quiz`. It serves the family quiz, the votes, the big quiz and the sayings. The forecast has its own screen from the same pieces. On a short screen everything is a little smaller so all four answers fit, and at the end the page slides until the right one shows.
- **The questions:** 160 for the quiz in 7 packs (Lebanon and the Gulf 30, Britain 20, the world 20, nature 22, food 22, football and sport 24, curious things 22), 40 sayings, 50 forecasts. Two were added as packs of their own: Britain, and football and sport. New ones go at the **end** of the lists: the master's phone remembers the used ones by their place.
- **Read once more by a fresh reviewer.** No wrong answer was found. About 60 wordings were improved, and three jokes that could sting were replaced. **For the owner to ask a grandparent:** the exact Lebanese wording of the sayings, above all "ما تقول فول…". Most facts were checked from general knowledge, twice, by two readers; only the doubtful ones were looked up. None depends on a record, a population or who holds an office.
- **Checked:** `node test/sim/quizzes.mjs`: 15 pretend phones play ten questions with every answer and point right; then a family quiz with its writer sitting out, an answer in the last moment, a change in the last moment, and an answer made with no signal that still counts. Every message a phone was sent is read: none gives an answer away early. Pictures of each kind of question in both languages, on two sizes, light and dark, and with the largest text. Not tried on real phones.
- **There's no way to write a quiz in the app yet:** that's task 13. Until then Family Quiz and Family Votes say that nobody has written one.

## Notes from earlier tasks
*None yet.*
- From 03 (1 January 2027): questions use `<Peek kind="ask" {...both('q')} />` or `{ en, ar }` from the question itself. Answer tiles use `<Sign n tile />`.
- From 04 (1 January 2027): `giveQuiz(quiz, fun)` and `pics.show(q.p, q.pk)` work as in version 1, without a browser's own lock.
- From 06 (1 January 2027): A game that can't start yet (no quiz, too few photos) gives a reason with `not(S)`. `votes` is its own line on the shelf and runs on the rules of `family`: `nameOf(S)` in `src/games` tells them apart.
- From 06 (1 January 2027): `both()` and `one()` in `src/games/say.ts` turn `[English, Arabic]` into what `Peek` wants. Judging by a master who only watches: `master(G, a)` in the rules.
- From 10 (1 January 2027): A layer over other things needs `through` (from `src/ui`) in its `style`, or it swallows taps in a browser.
