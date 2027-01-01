# 06 Game shelf, "I'm in", how to play

**State:** Done, 1 January 2027 · **Needs:** 05, 09 · **You own:** `app/src/screens/Shelf*`, `Ready*`, `Room*`, `Results*`, `app/src/games/index.ts`, `app/test/shots/`, and the "who plays" part of `app/src/rules/room.js`

## Goal
Everything around a game: choosing it, saying who's in, learning it in ten seconds, and seeing who won. After this task, each game only has to build its own middle.

## What went wrong last time
Rules were a paragraph on a timer. People weren't sure what to tap. Someone not playing had to leave the room.

## Build
**1. The shelf.** Two across, big pictures with the name on them, and filters along the top: All, Party, Table, Quiz, Words, Sports, Quick. Each shows how many people it suits and about how long. Hearts from players show on the picture. Games that don't suit the number here are at the end, and say why. Tapping opens a sheet: the picture, one line, at most four settings with good defaults, **Play**.

**2. Who's in.** Every game starts here, for everyone, on one screen:
- The game's picture and name; three small moving pictures with a line of eight words or fewer each (`how`).
- **I'm in** (main) and **I'll watch** (quiet). You can change your mind until it starts.
- Faces under In, Watching and Not answered.
- It starts 1 second after everyone has answered, or after 30 seconds if enough people are in. No answer means watching.
- The master can tap a face to put someone in or out, for the relative who never taps, and **Start now**.
- People who watched the last game are asked again, never assumed.
- The same game again within the night: shorter, no moving pictures unless tapped.

In the rules: a new step `who` before everything; only then are seats drawn up (version 1 does it in `start()`) and `init` sees only those in. `G.sit` holds the watchers, `env.on` only players. `early()` must not wait for watchers. Games with teams keep the `intro` step after it to show the sides. Use each game's `min` and `max` (table in CONTRACTS). **When more tick in than `max`,** the first to tick in play; the others see "Full this time. You're first in the next one", and are. A watcher's private view comes from the game's `peek()`, if it has one.

**3. Watching.** Watchers see the game as everyone may see it, with the `Now` line saying "Watching". Reactions work. If the game has `late()`, a quiet **Join in** button. If it doesn't: "You're in the next one."

**4. During a game.** `Room` draws the background, `TopBar`, and the game's `Screen`, and checks a `Now` line is there. The menu: how to play again, leave, sound, big text, language. For the master also pause, more time, skip, end the game. Six quick reactions (from a button, small, floating up by the sender's face, at most one a second).

**5. Results.** Top three with their faces, then you, then "Next". Under 5 seconds to take in. Points count up. Then the night's table. The master sees **Next game** with three suggestions: most hearts, not played yet, and suits the number here.

**6. End of the night.** Titles for everyone as in version 1 (`room.finish()`, which reads `content/titles.js`; also read each game's own `titles`), a picture to share, and "Save my scores" for people not logged in.

**7. Tests every game will use.** `npm run shots -- <game>` draws every step for a player and a watcher, 320 and 390, light and dark, both languages, and fails if a `Now` line is missing, if text is cut off, or if anything to tap is under 44 (a game can list exceptions, with the reason: cards in a hand overlap).

To try it all, fill in `src/games/index.ts` with every id (the new ones from their placeholder files, hidden from the shelf until they have a screen), so nobody else has to edit it. Then bring over **one** small game from version 1 in the new look: Count Us In (`count` in `games.js`; the screen is `CountUs` in `lamma/js/play.js`). It's the example other tasks copy. Say so in its file.

## Done when
- [x] With 6 phones: 4 in, 1 watching, 1 not answering. The game starts, doesn't wait for the other two, and they aren't scored
- [x] A watcher joins the next game without leaving the room
- [x] The master drops out at the "who's in" step and nothing breaks
- [x] Count Us In passes `shots` in full
- [x] Rules tests cover `who`: nobody in, too few in, leaving after ticking in, joining late
- [x] CONTRACTS is right about everything you built, since 15 tasks rely on it

## What was built
Checked on simulated phones: types, 83 tests, `shots -- shelf` (306 checks, real pages talking to each other), `shots -- count` (every step, both languages, player and watcher), and the pretend phones.
- **The shelf** (`src/screens/Shelf.tsx`): the same page for the master, who starts a game, and for everyone else, who gives one a heart. Each game's picture is drawn, in the person's own lounge, so there are no picture files.
- **Who's in** (`Ready.tsx`, and `who` in `room.js`), **the sides** (`Sides.tsx`), **a game** (`Room.tsx`: top bar, menu, pause, reactions, watching, a guard that lets one phone mend itself), **results** (`Results.tsx`), **the last screen** (`Final.tsx`, with a picture to share: `share.web.ts` in a browser, `SharePoster.tsx` on a phone).
- **Count Us In** in `src/games/count` is the game to copy. CONTRACTS, part 2, says how.
- **`test/help/game.mjs`** draws every step of a game by itself.
- **Found on the way and mended:** if the master's phone died in the first second of a game, the game before it could come back. And phones now agree on the time about twice as closely (16 to 20 ms on a poor line), which fast games need.
- **Left for 07:** "Save my scores" on the last screen, for people without a profile.

## Notes from earlier tasks
- From 02 (1 January 2027): `npm run shots` exists: each file in `test/shots` gets `open()` and `ok()`, and runs on four kinds of phone (320 and 390, light and dark), side by side. It already fails on errors, sideways scrolling, and anything to tap under 44. Add the language, player and watcher, `Now` and cut-off text.
- From 02 (1 January 2027): `src/rules/games.js` lists every game. A game with `soon: true` isn't in `GAMES`, so it can't be started; `SOON` has their ids. `src/games/index.ts` isn't made yet: it's yours.
- From 03 (1 January 2027): a game's words go in `src/games/<id>/words.ts` (`en` and `ar`, same names); `test/ui/words.test.mjs` finds them by itself. Its own colours go in `look.ts` beside it. The room draws `TopBar` and `Now` in one panel, as `Game` in `src/screens/Samples.tsx` does.
- From 03 (1 January 2027): `npm run shots -- <name>` only clears its own pictures, so two sets can run side by side.
- From 03 (1 January 2027): `Board` takes everyone and picks who to show. Don't sort or cut the list yourself.
- From 04 (1 January 2027): `session.practise()` already has pretend players answer a step called `who` with `{ in: 1 }`, and `intro` with `{ ok: 1 }`.
- From 04 (1 January 2027): `room.next` holds the steadiest phones; `S.owner` is who opened the night.
- From 04 (1 January 2027): key a game's screen on `round + step`, never on `tok`: that changes when another phone takes over.
- From 05 (1 January 2027): `Lobby.tsx` has `soon` where "Choose a game" goes, and room for hearts (hide them while someone still has to pick a team: three things at most). `Inside.tsx` shows `Lobby` for every phase: put the game, the results and the end there. `RoomSheets` and `RoomLine` are made for use above games too.
- From 05 (1 January 2027): `test/help/room.mjs` opens real pages in a room for picture sets: `host()`, `join()`, `crowd(n)`, `run(r => …)`.
- From 05 (1 January 2027): What two late-fetched parts share goes into the first download. Import the games' screens from `Inside` itself, not one by one.
- From 09 (1 January 2027): `feel()`, `prepare()`, `rolling()` from `src/ui`; movements from `src/ui/moves`. Nothing on Home may import `moves`.
