# 07 Profiles, photos and rankings

**State:** Done, 1 January 2027 · **Needs:** 05 · **You own:** `app/src/net/cloud.ts`, `app/src/net/pics.ts`, `app/src/screens/Profile*`, `Rankings*`, `Picture*`

## Goal
Everyone keeps their login, PIN and scores from version 1, can use a photo or selfie, and sees family rankings that are pleasant to look at.

## What to bring over
- `lamma/js/cloud.js`: sign-up and login with a name and a 4-digit PIN over Firebase's web addresses, saved scores, the family key and its fingerprint check. Settings in `cloud-config.js` (public on purpose), rules in `lamma/firestore.rules`.
- `lamma/js/results.js` and `app/src/rules/results.js`: how rankings are worked out. Points per game, at least 3 games, a mini game counts half.
- `lamma/js/pics.js`: shrinking, scrambling and sending pictures between phones.
- Screens to redo: `Login`, `Rankings`, `Profile` in `lamma/js/pages.js`.

## Build
1. **Login must give exactly the same answers as version 1**, or nobody can log in. The password is PBKDF2-SHA256, 60,000 rounds, of the PIN, with the id as salt; the id is the first 32 hex letters of SHA-256 of `<family key>|<name>`. Exactly (`cloud.js:39`):
   - The name is tidied first: `normalize('NFC')`, lower case, runs of spaces to one, trimmed.
   - The salt is the id **as text**, not as bytes. The result is 32 bytes, written as 64 hex letters.
   - The address is `p<id>@lamma.example`. **It must not change with the app's new name.**
   Use `@noble/hashes`, which gives the same results. It takes around 8 seconds in an app, once per phone: run it in pieces so the screen doesn't freeze, and show "Signing in". On the web use the browser's own, which is instant.
2. **The family link** works as before, and a phone that joins a room with someone who has the key gets it from them. In the app, keep the key in `expo-secure-store`.
3. **Pictures of people** (through `pics.ts` and `ph`, from task 04). Choose a portrait, take a selfie (front camera) or pick a photo. Move and zoom inside a circle. Saved at 256 by 256, 20 KB or less, with place and date information removed.
   - Kept on this phone. In a room it's sent, scrambled, to phones in that room, which keep it to show in rankings. **Never in Firebase, never on the website, never in this repository.** Say this under the button in one line: "Only your family's phones will have it."
   - Removing it removes it here, and the next time each phone is in a room with you.
   - A child's photo is an adult's choice: say "Ask a parent first" on the photo step.
4. **The first time someone opens version 2:** "New look, new picture". They choose; the old one is only a number and no longer used.
5. **Rankings:** top three large with their faces, then you, then a quiet "everyone, A to Z" with their best game, never numbered from the bottom. Switch between people, teams and places; this month, all time. Each game's record holder.
   "This month" is new: version 1 knows only all time and the last night (`people()` in `results.js`). The 3-game minimum is for the all-time average over all games, not for one game's list.
   The database takes `av` only as a whole number under 1000. The owner was asked to raise that from 15 and may not have: if saving a picture number is refused, carry on without it and say so in task 28's notes.
6. **Your profile:** your numbers, favourite game, titles won. Settings: language, appearance, sound, vibration, text size. Log out. Send the family link.
7. **A fake Firebase for tests.** Use the Firebase emulator, or a small stand-in that checks the same rules. **Never test on the real one.**

## Done when
- [x] The id and password for made-up names, PINs and family key match version 1's code exactly, Arabic names and double spaces included
- [x] Rankings read scores saved by version 1 (made-up ones, in the same form). Copying them across on a phone is task 26
- [x] No picture, name or key goes anywhere but a room's scrambled messages. Checked by recording all traffic
- [x] Rankings never show a last place
- [x] Works with no login at all, and with no signal

## What was built
- **Signing in** (`cloud.ts`, `derive.ts`, `SignIn.tsx`): choose your name from the family's list, then your old PIN; or "I'm new here". Checked against version 1's own code for eleven made-up names (Arabic, accents, double spaces, capitals): the same id and password every time. An app works the PIN out in small pieces, so the screen keeps moving.
- **The family link** works as in version 1 and leaves the address at once. A phone without it is told how to get it, can paste it, or gets it from anyone in the room who has it. In the app the key and the sign-in are in the phone's locked place.
- **Photos** (`PictureEdit.tsx`, `photo.ts`): a selfie or a photo, moved and zoomed in a circle (drag, pinch, or buttons). 256 by 256, under 20 KB, place and date removed. It goes only between phones in a room, which keep it for the rankings and drop it when it's changed or taken away.
- **Profile:** games, wins, points a game, what you play most and are best at, titles won, lounge, language, text size, sounds, signing out, sending the family link.
- **Rankings:** people, teams, places; this month or all time; top three, you, the best at each game, everyone A to Z. Tap someone for their numbers.
- **Scores** are kept after every game, and saved for the family by any signed-in phone. "Save my scores" is on the last screen of the night.
- **Extra:** text size; titles won; a line in the other alphabet no longer turns words round; holding or dragging no longer selects text on the website.
- **Checks:** `test/net/cloud.test.mjs`, `test/ui/standings.test.mjs`, `test/sim/family-web.mjs` (everything that leaves a phone is written down and searched for the key, names, photos and PINs), `test/shots/profile.mjs`.
- **Not checked:** the camera and photo list on a real phone, and the real database (on purpose).

## Notes from earlier tasks
- From 01: Settings gets a first row, **Your lounge**: ready-made lounges, table, wood, colour, card fronts, card backs, and light (like my phone, dark, light), with a small live picture on top. As on the Settings screen of `docs/look/page/`. Uses `LoungePicker` from task 03. Under it: "This only changes your phone."
- From 03 (1 January 2027): the whole of **Your lounge** is one piece, `<LoungePicker />`. Settings only needs a page round it.
- From 03 (1 January 2027): light and language are `useLounge().setLight` and `setLang`.
- From 04 (1 January 2027): `pics.add(base64)` keeps a photo and gives its id: put that in `me.ph` and call `session.update()`. It goes round by itself. 100 KB is the most it takes; aim for 20.
- From 04 (1 January 2027): the family key's hooks (`room.fam`, `onFam`, message `fam`) are as in version 1.
- From 05 (1 January 2027): `MeForm.tsx` is the name and picture, used at the door, in the room's menu and in the profile. Add the selfie and the photo there. `Profile.tsx` is plain: fill it.
- From 05 (1 January 2027): After `setMe()` in a room, call `session.update(me())`.
- From 06 (1 January 2027): `Final.tsx` has room for "Save my scores" under the titles. `Results.tsx` is where a game's points could be saved: `S.last` has `gain` and `in`, `S.night` every game so far.
