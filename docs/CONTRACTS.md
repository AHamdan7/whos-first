# Contracts: the agreed shapes

These let tasks be done apart. Use the names as written. If one has to change, change it here in the same commit and tell the tasks it touches.

## 1. A game's rules (`src/rules/<name>.js`)
The same shape version 1 uses, so its games work unchanged. Plain JavaScript, no React, no clock or random of its own.

```js
export const mygame = {
  cap: 100,                    // points for winning the night's game: 100 full, 50 mini
  first: 'ask',                // first step of each round
  paced: ['ask'],              // steps whose time follows the master's pace
  grace: 2500,                 // optional: wait this long after the last answer, so a slip can be changed. 800 if missing
  hush: 1,                     // optional: a private note doesn't show who got one
  min: 2, max: 15, mins: 3,    // NEW: how many can play, and about how long it takes. Table below
  titles: { strike: ['Pin crusher', '…'] },   // NEW, optional: an end-of-night title for each env.stat name you use
  seats: cfg => null,          // or { each:true, bots } / { solo } for games with sides
  init(cfg, env) {},           // → starting G. Must set `of`, the number of rounds
  enter(G, step, env) {},      // step begins → how long it lasts in ms (0 = until something happens)
  next(G, env) {},             // time ran out or everyone answered → next step's name, or 'round'
  act(G, id, a, env) {},       // someone did something → false | true | 'in' (done for this step) | { go, in, cut }
  view(G, env) {},             // what EVERYONE may see, watchers included. Never an answer still in play
  secret(G, id, env) {},       // what only this player may see (their cards, the word to act). Never asked for a watcher
  peek(G, id, env) {},         // NEW, optional: the same for a watcher, if watchers may see something private too
  played(G, id) {},            // optional: does what they did this round count as having played? Yes if missing
  tick(G, env) {},             // optional, several times a second: true if something changed, or { go }
  note(cfg, n) {},            // optional: a phrase of the game's own for "Who's in", when n have said yes ("9 or more: two tables, then a final")
  late(G, player, env) {},     // optional: where someone goes who joins mid-game. Without it, or if it gives back false (full), they watch
  stats(G, env) {},            // optional: env.stat(id, 'fast', 1) feeds the end-of-night titles
  bot(G, id, env) {},          // what a pretend player does: needed for practice and tests
};
```
- `G.pts[id]` is points in this game. The room turns them into the night's points: the best gets `cap`, the rest in proportion.
- `G.sit` lists people who are in the room but watching. `env.on` is the people **playing** with a live phone (see below).
- Every game has its own file, `src/rules/games/<id>.js`, and is already in the list in `src/rules/games.js`: old games with their rules, new ones as a placeholder saying `soon: true`, which the room can't start and the shelf doesn't show. Fill in your file and take `soon` out; the list needn't change.
- Questions and words are in `src/rules/content/`, one file a list, so two tasks never edit the same one.

| Game | min–max | mins | cap | | Game | min–max | mins | cap |
|---|---|---|---|---|---|---|---|---|
| `cards` | 1–15 (9 or more: two tables and a final) | 10 | 100 | | `charades` | 3–15 | 12 | 100 |
| `family`, `votes` | 2–15 | 10, 6 | 100, none | | `forehead` | 3–15 | 12 | 100 |
| `quiz`, `proverb` | 1–15 | 5, 3 | 100, 50 | | `archery`, `hoops`, `ramp`, `cups`, `bounce` | 1–15 | 3 | 50 |
| `forecast` | 3–15 | 4 | 100 | | `bowling`, `golf` | 1–15 | 4 | 50 |
| `letters` | 2–15 | 12 | 100 | | `odd`, `blink` | 1–15 | 1, 3 | 50 |
| `words` | 4–15 | 12 | 100 | | `count` | 3–15 | 4 | 50 |
| `sketch`, `draw` | 3–15 | 10, 5 | 100 | | `buzz` | 2–15 | as long as you like | 50 |
| `baby` | 3–15 | 4 | 50 | | | | | |

- Everything in `G` must survive JSON, because the master's phone saves it.

