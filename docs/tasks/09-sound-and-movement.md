# 09 Sound, touch and movement

**State:** Done, 1 January 2027 · **Needs:** 02 · **You own:** `app/src/ui/feel.ts`, `app/src/ui/moves/`, `app/assets/sounds/`, `app/tools/sounds/`

## Goal
The small sounds, taps you can feel, and movements that make the difference between a web page and a game.

## Build
1. **Sounds**, made by code in `tools/sounds/` so there's no licence to worry about: soft, woody and warm, never beeps or arcade noise. The names are in CONTRACTS section 4. Three or four variations of `deal`, `flip`, `hit` and `cup`, picked in turn, so they don't sound like a machine. Under 0.6 seconds, except `win` (2 seconds) and `roll` (loops while the ball moves). All together under 400 KB.
2. **`feel(name)`** with `expo-audio` and `expo-haptics`. Sounds are ready before the first use. On the web, unlocked by the first tap; vibration only where the browser has it.
3. **People are on a call.** Quiet by default (about a third). Never stop or duck the call's sound: set the audio mode to mix with others, and respect the silent switch. **Only the person whose action it is hears most sounds**; `win` and `turn` are for the person concerned. Otherwise 15 phones echo down the call.
4. **Movements** used by several games, as small components on Reanimated:
   - `Fly`: something moves from one place on the screen to another along a slight curve, turning as it goes. Used for cards, points and reactions.
   - `Flip`: a card or tile turns over.
   - `Count`: a number climbing to its new value.
   - `Arrive`: a few things coming in one after another (once, never in recycled lists).
   - `Nudge`: a tiny sideways move for "not that one".
   - `Burst`: a short, tasteful celebration in the chosen look. Not party confetti in ten colours.
5. All of them become a fade or nothing with Reduce Motion.
6. Add a page to the gallery to play each one (task 03's; if it isn't there yet, a page of its own). Task 06 and every game use these, so this task comes before 06. If `src/ui/theme/motion.ts` isn't there yet, keep times in one place and let 03 take them over.

## Done when
- [x] Each sound checked by its shape and loudness: no clicks at the ends, all at a matching level
- [x] 60 cards flying at once in the browser slowed 4 times still moves smoothly (median under 20 ms a frame)
- [x] Sound off means silent, everywhere
- [x] On the owner's list of things to check by ear at the end: say so in task 28's notes, since Claude can't hear

## What was built
- `tools/sounds/make.mjs` makes 24 files (383 KB) in `assets/sounds` from sums. `src/ui/sounds.ts` lists them.
- `feel(name)`, `prepare(names?)` (a room does it by itself) and `rolling()`, which gives back how to stop it. On a phone: expo-audio and haptics, mixed with the call, silent switch respected. In a browser: its own audio, from the first touch.
- Two settings, `sound` and `buzz`, in `Hear` (profile and the room's menu).
- `src/ui/moves`: `Fly`, `Flip`, `Count`, `Arrive`, `Nudge`, `Burst`, all made of `Keys` (a few moments, once). Reanimated on a phone, the browser's own animation on the web, so Reanimated is never downloaded there.
- In the app the page follows the finger when you swipe back (`Edge.tsx`). Not seen on a real phone.
- Everything is at the bottom of the gallery. `npm run shots -- moves` tries it all. Claude can't hear: the sounds need the owner's ear (in 28).

## Notes from earlier tasks
- From 02 (1 January 2027): `src/ui/feel.ts` has the type with every name in CONTRACTS, and does nothing. Home can't import Reanimated (see 03's notes on the 300 KB limit), so nothing in `moves` may be used there unless it has a `.web.tsx` without it.
- From 02 (1 January 2027): going back is a hard cut in Expo Go, and next to Safari, where the page slides with your finger, it looks abrupt. In `src/ui/Edge.tsx` let the page follow the finger and slide away, and slide the same way for the button on the screen. The swipe itself hasn't been tried on a real phone.
- From 03 (1 January 2027): `src/ui/theme/motion.ts` has the times and the spring, and `useCalm()` is true when someone asked for less movement. `Press` calls `feel('tap')`, and `Now` calls `feel('turn')` when it becomes your move. Don't add them again.
- From 03 (1 January 2027): `Ease` (fade, slide, shrink) has a phone and a browser version and costs nothing to download. Use it before reaching for `moves`. Add your movements to the gallery.
- From 05 (1 January 2027): `RoomPeople` already drops a new face in with `Ease`, and calls `feel('pick')` when someone arrives.
