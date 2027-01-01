# 28 Rehearsal

**State:** To do · **Needs:** 27 · **You own:** `docs/REHEARSAL.md`, fixes anywhere · **The owner is needed here**

## Goal
Fifteen minutes with real people on real phones. The owner has agreed to gather three or four relatives, with someone on Android and someone older.

## Prepare
1. Publish both ways. Check the live copy with simulated phones first, in a practice room with scores off.
2. **For the owner:** a message to send (WhatsApp, three lines, with the link), and a one-page plan:

| Minutes | Do | Watch for |
|---|---|---|
| 0 to 3 | Everyone joins from the message, no help | Where does anyone pause or ask? |
| 3 to 5 | Count Us In, one person watching | Do they find "I'll watch"? |
| 5 to 9 | Colour Clash | Do they know when it's their turn, without being told? |
| 9 to 11 | Forehead, both ways | Does tipping work on each phone? |
| 11 to 13 | Bowling | Is it smooth on the oldest phone? |
| 13 to 15 | The master goes to WhatsApp and back; someone takes a selfie | Does it recover? |

   Ask them not to explain anything. What people ask out loud is the finding.
3. Five selectable questions for the owner afterwards: what confused anyone, what looked wrong, what was slow, favourite, and ready or not.
4. Also for the owner alone: the sounds (Claude can't hear), and the phrases in Arabic from task 27.

## Then
Fix what came up, in order of how many people it hit. Anything that confused two people is a design fault, not theirs. If a game wasn't smooth on a real phone, simplify its drawing before anything else. Try again, with fewer people if needed.

## Done when
- [ ] The owner says it's ready
- [ ] Each finding is fixed, or listed with why not
- [ ] A date for the night is agreed

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
*None yet.*
- From 04 (1 January 2027): the first time real phones meet over the real public relays. Ask the owner to try two phones on different networks before inviting anyone.
- From 09 (1 January 2027): The owner checks the sounds by ear: loud enough on a call, and none annoying. All of them can be played at the bottom of `play/?gallery`.
- From 07 (1 January 2027): If the database still has its first rules, picture numbers of 15 and over are refused. The app then saves a small number, carries on, and tries again another day. To fix it for good the owner pastes the newest `lamma/firestore.rules` into Firebase: worth checking before the rehearsal.
- From 07 (1 January 2027): Ask one person to take a selfie on an iPhone and one on an Android.
- From 10 (1 January 2027): Cards: try "Last card!" and catching with real people. The 1.5 seconds before anyone can be caught is a guess.
- From 11 (1 January 2027): With 9 or more, the card game is a tournament of about 10 to 15 minutes. Try it with two tables of robots and real people before the night.
- From 13 (1 January 2027): To rehearse: somebody writes a quiz on their own phone beforehand, with a picture, and only joins on the night. Also try WhatsApp with a link, and with a file, on an iPhone and on an Android phone.
- From 14 (1 January 2027): With a real phone: Letter Rush and a clue in Secret Words with the keyboard open, in Safari and in Expo Go. The time and the box must both be in view.
- From 15 (1 January 2027): Try on real phones: drawing with a finger in the app and in a browser, rubbing out, the keyboard over the paper, adding a baby photo from the photos and by photographing a print, sharing a drawing to WhatsApp.
- From 17 (1 January 2027): **Forehead must be tried on a real iPhone and a real Android phone, in the app and on the website.** Choose On my forehead, allow motion when asked, hold it sideways at your forehead: it should count to three, and tipping down should say Right once, tipping up Passed once. Try it standing, walking, and lying on a sofa. If down and up are swapped on one kind of phone, it is one sign in `src/games/forehead/motion.web.ts` (website) or `motion.ts` (app).
- From 17 (1 January 2027): Charades: can the actor read the word from two metres?
- From 18 (1 January 2027): Who's First? needs real phones on real networks: put two phones side by side, tap both at once, and see that the gap shown is small (under about 0.05 seconds).
- From 19 (1 January 2027): **Sports on a real phone (from 19):** does Archery move smoothly in Expo Go and in Safari? Is a finger's width of sliding enough to aim? Does the first scene take long to come? Leave the app in the middle of a shot and come back. Play a second sport straight after the first: a blank scene there would be the old Expo Go fault (see `src/stage/load.ts`).
- From 20 (1 January 2027): **Bowling (from 20):** does a flick feel right on a real phone, and does a bent one curl? 300 to 2,500 points a second is taken as soft to hard. If everyone throws too hard or too soft, change `5.4` and `4.2` in `up()` in `src/games/bowling/World.ts`.
- From 21 (1 January 2027): **Mini Golf (from 21):** is a full pull too strong on a real phone? `FULL` in `src/games/golf/green.ts` is the hardest stroke, and the length of a full pull is in `move()` in `World.ts`. Are the three holes done in three minutes? If not, change `secs` in `src/rules/courses/golf.js`.
- From 25 (1 January 2027): Bounce: how far do real people get in two minutes? Beginners should reach 3 to 8. `pace()` in `src/rules/courses/bounce.js` is how fast everything turns.
- From 26 (1 January 2027): **For the owner, two minutes, once, and not urgent:** on a computer open console.firebase.google.com, choose the family's project, then Build, Firestore Database, and the tab Rules. Look for `av < 15`. If it says `av < 1000`, it's done already. If it says 15, change only that number to 1000 and press Publish. Until then pictures are saved as a small number and everything else works.
- From 26 (1 January 2027): Ask people to open `…/play/` a day before: their name, scores and quiz come over by themselves in the browser they used last time, and the phone fetches what it needs. Someone who used another browser, or a private window, starts fresh and signs in.
- From 26 (1 January 2027): On an iPhone, version 1's icon on the home screen keeps its own storage. Whoever has one should open the link in Safari, or sign in again.
- From 27 (1 January 2027): `docs/REHEARSAL.md` is ready to hand to the owner as it is. After any change to the Arabic, check its thirty phrases are still the ones in the app.
- From 27 (1 January 2027): First thing to ask when something is slow on a real phone: the menu's line about the connection ("3 of 3 lines open"). Less than 3 means a relay is blocked or down there; the night works with one.
- From 27 (1 January 2027): What only real phones can tell is listed in order in `docs/CHECK.md`.
