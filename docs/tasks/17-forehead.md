# 17 Forehead

**State:** Done, 1 January 2027 · **Needs:** 06 · **You own:** `app/src/games/forehead/`, `app/src/rules/games/forehead.js`, `app/src/rules/content/forehead.js`

## Goal
The reverse of charades: everyone knows the word except you, and they give you clues until you get it. Two ways to hold it, because some of the family are together and some are on the call.

## How it plays
A turn is 60 seconds, as many words as you can. At the start of each turn the guesser chooses, and it remembers:

- **On my forehead.** Their phone turns sideways and shows the word huge, facing out, for the people in the room. **Tip it down for right, tip it up to pass.** Everyone on the call sees the word on their own phone, so they can shout clues too.
- **On the call.** Their phone shows only the time, the score and "They're giving you clues". Everyone else sees the word. One of them, the **helper**, has two big buttons: **Right** and **Pass**.

The helper is anyone playing except the guesser, a different person each turn; in teams, someone from another team. The app doesn't know who shares a house, so there's a quiet "Not me" that passes it to the next person, and if the helper's phone goes away it passes by itself.

Clues: anything but the word itself, or saying it in the other language.

After the turn: the words, right and passed, and the points. 1 a word for the guesser; in teams, for the team. Everyone guesses once. With more than 8, "half of us tonight", as in charades.

## Details that decide whether it works
- **Tipping:** use `expo-sensors` (DeviceMotion). Work from gravity, not angles: with the phone sideways at the forehead, the screen's own direction is level. More than 45° down is right, more than 45° up is a pass. It must come back to within 20° of level before the next word, so one tip is never two. Screen green or grey, a sound, and something you can feel, for half a second.
- Start with "Put it on your forehead" and a 3-second count that only starts once the phone is upright and still.
- On an iPhone website, motion needs permission from a tap: ask on the Ready button. If refused or missing, tap the left or right half of the screen instead, and say so.
- Turning sideways: in the app, `expo-screen-orientation`; on the web, draw the page turned by 90°, whichever way the phone is held.
- **Who gets the word.** Never put it in `view()`, which goes to everyone. Use `secret()` for players, and `peek()` for watchers, so they can enjoy it too. In *On the call*, `secret()` gives the guesser nothing, so their phone **never receives** it. In *On my forehead* it gives it to everybody, guesser included.
- At `ready`, the guesser sends `{ mode: 'head' | 'call' }`, then `{ go: 1 }`. `view` has `mode`, `who` (guesser), `helper`, `n` (the word's number), `right`, `passed`; the words themselves only at `sum`.
- Steps: `ready`, `go`, `sum`. The phone that decides (guesser's tilt or helper's tap) sends `{right: n}` or `{pass: n}` with the word's number, so a repeat or late message can't count twice.
- `bot()`: right or pass every 4 to 9 seconds.

## Words
`content/forehead.js`: at least 300, `{ en, ar, kind, level, only? }`. Things that are fun to describe: people, food, animals, places, jobs, things in a house, films and shows everyone knows. Each in English and Arabic; `only: 'en'` or `'ar'` for the few that work in one language. Well-known people only, nobody political or religious. Nothing rude.

## Done when
- [x] Passes `npm run shots`, sideways screens included
- [x] Tipping is tested with recorded movements: a slow tip, a fast one, a shaky hand, walking about, lying on a sofa. No doubles, no missed tips
- [x] On the call: the guesser's phone never gets the word. Checked by recording its messages
- [x] Without motion permission it can still be played
- [x] A line in task 28's notes: this one must be tried on a real iPhone and a real Android, in the app and on the website

## What was built
- **Forehead** (`src/games/forehead`): 345 words. The guesser chooses *On the call* or *On my forehead*, and their phone remembers which.
- **On the call:** the guesser's phone is never sent the word. Everyone else sees it, and one of them, the helper, has Right and Pass, "take back the last one" and "Not me". Whoever has helped least is asked first, in teams from another team. If the helper's phone goes away, somebody else gets the buttons.
- **On my forehead:** `Head.tsx` fills the screen, sideways, whichever way the phone is turned. It draws itself turned in the app as well as on the website, instead of using `expo-screen-orientation`: one way that works the same everywhere. It counts to three once the phone is sideways, upright and still.
- **Tipping** is in `src/rules/tilt.js`, which knows nothing of screens, from gravity alone. "Level" is however this person held it during the count, so lying back on a sofa works. `motion.ts` and `motion.web.ts` read the phone; an iPhone and an Android phone say opposite things in a browser, and that's put right there.
- **No tipping** (refused, or a phone without it): the left and right half of the screen are buttons.

Checked on simulated phones: tipping with made-up movements (slow, fast, shaky, walking, on a sofa, slow phones, phones that stop for a moment), and through the whole page in a browser with a phone that's really "tipped"; `npm run shots -- forehead`, `largetext`; `npm run sim -- acting`. **Never tried on a real phone: this is the game that needs it most** (see task 28).

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/forehead.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 15 (1 January 2027): `photo.ts` and `photo.web.ts` show how to ask for something a phone may refuse, and what to say when it does.
