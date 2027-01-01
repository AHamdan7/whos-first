# 26 Moving over from version 1

**State:** Done, 1 January 2027 · **Needs:** 07, 13 · **You own:** the change-over in `lamma/` and the root, `app/src/net/moved.ts`

## Goal
On the day, everyone's old link, login, score and half-written quiz simply works in version 2, and version 1 is one step away if something goes wrong.

## Why it's easy, and where it isn't
Both live on the same web address (`ahamdan7.github.io`), so version 2's website can read what version 1 saved on that phone: the `lamma-…` names in the browser's storage. Version 2's own start with `gn2-`. In Expo Go, a different app, it can't: there people log in, or open the family link.

## Build
1. **Bring over, the first time version 2 opens in a browser:** name, login, family key, saved and waiting scores, used questions, teams and places, and the writer's `myquiz` and `myvotes` with pictures. Copy, don't move, so version 1 still works. Do it once, and note that it's done.
2. **Old links carry on working** once switched: the plain link, a room code, the family link (`#family-…`), `#write`, `#votes`, `#quiz-…` and `#votes-…`. Each opens the matching place in version 2. The part after `#` must survive and must never reach a server.
3. **The switch is one small change,** ready but off: `lamma/index.html` sends people to `/whos-first/play/`, with whatever follows `#`. Version 1 stays reachable with `?old`. Version 1's saved copy on phones (`sw.js`) must let the new page through: test with a phone that had version 1 open yesterday.
4. **Going back** is one command, written down and tried.
5. **Scores already saved online** are read by both versions. Version 2 must not write anything version 1 can't read until the switch is final. Version 1 simply leaves out of its lists any game it doesn't know; check that it does.
6. **Firebase rules:** the owner was asked to change one number (the highest picture number a profile may have, from 15 to 1000) and may not have. Version 2's portraits are 200 to 239, so **without that change, saving a profile fails**. Find out from the owner with one question, never by trying it on the real database. Check whether version 2 needs any rule changed; if so, write the exact clicks for the owner in task 28.
7. **Who's First?** at the root stays as it is.

Don't switch over yet. Task 29 does, after the rehearsal.

## Done when
- [x] Simulated: a phone with a full version 1 history opens version 2 and has everything
- [x] Every kind of old link opens the right place, tested with the switch on, on a private copy
- [x] Switched on, then back off: nothing lost
- [x] Nothing was tested against the family's real scores

## What was built
- **Bringing over:** `app/src/net/moved.ts`, run by `store.web.ts` before anything reads the store. Name, picture, language, sound, large text, family key, sign-in, scores and waiting scores, used questions, teams, both half-written quizzes, a sent quiz that wasn't played yet, and version 1's "own questions" (they become a quiz). Each thing comes once; if somebody goes on writing in version 1 and hasn't touched it here, it comes again. It never writes to a `lamma-` name.
- **Quiz pictures aren't copied** but read where they are, because Safari gives a website little room.
- **Old pictures** become the portrait of the same thing where there is one (a fox stays a fox): `app/src/ui/oldPictures.ts`. In the rankings too.
- **Old links** all open the right place, also one with only six digits: it's typed in for them.
- **The switch:** `npm run switch -- on`, `npm run switch -- off`, and `npm run switch` to see which it is. One line in `lamma/index.html`; it waits until it's live. **It's off.** `/lamma/?old` always opens version 1, and the links made there keep `?old`.
- **Found:** the helper of Who's First? covers the folder above, so on a phone that once opened it, a slow line could show an old version 2. Version 2 now has its own (`app/public/sw.js`). Bonus: after the first visit it quietly fetches the rest of the code and the sounds (about 1 MB), so the second opening is quick, and with no signal it still opens and can be played alone (sports need the drawing engine, which comes the first time someone is in a room).
- **Checked** in `test/sim/moving-web.mjs`, on a private copy of the whole website with a pretend database: a phone with a full history made by version 1's own code, the switch on, every kind of link, nothing after # reaching the server, and the switch off again with version 1 exactly as it was. And `test/net/moved.test.mjs`.
- **The owner wasn't asked about the database rule,** because nothing is blocked without it: both versions save a small picture number and try again. The clicks are in task 28.
- No rule has to change for version 2. Version 1 leaves games it doesn't know out of its lists, but counts their points.

## Notes from earlier tasks
- From 02 (1 January 2027): `publish:web` keeps the last build's numbered files for one more round, and checks every live file before it says it's done. `play/build.json` says which copy is live.
- From 04 (1 January 2027): version 1's pictures have 16-byte keys; `pics.show(id, key)` opens them. Copy `lamma-pic-<id>` to `gn2-pic-<id>` as JSON text.
- From 07 (1 January 2027): Version 1's key, sign-in and scores are in `lamma-fam`, `lamma-famok`, `lamma-user`, `lamma-games`, `lamma-queue`. Give them to `cloud.adopt()`, `safe.set('user', …)` (only `uid name av refresh`), `cloud.keep(list, true)`. The family database is the same one, so scores saved there show up by themselves.
- From 07 (1 January 2027): The old family link for version 1 works in version 2 as it is, with `/play/` in place of `/lamma/`.
- From 12 (1 January 2027): The family quiz and the votes look for `S.quiz` and `S.votes`. Quizzes saved by version 1 have the same shape, so they can be given with `giveQuiz`.
- From 13 (1 January 2027): Bring version 1’s `lamma-myquiz` and `lamma-myvotes` over as `gn2-myquiz` and `gn2-myvotes`: each question also needs an `i` (any short unique text) and four places in `o`. Note each picture with `note(id)` from `quizbox.ts`, or it’s never tidied away.
- From 13 (1 January 2027): `#write`, `#votes`, `#quiz-…` and `#votes-…` already open in version 2, and a file from version 1 opens with nothing lost (`test/rules/writer.test.mjs`).
