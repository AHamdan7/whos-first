# 11 Card table: two tables and a final

**State:** To do · **Needs:** 10 · **You own:** `app/src/rules/tables.js`, `app/src/rules/games/cards.js`, `app/src/games/cards/Tables*`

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
- [ ] Rules tests: 300 whole tournaments with 9 to 15 computer players. Every card stays at its own table, every game ends, points are right
- [ ] 15 simulated phones play one to the end; each phone only ever gets its own hand
- [ ] The master's phone drops out in the middle: both tables carry on
- [ ] Measure and write down how long a tournament takes with 15, against one table of 15

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
*None yet.*
- From 10 (1 January 2027): `cards.js` exports `HANDS` (8) and `max: HANDS`. `seats` passes `most: HANDS` to `seatUp`, and `late()` gives back `false` when full: do the same when both tables are full.
- From 10 (1 January 2027): The screen reads `g` and `mine` of ONE table. `view()` gives `hands` only at `over`, and `stock`. Give it the person's own table as `g` and it needs no change: `Table` in `Screen.tsx` takes `g`, `mine`, `me`.
- From 10 (1 January 2027): `flow.ts` compares the last state with the new one by `tok` and `last`. Each table needs its own `tok`, or cards of one table would fly on the other.
- From 10 (1 January 2027): `test/shots/cardtable.mjs` has helpers in the page (`deal`, `go`, `give`, `lay`, `move`) that set up any moment of a game.
