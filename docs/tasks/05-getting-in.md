# 05 Getting in, and the lobby

**State:** Done, 1 January 2027 · **Needs:** 03, 04 · **You own:** `app/src/screens/Home*`, `Join*`, `Me*`, `Lobby*`

## Goal
Anyone, of any age, gets from a WhatsApp message to sitting in the room in two taps, and can always tell that it worked.

## What went wrong last time
Joining was the easiest part but could be a lot clearer. The lobby mixed inviting, test switches, teams, clocks and choosing a game.

## Build
1. **From a link** (most people): straight to "Join *(master's name)*'s game night". One screen: your picture, your name, **Join**. If this phone has been here before, it's filled in: one tap.
2. **From home:** two things only. **Join a game** (main) and **Host a night** (quiet). Under them, if there's a room from the last 6 hours: "Back to the room".
   - Join: six big boxes, the number keyboard, joins by itself at the sixth digit. Below: "Scan the code" (camera, in the app) and "Paste the link".
   - Say what's wrong in plain words: "No room with that code. Check with whoever sent it." Never a dead end.
3. **Who are you:** name (16 letters) and a picture. Three portraits offered, "More", "Take a selfie", "Choose a photo" (task 07 does the picking; until then, leave those two out and offer the portraits that exist). No login here.
4. **You're in.** A clear moment: your face drops into the room with everyone's, "You're in. *(Master)* will start the game." So nobody asks "did it work?".
5. **The lobby, for players:** who's here, what the master is doing ("Choosing a game"), and hearts on games they'd like. Plus at most one quiet line from a game that wants something beforehand (`Lobby` in CONTRACTS section 2), such as "Add a baby photo". Nothing else.
6. **The lobby, for the master:** who's here; **Invite** (WhatsApp, QR, copy, and the code in big digits to read aloud); **Choose a game** (main). Everything else is in a menu: teams, practice, test run, pace, lock the room, remove someone, give away the crown, end the night.
7. **Teams** as in version 1 (`teams.js`; screens in `lamma/js/groups.js`): one for each city or house, each split as needed. In its own sheet. Players pick with one tap.
8. **Getting back:** closing the app, a call, or a refresh brings you back to your seat without asking anything.
9. Loading the drawing engine starts here, quietly, once the person is in (`loadStage()`).
10. The invite message, in the sender's language, 3 lines: what it is, the link, the code.

## Done when
- [x] From link to lobby: 2 taps new, 1 tap returning. Counted in a test
- [x] Everything on these screens is usable with one thumb at 320 wide and with the largest text
- [x] Wrong code, room ended, room full, no signal, name taken: each has its own message and a way on
- [x] A player's lobby has at most three things to look at
- [x] 15 people fit without scrolling at 390

## What was built
- `Home.tsx` (in the first download) → `useScreen().go('inside', ask)`. `Inside.tsx` is everything from the door on: `JoinCode`, `JoinDoor`, `JoinScan` (app only), `JoinTrouble`, then the room itself. `Profile.tsx` has the plain profile and the empty rankings.
- In the room: `Lobby.tsx`, `RoomPeople` (the grid), `RoomLine` (trouble with the connection, one line, shown only when there is some), and `RoomSheets` (the menu and everything it opens, for the lobby and for games).
- `src/net/me.ts` is who I am (`me()`, `setMe()`, `useMe()`), and `src/net/before.ts` the room we were in.
- Going in: `session.look()` shows whose night it is before sitting down, `session.sit()` joins. A refresh or a closed app within 30 minutes goes straight back to the seat; after that Home offers it.
- "Back" in a room never leaves: `holdBack` asks. After leaving, the invite is out of the address.
- Added: "Play on your own", `session.pretend(n)` (pretend players in a real room; nothing counts while they're there), Arabic digits in the code, and "someone here is called that too".
- Differs: hearts on games come with the shelf (06). Selfie and photo come in 07. The scanner was not tried on a real phone.

## Notes from earlier tasks
- From 01: the name is **Layali**; use it in the invite message and on Home. Home has the room picture at the top (LOOK.md, `room`). Waiting-room layout as in the Waiting room screen of `docs/look/page/`.
- From 02 (1 January 2027): `First.tsx`, `pretend.ts`, and the `lane` place are only a proof. Delete them, with `test/shots/first.mjs`, when Home is there. Keep `test/shots` checks for refresh, "back" and `go.html`.
- From 02 (1 January 2027): `useScreen()` gives `at`, `go(place)`, `back()`, `canBack`. In a browser each `go` is a step in the browser's own history, so the phone's back button works. Everything after `#` is left alone.
- From 02 (1 January 2027): `public/index.html` shows the logo before the app arrives, in the starting colours.
- From 03 (1 January 2027): rough versions of Home and the waiting room are in `src/screens/Samples.tsx`: start from them, then delete `Samples.tsx` if nothing uses it. Keep `Gallery.tsx`, and move the way into it somewhere only test copies show.
- From 03 (1 January 2027): `BottomBar` goes in `Screen`'s `bar`. `RoomPicture what="room"` goes in `behind`. On a phone shorter than 700 keep the picture under 42% of the height, or the greeting lands on it.
- From 03 (1 January 2027): `Sheet` adds a step to the browser's history, so "back" closes it. If you open something of your own over a page, use `closesFirst()` from `src/ui/back.ts` the same way.
- From 03 (1 January 2027): language starts as the phone's. `setLang()` is in `src/words`.
- From 04 (1 January 2027): `session` and everything it can do are in CONTRACTS section 6. `me` must be in `store` under `me`, with an id that never changes (`uid()` from `rules/util.js`).
- From 04 (1 January 2027): fetch `src/net` with `import()` as soon as the first screen is drawn, so Start and Join are instant. `App.tsx` already fetches it on test copies.
- From 04 (1 January 2027): by link, nobody gives up by itself: if `joined` isn't true after 8 seconds, say that nobody's answering and the host may need to open the app, and keep trying.
- From 04 (1 January 2027): each trouble needs its own words: none, signal, full, out, ended, wait (with `waitFor`), twin.
