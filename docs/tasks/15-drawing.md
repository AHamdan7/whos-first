# 15 Sketch and Guess, Blind Draw, Baby Photo

**State:** Done, 1 January 2027 · **Needs:** 06 · **You own:** `{sketch,draw,baby}` in `app/src/games/` and `app/src/rules/games/`; `app/src/ui/draw/`; `draw.js` and `levels.js` in `app/src/rules/content/`

## Goal
Sketch and Guess becomes the family's Pictionary, with drawing that feels like ink. Blind Draw (you can't see your own ink) and Guess the Baby Photo come along in the new look.

## What's there
Rules, finished and tested: `sketch`, `baby` and `draw` in `src/rules/games/`. The ink travels as short pieces of line a few times a second, with lost pieces asked for again (`ink` in `session.js`). Version 1's screens: `Sketch`, `GuessForm`, `Easel`, `Baby`, `BabyAdd` in `lamma/js/play2.js`; `Draw`, `Pad` in `play.js`.

## Sketch and Guess
1. **Ink** with Skia: smooth curves, a line that thins when you go fast, no lag under the finger. Others see it flow rather than jump. Ten good colours, three sizes, rubber, undo, clear (with undo). The rules allow 7 colours and a rubber now (`INKS = 8`), and can't undo a clear: change both. The paper fills the width.
2. **Guessing:** the box stays above the keyboard with the drawing still whole and visible. Wrong guesses float by; "So close!" only to the person who wrote it. Right: their face pops onto the edge of the paper in order, without showing the word.
3. **Choosing a word:** three cards, one easy, one medium, one hard. Medium gives the artist and each guesser 1 point more, hard 2.
4. **Three ways to play** (one setting): *Everyone for themselves* (as now). *Teams*: your team guesses first; the others can steal in the last 15 seconds. *Out loud*: for people in one room or on the call. Nobody types; the artist taps the face of whoever said it.
5. At the end, a small gallery of the night's drawings with names, to save or share.

   *The levels, teams stealing, Out loud, ten colours and undoing a clear all need small additions to the rules. Add tests with them.*

## Blind Draw
Same paper and pens, but your ink vanishes as you draw. Then all the drawings are shown together and people vote for the best, as now.

## Baby Photo
Photos are added in the lobby beforehand, sent scrambled, and deleted after the game. Keep all of that exactly. Show each as a print being turned over. Adding one is this game's `Lobby` piece (CONTRACTS section 2); the pictures travel through `src/net/pics.ts`. Nobody is told whose photo it is, except its owner.

## More words
Words come from `content/words.js`, which task 14 owns and will make longer: only read it. Keep how hard each is **to draw** in your own `content/levels.js`, by its English word; one that isn't there counts as medium. **Never add the level to the word's own entry:** everything in it counts as a right answer, so typing "easy" would win. Blind Draw has 12 prompts: make it 50.

## Done when
- [x] All three pass `npm run shots`
- [x] Drawing in the browser slowed 4 times: the line stays within 40 ms of the finger
- [x] With 20% of messages lost, every phone ends with the same drawing
- [x] Version 1's small canvas code can still show the drawing if Skia won't load
- [x] The word is never sent to a guesser before the end
- [x] Baby photos are gone from every phone after the game

## What was built
Three games and the drawing pieces they share.

- **Sketch and Guess** (`src/games/sketch`): choose one of three words (easy, medium, hard: harder is worth more to everyone), then draw with ten colours, three widths, a rubber, undo and clear. Everyone for themselves, in teams (the artist's team first; the others can steal in the last 15 seconds), or **out loud**, for a video call: the artist taps whoever said it. Guesses float over the drawing; the letters stand beside it while the keyboard is open. At the end the drawing is drawn again.
- **Blind Draw** (`src/games/draw`): your lines fade as you draw; a number says how many there are. Ten colours, undo, start again, or hand in a blank page as modern art. Then a wall of all the drawings to vote on, without your own, and the best drawn again with its artist.
- **Guess the Baby** (`src/games/baby`): the photo goes in from the lobby, the game's own page or the results, from the phone's photos or by photographing an old print. It arrives face down and turns over. Only its owner's phone is told it's theirs, and they play along.
- **The photos** are locked until their turn, sent from phone to phone only, and gone from every phone when the game ends, when someone leaves, when the night ends, and when a page that was closed in the middle is opened again.
- **Added:** the night's drawings are kept on each phone until the next night, shown after the games and on the last page, and can be shared one by one or all together. Pretend players draw things you can recognise.
- **Fixed on the way, for every game:** a move that arrived late could undo a newer one (a finished drawing, a changed answer). See "Messages can arrive late" in CONTEXT.

Checked on simulated phones: `npm run shots -- sketch`, `draw`, `baby`, `gallery`, `largetext`; `npm run sim -- drawing` (15 phones, a fifth of the messages lost and out of order: the same drawing everywhere, the word sent to nobody else), `baby-web`, and `pen` (slowed four times, nine movements in ten are on the paper within 40 ms). Never tried on a real phone: a finger on glass, Skia's ink, the camera and the photo picker, sharing.

## Notes from earlier tasks
*None yet.*
- From 04 (1 January 2027): the drawing is `session.ops`; send strokes with `act({ op, i })`. If the master's phone goes, the drawing carries on. `session.addBaby(pics.add(jpeg, true))` for a baby photo.
- From 06 (1 January 2027): `Lobby` is a card shown in the lobby and after a game without points: adding a baby photo goes there.
- From 07 (1 January 2027): Baby photos can use `pickPhoto('photos')` from `src/net/photo.ts` and `pics.add(base64, true)`, which locks it. `cutPhoto` gives a square of 256: a baby photo wants to be larger, so add a size to it.
- From 12 (1 January 2027): Baby Photo is a question with a picture and people to choose from: `Picture`, `People` and `Answers` in `src/ui/quiz` do all of it.
- From 13 (1 January 2027): Quiz pictures are noted in `qpics`, and `tidyPics()` lets go of those that no quiz here uses. If Baby Photo keeps pictures of its own, don’t add them there. To shrink one: `shrinkPhoto(photo)` in `src/net/photo.ts`, 720 wide and 62 KB at most.
- From 14 (1 January 2027): `useKeyboard()` says when the keyboard is up. Inside a room the page already shrinks to fit above it: give the drawing `flex: 1` and it will too. Test it with `keyboard(p, 308)` from `test/help/keyboard.mjs`.
- From 14 (1 January 2027): `content/words.js` has 350 words now. None has a part over 9 letters in either language, and a test checks it.
