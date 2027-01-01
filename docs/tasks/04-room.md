# 04 Room and connection

**State:** Done (1 January 2027) · **Needs:** 02 · **You own:** `app/src/net/`, `app/src/rules/room.js`, `app/test/sim/`

## Goal
Phones in the app and on the website find each other, stay together through bad signal, and recover when the master's phone goes away. Everything CONTRACTS section 6 promises.

## What to bring over
From `lamma/js`: `net.js` (`Link`: three relays at once, repeats dropped, messages scrambled) and `session.js` (`Session`: create, join, act with repeats until received, private notes, ink, pictures, heartbeat, take-over, practice players). They work and are well tested; keep their behaviour. They must lose `localStorage`, `crypto.subtle`, `window`, `document`. `session.js` also imports `midnight.js`; leave that out (D17). Bring `pics.js` too, as `src/net/pics.ts`: it sends quiz and baby pictures, and task 07 will send photos through it.

## Change
1. **Storage:** `store.get/set` stays instant to read: load AsyncStorage into memory at start. Names are saved with `gn2-` in front, never `lamma-`: both versions share one web address, and sharing names would overwrite version 1's rooms and scores. Task 26 copies the old ones across.
2. **A new lock.** Version 1 made its key from the six-digit code, which takes about 17 seconds in an app, and six digits are easy to guess. Instead:
   - Each room has a random 32-byte **room key**. Everything is scrambled with it (AES-GCM, `@noble/ciphers`; 4 KB takes about 2.4 ms in a phone-like test).
   - **Links and QR codes** carry the key after the `#`, so it never reaches a web server: `…/play/#123456.<43 letters, base64url>`. Joining is immediate. Tasks 05 and 26 rely on this form.
   - **Typed codes** open a door: the newcomer sends a fresh public key (X25519, `@noble/curves`, about 3 ms) to a topic made from the code; a phone in the room answers with the room key, sealed for that newcomer only. The master answers, or after 3 seconds any other phone. The newcomer asks again every second; **no answer in 8 seconds means there's no such room**, if at least one relay is connected. If none is, say there's no signal instead.
   - Six wrong codes in a row from one phone: wait 30 seconds.
   - Write down plainly in DECISIONS what this protects against and what it doesn't: someone who watches the public relays and tries every code could knock on a door and be let in as a guest, as in version 1. So the room always shows who has just come in, the master can remove them, and **once the master locks the room, nobody answers the door** (links with the key still let family back in). For this family's game that's acceptable; say so.
   - New topic names (`/2/`), so version 1 and 2 never mix.
3. **Coming and going** (this is new for an app):
   - Leaving the app: tell the room "back soon" at once, so nobody waits 16 seconds.
   - Coming back: reconnect, ask for the newest state, and show "Catching up" for no more than 2 seconds.
   - **If the master leaves:** after 8 seconds in a game the phone that has been steadiest takes over by itself, with the game going on. Version 1 dropped the unfinished game. To carry on, someone else needs the whole game, hidden cards included, but no phone may hold other people's secrets (D18). So split it. When a game starts, the master picks two steady phones: one gets a fresh key, the other gets a **copy of the whole game, locked with that key, after every change, at most once a second**. Don't wait for the step to change: in sports and at two card tables, a step lasts minutes. Neither phone can read anything alone. On taking over, the one with the copy asks the one with the key, which gives it only if it has heard nothing from the master for 8 seconds either. Pick again with a new key when either leaves. If both are gone, fall back to version 1's way: scores are kept and the unfinished game ends.
   - When the old master returns they join as a player, and can take the crown back from the menu.
   - Keep the screen on in a room (`expo-keep-awake`).
