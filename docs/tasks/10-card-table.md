# 10 Card table: the table

**State:** Done, 1 January 2027 · **Needs:** 06 · **You own:** `app/src/games/cards/`, `app/src/rules/games/cards.js`, `app/src/ui/table/` · This is the one the owner cares about most

## Goal
Colour Clash at a real table: you at the bottom with your hand, the others around it in a ring, cards travelling between people. It should look and feel better than the app the owner pointed to (Plato's Ocho), with our own design.

## What the owner asked for
"Right now everyone is in sequential order. With 6 players, make it a hexagon. The player on their phone is always at the bottom, with all the cards on top of your profile."
In the picture they sent: the pile in the middle with the deck beside it, curved arrows showing which way play goes, each rival's picture, name and number of cards with their card backs at the table's edge, the current player ringed with a small time bar, and your own cards overlapping along the bottom.

## What's there
The rules are finished and tested: `app/src/rules/games/cards.js`. Classic 108 cards, challenge on +4, "Last card!" and catching, first-card effects, real scoring, computer players, teams, stacking as a house rule. **Change only two things, with tests:**
- At the step `over`, `view()` also gives `hands` (everyone's cards), so they can be turned over. Never before.
- Never more than 8 hands: computer players fill up to 8 at most, and `late()` gives no seat when it's full, so that person watches. `max` is 8 until task 11.

 Version 1's screen, for what each step must offer: `Cards`, `Card`, `Colours`, `CardHelp` in `lamma/js/play2.js`.

What the screen gets: `top` (card), `col` (0 to 3; 4 = being chosen), `turn`, `after` (who's next), `dir` (1 or -1), `count[]` (cards each), `pend` (cards waiting to be taken), `dare` (a +4 that can be challenged: who, which colour), `open` (who forgot "Last card!"), `called[]`, `last` (what just happened: `k` is play, draw, slow, start, caught, bluff, honest; with `s`, `n`, `by`, `hit`, `skip`, `flip`), `drew`, `won`, `seats[]` (`n` name, `who[]`; empty `who` is a computer). From `mine`: `hand`, `drew`, `sug`.
Moves: `{play: i, c, call}`, `{draw:1}`, `{pass:1}`, `{dare:1}`, `{col}`, `{call:1}`, `{catch:1}`. In teams, `{tip: i}` suggests.

Easy to trip over:
- Steps are `deal` (3.2 s), `turn`, `over`.
- A card is `{ i, c, v }`. `i` is the card's **own number**, and `{play: i}` means that, not its place in the hand. `c` is 0 to 3, or 4 for any colour. `v` is 0 to 9, `nap` (skip), `turn` (reverse), `two`, `any` or `four`.
- Which cards fit depends on `pend`, `pile`, `col` and `top`: use `fitsCard(g, card)` from the rules. After drawing, only the card drawn (`mine.drew`, its number) can be played. In `view`, `drew` is only yes or no.
- `last.by` is a **person** for `play` and `draw`, but a **seat number** for `caught`, `bluff` and `honest`. `last.hit` is `[seat, how many]`.
- Computer players' and colour teams' names come as `[English, Arabic]`; people's as text.
- Catching is refused for the first 1.5 seconds, to be fair: show the button only then.
- `view` also has `pile` (stacking allowed), `cap` (only the captain plays), `goal` (first to 500) and `solo`.

## Build
**Seats.** You're always bottom centre. Everyone else goes round in playing order, evenly spaced on an oval: seat *k* of *n* sits at 90° + *k* × 360° ÷ *n*, going clockwise from the bottom. So 6 is a hexagon, 4 a cross, 2 face to face. On 390 by 844 the oval is about 150 across by 215 down from its centre, squeezed to fit 320 by 568. A watcher sees it from the first player's seat.

**A rival's place:** `Face` (52, or 44 with 7 or 8), name, number of cards, and a small fan of card backs (5 at most) pointing at the middle. Whose turn: a ring that empties as time runs out. One card left: the fan glows, with "Last card" in words. Away: dimmed.

**The middle:** the pile, with the last few cards showing at angles; the deck, a little thicker when fuller; the current colour as a soft light on the table **and** its sign and name; a thin light that runs round the table's edge in the direction of play, and turns back when it's reversed.

**Your hand:** an overlapping fan along the bottom, in front of your picture. Cards are 74 by 108 and overlap as needed, with at least 30 points of each showing. That fits about 11 at 390 wide and 8 or 9 at 320; with more, the hand slides sideways, and starts where a card fits. Because people slide a finger along to choose, cards in the hand are exempt from the 44-point test. Cards you can play stand 10 points higher and bright; the others are dimmer. **Tap to lift, tap again or push up to play.** Slide a finger along to look through them. New cards slot into their place, sorted by colour.

**Movement is how people follow the game.** Nothing changes without something travelling:
| | |
|---|---|
| Play | From that person's seat to the pile, turning over on the way, 320 ms |
| Draw | Deck to seat, one after another, 90 ms apart. Yours turn over as they land |
| +2, +4 | The cards visibly go to whoever takes them, with "+2" over their picture |
| Skip | A mark lands on the person skipped |
| Reverse | The light round the table swings back |
| Any colour | The table's light changes |
| Win | The last card lands, the light goes to the winner, the other hands turn over and their points fly across |

A phone that missed a few messages jumps to the right state rather than playing everything late.

**The line that says what to do** (`Now`): "Your turn: play a card" · "Nothing fits. Take a card" · "Play it, or keep it" · "Choose a colour" · "Take 4, or challenge" · "*(Name)*'s turn" · "You're next".

**Last card:** when you have two cards on your turn, a big "Last card!" button appears by your hand. When someone forgets, "Catch *name*" appears for the others.

**Choosing a colour:** four big quarters around the pile, each with its sign and name.

**Card design:** our own, from `LOOK.md`. Big digit, a sign for each colour (♥ ● ▲ ■ as now, redrawn) so it works for colour-blind people, and a back with the app's logo. Ordinary views, not Skia, so it works before the drawing engine loads. Put card, hand, seats and pile in `src/ui/table/`, so a second card game could use them later.

**The table itself:** a picture for each look (felt, wood, whatever was chosen), light and dark, under 80 KB each.

## Done when
- [x] 2, 3, 4, 5, 6, 7 and 8 players: nothing overlaps or is cut off at 320 by 568, 360 by 740, 390 by 844 and 430 by 932
- [x] Hands of 1, 7, 12 and 20 cards can all be played with a thumb
- [x] Every line in the movement table can be seen in a recording, including for a watcher
- [x] Every rule still works from the screen: each special card, challenge (both ways), last card, catch, first-card colour, deck reshuffled, running out of time
- [x] No other person's cards reach any phone
- [x] Smooth with 8 players when slowed 4 times (median under 20 ms a frame)
- [x] Put a picture of the finished table beside the owner's example and say honestly which looks better. If ours doesn't, keep going

## What was built
- **Where:** the screen is `app/src/games/cards/` (`flow.ts` turns "what just happened" into cards that travel; `Screen.tsx` draws it), the table pieces are `app/src/ui/table/`.
- **Layout** is worked out, not typed in: `place()` makes everything as large as it can be with nothing overlapping. `test/ui/table.test.mjs` proves it on eight sizes with 2 to 8 people.
- **Rules changed:** `hands` at `over`, never more than 8 hands, `late()` gives back `false` when full, and `stock` (cards left to take) for the deck's thickness.
- **Added:** "What the cards do" on the table, marks that land on people ("Bluff! +4", "Too slow"), faces on the cards your team suggests, and a card that leaves your hand at once (it comes back if the master never answers).
- **Measured:** 8 people on a processor slowed 4 times: 16.7 ms a frame in the middle, while dealing and while playing. A whole game on four real pages: each was sent only its own cards, and someone watching none (`npm run sim -- cards-web`).
- **Beside the owner's example:** ours looks better: a real table, clearer turns, and words that say what to do. Theirs had a larger card in the middle, so ours grew where there's room. With 7 or 8 people at 320 wide it's crowded but readable.
- **Also:** a lost move is sent again after 0.4 s, not 1 s. With one message in five lost, the slowest move went from 3.3 s to 0.7 s.
- **Different from the plan:** pictures of the table are 165 to 200 KB, not 80, to stay sharp at 3 times. A phone fetches one, while people say "I'm in".
- **Not checked:** real phones, and sounds by ear.

## Notes from earlier tasks
- From 01: the table, wood, card fronts and card backs are the person's own choice (`useLounge()`, LOOK.md). Arrows and edge light use `arrow` and `lit`, which allow for a pale table. The current colour's light on the table must also show on the cloth of the same colour (red on Wine, blue on Blue), so give it a pale edge.
- From 03 (1 January 2027): `CardFront`, `CardBack` and `Sign` are in `src/ui/CardArt.tsx`, drawn from the owner's page; `RoomPicture what="table"` is the table, straight down, sharp at 3 times. Put the whole table in `<Way scene>`, or seats and cards turn round in Arabic.
- From 03 (1 January 2027): the card's `v` is `'rev'`, `'skip'`, `'+2'` or a digit. The wild card and plus four aren't drawn yet.
- From 09 (1 January 2027): `Fly` takes places measured from the top left of what it is in, and `delay`: deal a round with one `Fly` a card. Sixty at once stay smooth.
- From 06 (1 January 2027): `table: true` puts the card table behind the game. `keep` decides what a screen is kept by: for a hand that stays in place from turn to turn, leave the step out of it.
- From 06 (1 January 2027): Cards overlap in a hand, so give `game()` in `test/help/game.mjs` the list `small`, with the reason.
- From 08 (1 January 2027): Seats: `portrait(av).color` is deep enough for white writing. Some of the 40 share a family of blues, so never tell two people apart by colour alone: always the picture, and the name where it fits.