**Who plays** (`src/rules/room.js`): every game starts with the step `who`: `room.ask(id, cfg)`. People send `{ in: 1 }` or `{ in: 0 }`, the master also `{ who: id, in }`, and it begins a second after the last answer, or after 30 seconds if `min` is reached. No answer is watching. `S.g` then has `yes, no, min, max, again`. Only then are seats made and `init` called, so **`env.on` is only the people playing**; `env.all` is everyone in the room, and `G.sit` the watchers. `intro` (the sides) comes next only if a side has more than one person. More than `max`: the first to tick play, the others are in `S.g.full` and come first next time.
- `late`: someone watching, or someone new, may join halfway (`{ join: 1 }`). Without it they wait for the next game. `S.g.late` says so.
- `master(G, a)`: true for a move the master may make even while watching (judging, the next question).
- `tap: ['reveal']`: the steps where the master may move everyone on with `act({ next: 1 })`, playing or watching. Used by the "Next question" button.
- `S.played` is how often each game was played tonight; `S.last` is `{ id, win, gain, in, side?, pc? }`.

## 2. A game's screens (`src/games/<id>/index.tsx`)
**Copy `src/games/count`**, the smallest game there is. The types are in `src/games/types.ts`:
```tsx
export const count: Game = {
  id: 'count', group: 'quick',           // party, table, quiz, words, sports, quick
  words,                                 // words.ts: `name`, `line` (one line), `how1` to `how3` (8 words at most), and the game's own
  art: Art,                              // the picture on the shelf, drawn: <Cloth> from ../art, 300 by 200, in the person's own lounge. No picture files
  how: [Mine, Guess, Win],               // up to 3 small moving pictures, 120 by 80: Pic, Bit, Tap, Txt, Head, shows(), fades() from ../how
  cfg: { rounds: 3 }, Options,           // what it starts with, and up to 4 rows (Choice and Rounds in ../Options). The last settings are remembered
  Screen: CountUs,                       // drawn from the same late part as everything else. Sports: load: () => import('./Screen') instead; loadStage() is done for you
  // also: Lobby (something to do beforehand, shown in the lobby), Extra (more on its page on the shelf, for the host: where its questions come from), not(S) → a phrase saying why it can't start yet, table (the card table behind it),
  //       keep(g) (what the screen is kept by, if not each round and step), role: 'giver' | 'cap' (with the phrases `role`, and `role.is` with {name})
  //       see(g, me, look) (what this person sees, if it isn't the same for everyone: two tables. It may set `title`), due(g, me) (is it their turn? The last five seconds tick only for them),
  //       After (something more on the results page: the drawings)
};
```
Then add it to `SHELF` in `src/games/index.ts`, and take `soon` out of its rules. That's all: the shelf, the lobby, who's in, the sides, the top bar, the menu, pausing, reactions, watching, results and titles are the room's.

`Screen` gets `GameProps`: `S` (the room as this phone sees it; `S.g` is `view()` plus `id, round, of, step, seats, got` (who has answered), `sit` (who is watching), `dur, end, left, paused`), `g` (the same `S.g`), `me`, `role` ('player' or 'watcher'), `mine` (my `secret()`, or null while it's on its way), `boss` (is this the master's phone), `dark`, `act(a, slot?)` (sends a move, and repeats until the master has it), `now()`. `out()`: about how far out this phone's clock may be, in ms, for a game where the exact moment of a tap counts.
- It must handle **every step, for a player and a watcher**, in both languages, and return its `<Now>` line first in every one. `useWho(S, me)` in `../who` gives `waiting` and `line` ("Waiting for Yara").
- It's in a column with room between: use `<ScrollView style={{ flex: 1 }}>` for the middle and a `Btn big` under it.
- **Test:** `test/shots/<id>.mjs` with `game(id, { crowd, cfg, before, play, each, mid, small, cut, kind, large, as })` from `test/help/game.mjs`. It draws every step for a player and a watcher in both languages, and fails if the `Now` line is missing, text is cut off, or something to tap is too small or off the screen. `small` and `cut` are exceptions: give the reason beside them.

**A player** in `S.players`: `{ id, name, av, ph, on, pts, team }`. `av` is a portrait's **number** (200 to 239), because version 1, the room and the scores database all expect a whole number. `ph` is the id of their photo, or missing. Show people with `<Face p={player} />`, never by hand.

**Reactions** are the room's (`src/screens/Reactions.tsx`): `session.react(k)`, `k` from 0 to 5.

