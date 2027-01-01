# 11 Card table: two tables and a final

**State:** Done, 1 January 2027 · **Needs:** 10 · **You own:** `app/src/rules/tables.js`, `app/src/rules/games/cards.js`, `app/src/games/cards/Tables*`

## Goal
With 9 to 15 players, Colour Clash runs at two tables at once and ends in a final, so nobody waits for 14 others.

## Build
1. **Rules:** `tables.js` wraps `cards.js` without changing it. `G.tables = [{ seats, …a whole cards game }, …]`. Each table has its own turn, time and step. The room has one clock, so a table game keeps its own times in `tick()`. A small game inside a game: give `cards` the same `G` and `env` it expects, one table at a time.
   - Each table's own `G` needs what the room usually fills in: `step`, `round`, `of`, `seats`, `in`, `sit`, `pts`. **`in` matters:** it lists who has done something, and without it `cards` gives no points at all. The room fills only the outer one, so set the inner one on every move, and for computer players in tests.
   - Each table's `env.on` is only the people at it.
   - Move the one-table rules to `src/rules/cards1.js`. `src/rules/games/cards.js` then exports the wrapper, and the one-table game goes through it unchanged. Raise `max` to 15.
   - 9 to 15 playing: two tables as even as possible (9 is 5 and 4; 15 is 8 and 7). Mixed at random.
   - 1 to 8: one table, exactly as task 10.
   - **Teams that share a hand:** always one table, because there are never more than 4 hands.
   - One round at each table. When someone goes out, that table places everyone by points left in hand.
   - **The final:** first and second from each table, 4 people, 5 cards each. It starts when both tables are done. If one is still going after 3 more minutes, it ends on fewest points.
   - Night's points: final's winner 100, the others from their place in the final, then from their place at their table. Nobody is shown as last.
   - Someone joining late goes to the smaller table, if there's a seat.
2. **Screens:** you see only your own table. At the top, a small line on the other one ("Table 2: *(name)* has 1 card"). Finished early: choose to watch the other table. Between: "You're in the final!" or "Watch the final".
3. The final has its own, slightly grander, light on the table.
4. In the shelf: no setting. It happens by itself, and "Who's in" says "9 or more: two tables, then a final".

## Done when
- [x] Rules tests: 300 whole tournaments with 9 to 15 computer players. Every card stays at its own table, every game ends, points are right
- [x] 15 simulated phones play one to the end; each phone only ever gets its own hand
- [x] The master's phone drops out in the middle: both tables carry on
- [x] Measure and write down how long a tournament takes with 15, against one table of 15

## What was built
- **Rules.** `rules/cards1.js` is the one-table game, unchanged in how it plays. `rules/tables.js` turns any game for one table into two tables and a final: `twoTables(one, most)`. `rules/games/cards.js` chooses: 1 to 8 people, or teams, one table; 9 to 15, two. Tables are `G.t0`, `G.t1` and `G.t2` (the final), each a whole small game.
- **The clock.** The room's step is an hour long and the tables keep their own times on it. So pausing, "more time" and another phone taking over are right at both tables without any code for it. A move carries its table's own step number, `no`.
- **Screens.** `Tables.tsx`: who sits where, your table with one line about the other, your table is done, the four finalists, the final with a lit edge and two lights. `see.ts` turns what the room sends into one table's `g`. Someone who is out or watching chooses which table to look at; when that one ends they're moved to the other.
- **New for every game:** `see`, `due`, `note` (see CONTRACTS). Bonus: the last five seconds now tick only for the person whose turn it is.
- **Points:** the final 100, 80, 70, 60; the rest by place at their table, 50 down to 20. Only first, second and third are ever named.
- **How long (60 simulated games each, people taking 4 seconds a turn):** 15 people at two tables: usually 10 minutes, the longest 22, with 28 seconds between your turns. At one table of 15: usually 8 minutes, the longest 22, but 60 seconds between your turns. At 7 seconds a turn: 15 minutes (longest 28) and 49 seconds, against 13 (longest 35) and 102. 9 people: 9 to 13 minutes.
- **Checked:** 300 whole tournaments by rule tests. 15 simulated phones play one to the end, the master's phone dies in the middle and both tables are exactly as they were 8 seconds later (`npm run sim -- tables`). Pictures of every moment, two sizes, light and dark, both languages (`npm run shots -- tables`). Not tried on real phones.

## Notes from earlier tasks
*None yet.*
- From 10 (1 January 2027): `cards.js` exports `HANDS` (8) and `max: HANDS`. `seats` passes `most: HANDS` to `seatUp`, and `late()` gives back `false` when full: do the same when both tables are full.
- From 10 (1 January 2027): The screen reads `g` and `mine` of ONE table. `view()` gives `hands` only at `over`, and `stock`. Give it the person's own table as `g` and it needs no change: `Table` in `Screen.tsx` takes `g`, `mine`, `me`.
- From 10 (1 January 2027): `flow.ts` compares the last state with the new one by `tok` and `last`. Each table needs its own `tok`, or cards of one table would fly on the other.
- From 10 (1 January 2027): `test/shots/cardtable.mjs` has helpers in the page (`deal`, `go`, `give`, `lay`, `move`) that set up any moment of a game.