4. **One clock.** Version 1 matches clocks only during Who's First?. Now every game uses `now()`, so match all the time: a few quick tries on joining and on coming back, then every 20 seconds. Within about 30 ms.
5. **The list of people** (`join` in `room.js`): take `av` from 200 to 239 and `ph`, a photo's id or nothing. Version 1's `join` swaps anything else for a random one. Two people can't have the same `av`.
6. **Reactions:** `session.react(k)`, straight to all phones, not kept, at most one a second each.
7. **`status`**: on, weak (one relay of three, or slow replies), off. The top bar shows it quietly.
8. **Simulated phones:** `npm run sim`. There are no real screens yet, so add a bare test page (who's here, whose turn, a button to act). In test copies only, `globalThis.gn` gives the session, so tests drive phones directly rather than by pressing buttons, which change. Start from `docs/reference/sim`. A private relay on this machine, up to 15 browser pages, lost and late messages, all at once. Publish helpers: `host()`, `join(name)`, `step()`, `drop(phone, seconds)`, `lose(percent)`. Later tasks write their tests with these.
9. Also test the app's version of this code without a browser: run `Link` in node with the same packages.

## Done when
- [x] Two simulated phones, one by link and one by code, are in a room in under 2 seconds (0.2 s on this machine's relay)
- [x] 15 phones with 20% of messages lost: everyone has the right state within 3 seconds of each change (usually 0.2 s)
- [x] The master disappears in the middle of a card game: someone takes over within 10 seconds (7.7), with every hand, score and turn as it was. The same in a game whose step lasts three minutes
- [x] The old master comes back and nothing splits into two rooms
- [x] Nothing readable on the relay: no names, no codes
- [x] No phone can read someone else's private note, or the locked copy, with what it has received
- [ ] Tried from Expo Go with the website in the same room: needs screens, so after task 05

## What was built
- `src/net`: `relay.ts` (our own small connection to the relays, in place of a 100 KB library), `lock.ts`, `clock.ts`, `session.ts`, `spare.ts` (the split copy), `pics.ts`, `life.ts` (leaving the app, screen stays on), `types.ts`. `room.js` has `parts()` and `carry()`.
- **The real public relays can't be reached from Claude's computer** (it doesn't let this kind of connection through). Instead it was tested on the same programs they run, Mosquitto and HiveMQ, started here: everything arrived, up to 70 KB. `node test/net/online.mjs` tries the real ones from a computer that can. First real try: the owner's phone.
- A locked room only closes the door to people with just the code. Someone the master sent out stays out until let back.
- Between games nobody takes over by themselves: after 45 seconds `quiet` is 2, and a screen can offer it. The master is probably in WhatsApp.
- With only two people in a game there's nobody to split the copy with: the scores are kept and the game ends.
- No New Year countdown (D17), and no big-screen mode: a tablet can join as a player and watch.

## Notes from earlier tasks
- From 02 (1 January 2027): `src/net/invite.ts` already finds `#123456.<43 letters>` in an address or a pasted message, with tests. `src/rules/room.js` is version 1's, unchanged.
- From 02 (1 January 2027): `npm run sim` isn't in `package.json` yet: add that one line. Don't call its files `.test.mjs`, or `npm run check` will run them. `tools/lib.mjs` has `serve()` (the website as GitHub serves it) and `tools/browser.mjs` has `phone()` (a pretend phone that collects errors).
- From 02 (1 January 2027): mqtt and noble must not make the first download pass 300 KB (it's 205). If they do, fetch the connection when someone taps Start or Join.
- From 03 (1 January 2027): `src/net/store.ts` (and `store.web.ts`) are made, as CONTRACTS says: wait for `store.ready` once, then `get` is instant. `App.tsx` already waits for it. The names `lounge`, `light` and `lang` are taken.
- From 03 (1 January 2027): when `pics.ts` exists, call `photosFrom({ get, hear })` from `src/ui/photos.ts` once at the start. Every `Face` with a `ph` then shows the photo when it arrives, and the portrait or first letter until then.
- From 03 (1 January 2027): `TopBar` takes the room's clock: `clock={{ end, dur, paused, left }}` and `now={() => your shared time}`.