## 3. Shared pieces (`src/ui`, built in task 03)
| Name | Use |
|---|---|
| `Screen` | Page with safe edges. `tone="room"` in a game. `title`, `onBack`, `foot` (stays at the bottom), `bar`, `behind` (a picture), `glow`, `corner` (something small at the end of the title), `most` (how wide it may grow at a desk). What scrolls fades out behind `foot` |
| `shortName(name, all)`, `nameWide(name, least)` | What to call someone where there's little room, and how wide their place must be. "عبد الرحمن" stays whole, and two people with the same first name keep both |
| `where(e)` (from `src/ui/where`) | Where a finger is. Never read `pageX` yourself: on the web it's missing at the very edge of the screen |
| `Say` | All text. `kind`: hero, code (room codes), ask (a question), h1, h2, h3, body, button, meta. `tone` is a colour's name. `num` for digits that don't jump, `bold`, `center`, `lines`, `most` (how much it may grow for people who like large text) |
| `Now` | **The one line that says what to do.** `state`: `'do'` (your move: bold, beside a brass bar), `'tell'` (what just happened: bold), `'wait'`, `'watch'`. `who`: the people we wait for. Always directly under the top bar, never with an edge or a background, or people try to press it. 40 letters at most |
| `TopBar` | Game name, round, time left (`clock={{ end, dur, paused, left }}`, and `now` for the room's clock), and the menu. The room draws it, not the game. A game that counts the seconds itself says `clock: true` in its `index.tsx`, and the bar shows only its line: one number at a time |
| `Btn`, `Round` | `kind`: main (one a screen), quiet, danger. `big` for use in a hurry, `off` with `why`. If `onPress` returns a promise it waits for it. `Round` has only a drawing, and a `label` to read aloud |
| `Link`, `Stepper`, `QR` (from `src/ui/QR`) | Quiet words to tap; a small number with minus and plus; the square to scan |
| `Press` | What all of them are made of: gives a little, and can't be pressed twice by accident |
| `Card`, `Row`, `Seg`, `Chip` in `Chips`, `Toggle`, `Field` (`code` for digits, `lead` a mark inside it, `quiet` its label only read aloud, `big` for one word, `stay` keeps the keyboard when Next is pressed), `Sheet`, `toast('Copied', 'tick')`, `Empty` | As in the owner's other apps |
| `Face` | A person's picture: portrait or photo. `size`, `ring` (their colour), `away`, `badge` |
| `Faces` | Overlapping faces with a count |
| `Board` | Top three and "you", with points. Never a last place |
| `Peek` | Words, with the small button that shows the other language while held: `<Peek kind="ask" {...both('q')} />` |
| `RoomPicture`, `LoungePicker`, `BottomBar`, `CardFront`, `CardBack`, `Sign`, `Icon`, `Mark`, `Name`, `Glow` | The lounge, its settings, the bar outside a room, cards, the four signs, drawings, the logo |
| `Way` | Turns the layout round for Arabic. It's round the whole app already. `<Way scene>` keeps a lane, a map or a hand of cards from turning |
| `Ease` | Fades or slides to wherever `to` says. The only movement the first screen may use |
| `useTheme()` | `{ color, dark, lounge }` · `space`, `radius`, `size`, `type`, `time`, `spring` from `theme` |
| `useT(words?)` | `t('key', { name, n })`, `both('key')`, `L` ('en' or 'ar'), `rtl`. A game's own words: `words.ts` beside its screens, exporting `en` and `ar`. Counted ones are `{ one, two, few, many, other }` |
| `useLounge()` | This phone's table, wood, colour, cards and light |
| `portraits` | `{ n, key, set, en, ar, color, src }[]`. `n` is 200 to 239 |

Import them from `src/ui`. **See them all** at `play/?gallery`, or "See every piece" in the app. Tests fail if a screen has a colour or text size of its own (a game's go in its `look.ts`), if a phrase is missing in a language, or if a `now.` phrase can pass 40 letters.
- **Portraits:** `portraits` (40, numbers 200 to 239, five sets), `portrait(n)`, `freeNear(n, taken)`. `portraits.ts` and the pictures are written by `node tools/portraits/make.mjs`, from the drawings in `tools/portraits/`; with a file name after it, it makes one sheet of all of them on every table. In a tie for a picture the room gives the nearest free one in the same set.

## 4. Sound and touch (`src/ui/feel.ts`, built in task 09)
`feel('tap' | 'pick' | 'deal' | 'flip' | 'good' | 'bad' | 'turn' | 'tick' | 'win' | 'hit' | 'roll' | 'whoosh' | 'cup' | 'net' | 'bell')`: plays the sound and the matching tap you can feel, or nothing if turned off. `prepare()` gets sounds ready (a room does it), `rolling()` gives back how to stop it. Only for what this person does, or what concerns them.

Movements shared by games are in `src/ui/moves`: `Fly` (`from`, `to`, `delay`), `Flip` (`up`, `front`, `back`), `Count` (`n`, `from`), `Arrive`, `Nudge` (`go`), `Burst` (`go`), `Glide` (`to`, `from`, `ms`, `delay`: lies at `to`, and travels there whenever it changes), `TurnOver` (`front`, `back`, `delay`: arrives face down and turns over once), and `Keys` (`frames`, `ms`, `times`, `steady`) for anything else. Never in Home.

**The card table** is in `src/ui/table`: `place(w, h, n, watch)` says where everything goes (`seats`, `deck`, `pile`, `fan(i, many)`, `cards(many, off)`), as large as fits with nothing overlapping. `Seat`, `Hand`, `Middle`, `EdgeLight`, `Turns`, `Tile`, `Lying`, `Landing`, `Mark` are drawn from it. A game with `table: true` gets the picture of the table behind it. Import them from `ui/table`, never from `ui/index`.

**Two tables** for another game made for one table: `twoTables(one, most)` in `src/rules/tables.js`, as `rules/games/cards.js` does it. The one-table game needs `left(hand)` (what's left, for the places) and `stop(G)` (ends it now). `env.pace` is the room's pace; `G.shut` closes the door to latecomers. Moves carry `no`. `Now` takes `sub`, a second line, and `over` when it lies on a picture.

**A question and its answers** are in `src/ui/quiz`: `Page` (the middle of the screen: it slides, fades at its end, and `show(top, end)` brings something into view), `Question`, `Picture`, `Story`, `Answers` (`of`, `at`, `onPick`, then `right`, `n`, `who`, `bars`), `People` (choose a person), `Line` (the nearest numbers), `Answered` (faces of who has answered, never what; `end` for a small button), `Won` (what I just earned), `Leaders` (the top three in one line), `Gather` (faces that come one by one), `Letter` and `Tile` for the start of an answer, `useLow()` (a short screen: make things smaller), and `useTight()` (0 to 3). Give `Page` a `fit` (what it's about) and it sets itself more tightly, step by step, until everything fits; if it still doesn't, an arrow says there's more. Import them from `ui/quiz`, never from `ui/index`. The screen for four of the games is `src/games/quiz/Screen.tsx`.

**Drawing** is in `src/ui/draw`, imported by path, never from `ui/index`: `Paper` (the largest square that fits, with faces, a note and `onPress`) and `Sheet` (a square of a given size), `Ink` (the lines: `now`, `flow` as they arrive, or drawn again in so many ms; with `pen` it can be drawn on), `Pens`, `usePen()`, `Drawings` (tonight's drawings, to see again and share) and `album.keep()`. A drawing is a list of numbered steps from `src/rules/ink.js`: `linesOf(ops)` turns them into lines, `blind(s)` does it for Blind Draw's short lists. The paper is 500 by 500 whatever its size on the screen. In a browser it's a canvas (`Ink.web.tsx`), in the app Skia (`InkApp.tsx`), and plain lines if Skia won't load. `GalleryInk` shows all three.

**A layer over other things** takes `through` from `src/ui` in its `style`, so what's behind can still be tapped. `pointerEvents: 'box-none'` written straight into a style does nothing in a browser.

## 5. Sports (`src/rules/shots.js` and `src/stage`, built in task 19)
One set of rules runs every sport. Each sport is a **course** and a **scene**.
```ts
// src/rules/courses/<id>.js: shared by every phone, no drawing
{ id, secs: 180, shots: 10 | null, max: 300, lower: false, cap: 50,
  seed(rnd, cfg) {},                     // the same course for everyone: wind, lie, moving parts
  add(list, cfg) {},                     // the score from the list of shots so far: strikes, streaks
  unfinished(sc, n, cfg, at) {} }        // optional: the score of someone who didn't finish. `at`: where they last said they were. Golf adds 8 for each hole not finished
// also optional: max(cfg) · so(sc, n, at, g): how well someone is doing while they play, if the score doesn't say ({ worth, show, at: [which, of] }) · place(list, cfg): `at` from the shots

// src/games/<id>/World.ts: one phone's own game. No React and no Skia in it. The full how-to is src/stage/README.md
class Alley extends World {              // this.p is what the room gives it (type Play in src/stage/World.ts)
  step(dt) {}                            // 1/120 s, always
  draw(pen) {}                           // one picture, from the back to the front
  down(x, y, t) {} move() {} up() {} cancel() {}
  things() {} watch(path) {}             // what to remember of a shot, and showing it again
}
// when a shot is over: this.p.shot(worth, path). In words: this.p.hud({ now: 'now.aim' })
```
- `course.secs` may be a number or `secs(cfg)`; every phone is told `S.g.secs`.
- **Two ways to play one game** (Bounce): `course.way(cfg)` gives the name of the way, or nothing for the usual one. It's in `S.g.way` while people are asked, and the game has `ways: { race: [three pictures] }` and `line.race` or `how3.race` in its phrase book where the words differ. Any game may do this with `way(cfg)` in its rules.
- A game that keeps times of its own (`start`) gives `shift(G, env)`: the room calls it the moment the clock is moved by a pause, a sleep or another phone taking over, before anyone is told.
- `course.fit(sc, cfg)` makes a score possible that an older copy of the app may send.
- `course.points(sc, cfg)` if what the room adds up isn't the score itself (a race: reaching the top is always worth more).
- `long(n, cfg)` in a game's rules: about how many minutes for so many people with these settings. Without it, `mins`, and more rounds make it longer.
- **While the others finish**, everyone can have another go just for fun, and so can those who watch. It's in `Sport.tsx` and needs nothing from a sport. Nothing in it is sent. `linger: { ms, now }` leaves the scene in view for a moment before the scores.
- `shot(worth, path, rank)`: `rank` if how good a shot was isn't simply what it was worth (a spare from two pins far apart beats a strike).
- The worth of one shot picks the best shot of the game; the earlier one if equal. 0 is never shown.
- **What a phone sends:** `act({ sc, n, at })`, the total so far and how many shots it took, at most once a second (less often in a large room). Then `act({ end: sc, n, best, cut })`; `cut` means time ran out. **Totals, not steps:** the master takes any `n` higher than the last, so a lost message mends itself with the next.
- **The path** follows in `act({ path })`, only from the phone whose shot is `S.g.best`, and only until `best.got`. `Path` is `{ dt: 66, p: { ball: { f, v: [x, y, z, dx, dy, dz, …], n } } }`: whole numbers, first the place and then differences, `n` numbers for each place (3 if left out), moving from step `f`. 24 KB at most. A shot that can be worked out again from a few numbers sends only those.
- `quiet(a)` in a game's rules: an action for which nothing is sent out at once, because the game's `tick` does that once a second.

## 6. Connection (`src/net`, built in task 04)
Import from `src/net` only in screens that are fetched with `lazy()`, never on the first screen (it's 35 KB).
- **`session`** (one on each phone), and in React `useSession()`, which draws again when anything changes. Who I am is `Me = { id, name, av, ph? }`.
- **Coming in:** `create(me)`; `join(me, code or link)`; `back(me)`, to the room in `before` (`{ code, key, t, host? }`, or null after 6 hours); `practise(me, n, room => …)`. `look(me, where)` only looks in, and `sit(me)` then joins. `pretend(n)` adds pretend players to a real room. `finding` is true while a code is being tried, `joined` once we're in the list, `trouble` says why not: `'none' | 'signal' | 'full' | 'out' | 'ended' | 'wait' | 'twin'`; `waitFor` seconds; `clear()`.
- **In a room:** `S`, `me` (my id), `self`, `role`, `mine`, `master` (a player), `isMaster`, `code`, `link`, `now()`, `status` (`'on' | 'weak' | 'off'`), `lines` (`{ up, of, ms }`: how many relays answer, and how fast), `catching` (just back, for 2 seconds at most), `quiet` (the master's phone: 0, 1 quiet, 2 offer `takeOver()`), `act(a, slot?)`, `react(k)` and `onReact({ id, k })`, `update({ name, av, ph })`, `leave()`.
- **For the master:** `room` (only on that phone: `room.ask(id, cfg)` asks who plays and then begins; `begin()` now, `cancel()` not now; `start(id, cfg)` puts everyone in, for tests; `lobby()`, `pause()`, `more()`, `skip()`, `finishGame()`, `finish()`, `again()`, `lock`, `pace`, `setTeams()`, `letBack(id)`, `rename(id, name)` (false if somebody has that name; `named` is on that player until their own phone has taken it over); after setting a field call `room.touch()`), `kick(id)`, `crown(id)`, `end()`. `S.owner` opened the room, and can `askCrown()` to have it back.
- **If the master's phone goes,** someone else carries on after 8 seconds with everything as it was. For a game it's only a new `tok`: key a screen on `round + step`, not on `tok`, or it starts again.
- **An invite link** is `https://ahamdan7.github.io/whos-first/play/#<six digits>.<room key, 43 letters>`. Nothing after `#` reaches a web server.
- `now()` is matched to the master's clock all the time, to within about 30 ms. `S.g.end` is on it.
- **Pictures** (`src/net/pics.ts`): `pics.add(jpeg as base64, locked?) → { p, pk? }`, `pics.show(id, key?)` → an address for an `Image`, or nothing while it's on its way. Any id mentioned in `S` (a player's `ph`, a quiz's or baby's picture) is fetched by itself from whoever has it, scrambled.
- **Storage** (`src/net/store.ts`): `store.get(name)`, `store.set(name, value)`. Saved as `gn2-<name>`. Taken: `lounge light lang host hostTab last tries used teams fquiz fvotes baby pic-… me text faces titles games queue cloudgames profiles myquiz myvotes moved myquiz-old myvotes-old qpics`; `store.safe(name)` says whether it will still be here tomorrow (not in a private window, or when the phone is full). And in `safe.ts` (the phone's locked place in the app, the same storage on the web): `fam famok user`.
- **Sign-in and scores** (`src/net/cloud.ts`, task 07): `useCloud()` draws again when something changes. `cloud.user` (`{ uid, name, av }` or null), `fam` (the family key, or null: never show it, except in the family link), `adopt(key)`, `signUp`, `signIn`, `signOut`, `people()`, `known`, `games` (every saved game this phone knows, in version 1's form), `read()`, `waiting`. Errors say why in one word: `whyOf(e)` → `offline taken pin wait other`.
- **After each game** `src/net/family.ts` keeps the scores, the titles, and everyone's latest picture, and passes the key round the room. A game only has to end: nothing to call. `lookOf(name, av)` gives someone's picture when they're not in a room.
- **A family link** is `…/play/#family-<key>`, as in version 1. `readFamily(text)` finds it.
- **Groups** (`src/net/groups.ts`, both Layalis): a group is a name, a picture, up to six houses, six digits and a room key that never change, kept on the phones of the people in it. `groups()`, `current()`, `choose(key)`, `meet(card, more)` (told about one: the newest card wins), `change(key, part)` (changed here), `forget(key)`, `useGroups()`. Anything from outside goes through `cleanCard`. `session.openFor(me, group)` opens its room; `S.grp` is its card, and is null in a room with a code only. `f` on a card means it's the family's own group: a proof made from the family's key (`proofOf`), so nobody else can claim it. Houses are ordinary teams.
- **A group's link** is an invite with the group's card after it: `#<six digits>.<key>.<card>`. `linkOf`, `readCard`. The card only draws the street before anyone answers.
- **A group's history** (`src/net/history.ts`): the games it played, in the same form as `cloud.games`. Phones swap what the other one is missing when they meet, and a game counts for every group that has two or more people in it, with only their rows (`src/net/groupsync.ts`). Games of mine that belong to no group are in `hist-mine`.
- **All the scores** (`src/net/tally.ts`, full Layali only): `tally('all' | 'family' | idOf(group))` → the games, each once, my name in them, and whose evening each was. `faceIn`, `familyGroup()`, `leaveGroup(key)`. What the charts show is worked out in `src/screens/scores/sums.ts`; the charts are in `Charts.tsx` beside it, in the colours of `LINES`.
- **The safe copy** (`src/net/vault.ts`, full Layali only): `vault.sync(fresh?)`, `vault.peek()`, `vault.state(group?)` → `safe wait sign pin phones`. Each group and each signed-in person has a drawer in the family's database, at an address and with a key that only its people can work out. It starts by itself and needs no call.
- **Photos of people** (`src/net/photo.ts`, `photo.web.ts`): `pickPhoto('camera' | 'photos')`, then `cutPhoto(photo, { x, y, side })` → base64, 256 by 256, 20 KB at most, with nothing hidden in it. Call `pickPhoto` straight from a tap, or a browser refuses.
- **Quizzes** (`src/net/quizbox.ts`, task 13): `draft(fun)` and `keepDraft` (being written here), `ready(fun)` (the finished part of it), `keepSent(z, fun)` and `theirs(fun)` (somebody's, for the night), `openFile(text)`, `openWriter(fun)` (opens the writer over a room; null closes it). `fun` always means the votes. A finished one goes to the host by itself, waits while somebody else's hasn't been played, and doesn't come back once it has (`S.quiz.done`).
- **Its links:** `#write`, `#votes`, `#quiz-…`, `#votes-…`, as in version 1. `readWrite(text)` and `readQuiz(text)` in `invite.ts` find them, and `special()` in `useScreen.tsx` is the one place that decides which page a link opens.
- **Anything people typed** may be in both languages with a dot between, "Who is late? · من يتأخر؟". Show it with `both(x)` or `one(x, L)` from `src/games/say.ts`.
- **Testing with scores:** `test/help/firebase.mjs` is a stand-in with the real rules; `test/help/family.mjs` a made-up family. Add `&fb=<its address>,<PRINT>` to the page. Never use the real one.

## 7. Commands (in `app/`)
| | |
|---|---|
| `npm run check` | Types, every `*.test.mjs` in `test/` and `src/`, and a look for anything private. 2 seconds |
| `npm run build` | The website in `app/dist`, to try here |
| `npm run sim -- <part>` | Pretend phones on a private relay on this machine. Each file in `test/sim` is a part, and they run side by side. `phones.mjs` has phones without a browser (`table()` → `host()`, `join(name, 'code')`, `kill(p)`, `wake(p)`, `lose(.2)`), quick enough for 15; `pages.mjs` has real pages (`pages()` → `host()`, `join()`, `room(r => …)`, `step(page, 'ask')`, `drop(page, seconds)`) |
| `npm run shots -- <name>` | Every step as pictures: 320 and 390, light and dark, both languages, player and watcher. Sets are in `test/shots`; for a game, see section 2. `--no-build` uses the last build |
| `npm run publish:go` | To Expo Go. Prints the link, and the address of a page with a button for it: give the owner that one |
| `npm run publish:web` | Builds into `play/`, refuses if private data is found, pushes, waits until it's live |
| `npm run publish:friends` | The same for the friends' website, into `layali/` |
| `EDITION=friends npm run build`, `shots`, `sim` | The friends' Layali, in `app/dist-friends`. Its picture sets and parts have names that start with `friends-`, and run only this way |

## 8. Who owns what
So that chats working at the same time don't edit the same file.

| File | Owner |
|---|---|
| `package.json` | 02 installs every package later tasks need |
| `src/rules/games.js` | 02. Nobody else needs to touch it |
| `src/rules/content/aloud.js` | 18. Questions to read out, with answers. None of them are in the Big Quiz |
| `src/games/names.ts` | 07. Every game's name, for scores. Change a name here and in the game's own words |
| `src/games/index.ts` | 06. Each game adds its own line to `SHELF` |
| `src/rules/games/<id>.js` | The task that builds that game |
| `src/rules/room.js` | 04 (connection, players), then 06 (who plays, results) |
| `content/quiz.js`, `proverbs.js`, `forecast.js` | 12 |
| `content/words.js`, `letters.js` | 14. Task 15 reads the words and keeps how hard each is to draw in `content/levels.js` |
| `content/draw.js` | 15 |
| `content/charades.js` | 16 |
| `content/forehead.js` | 17 |
| `content/count.js` | 18 |
| `content/titles.js` | 06. New games carry their own `titles` |
| `src/net/pics.ts` | 04. Task 07 makes the photos that go in |
| `src/ui/` (the pieces), `src/words/` | 03. Anyone may add a phrase or a drawing |
| `src/net/store.ts` | 03 made it, 04 owns it |
| `src/ui/portraits.ts` | 03 makes it with a few, 08 fills it |
| `src/ui/feel.ts`, `src/ui/moves/` | 09 |
| `src/ui/table/` | 10 |
| `src/ui/quiz/` | 12 |
| `src/ui/draw/`, `src/rules/ink.js` | 15 |
| `src/stage/all.ts` | 15 made it: everything drawn with Skia is exported here |
| `src/stage/`, `src/rules/shots.js` | 19 |
