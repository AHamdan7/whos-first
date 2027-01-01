# 03 Shared design pieces

**State:** Done (1 January 2027) · **Needs:** 01, 02 · **You own:** `app/src/ui/`, `app/src/words/`

## Goal
Every button, card, list, face and message the app uses, once, in the chosen look. Later tasks build screens only from these, so they all match without rereading the design.

## Read as well
`docs/look/LOOK.md`. It decides everything visual.

## Build
1. **Theme:** `theme/palette.ts` (light and dark, same names), `tokens.ts` (space, radius, type, sizes), `motion.ts`, `fonts.ts` (Figtree 400, 500, 600, 700; the phone's own letters for Arabic, with letter spacing 0), and `useTheme()`. Follows the phone, or the person's choice: Automatic, Light, Dark.
2. **Words:** `useT()`, `en.ts`, `ar.ts`, and the language choice (from the phone at first). Arabic turns the layout round. On the phone, React Native's own right-to-left switch needs a restart, so flip with styles (`start` and `end`, row direction from `rtl`), which also works on the web.
3. **The pieces** in CONTRACTS section 3, with exactly those names. `moves` comes from task 09. Details that matter:
   - **`Now`** is the most important piece in the app. Same place, same height, every screen of every game. *Do*: lit, bold, a small tap you can feel when it first becomes your move. *Wait*: quiet, with who or how many we're waiting for. *Watch*: quiet, with an eye. Never more than 40 letters. Read aloud when it changes.
   - **`TopBar`**: game, round, a time bar that turns to numbers in the last 10 seconds.
   - **`Face`**: portrait or photo in a circle, 24 to 96. Initials until the picture arrives.
   - **`Btn`** gives a little when pressed, and can't be pressed twice by accident.
   - **`Peek`**: hold to see the other language for the text beside it.
4. **The bottom bar**: Rankings, the raised logo in the middle (Play), Profile. Only outside a room. A plain drawn version, no Skia, so it's there at once.
5. **A gallery page** (only in test copies) showing every piece in every state, light and dark, both languages.
6. **`portraits.ts`**, in the shape in CONTRACTS, with the six samples from task 01 as numbers 200 to 205. Task 08 makes the rest. `Face` falls back to initials on the person's colour for a number it doesn't know.
7. **Tests:** no colour or font size outside `theme/`, except `src/ui/portraits.ts` and a game's own `look.ts`; every readable pair of colours at least 4.5 to 1; `en` and `ar` have the same phrases; `Now` never over 40 letters.

## Done when
- [x] The gallery looks right at 320 and 390, light and dark, English and Arabic, and largest text
- [x] The tests above exist, and fail when you break the rule on purpose
- [x] Each piece has a one-line note on when to use it
- [x] The gallery opens on the web
- [ ] The gallery opens in Expo Go (published there; waiting for the owner to look)

## What was built
- **See it:** https://ahamdan7.github.io/whos-first/play/?gallery, or "See every piece" on the first page. `src/screens/Gallery.tsx` has every piece in every state; `Samples.tsx` has four rough screens (Home, waiting room, card game, Your lounge). Neither is in the first download, which is 237 KB.
- **Pieces:** one file each in `src/ui/`, all out through `src/ui/index.ts`, each with a note on when to use it. CONTRACTS section 3 has the list, with the extra ones.
- **Choices kept on the phone:** lounge, light and language (`src/ui/prefs.ts`), on top of `src/net/store.ts`, made early for task 04.
- **Words:** `src/words/en.ts`, `ar.ts`; a game keeps its own in `words.ts`. Arabic has its own forms for two, a few and many.
- **Room pictures** made again at full sharpness, 12 files in `assets/rooms/`. (Still to swap: the four oak and black `table` pictures are the softer ones from the owner's page, 585 wide.) An old slip that left tiny specks on the cloth is fixed (`tint.py`).
- **Tests:** `test/ui/` (colours and sizes, contrast in all 112 mixes, words, scores), each proved by breaking its rule on purpose. `test/shots/gallery.mjs` and `samples.mjs`: 357 checks on pretend phones at 320 and 390, both lights, both languages, largest text.
- **Different from the plan:** the turn-round card has whole arrows, because half ones looked like an N when tilted. "Done" green is deeper on light.
- **Not seen on a real phone yet:** any of it in Expo Go, VoiceOver, and any Android. The Arabic wasn't read over by anyone who speaks it at home: ask the owner.

## Notes from earlier tasks
- From 01: the name is **Layali**. Copy `docs/look/theme.js` in as the source of `theme/palette.ts`, with its contrast check as a test. `useTheme()` gives the colours for the person's **lounge** (table, wood, colour, card front, card back) **and** light or dark. Colours are never fixed at start-up: everything must change live.
- Also build, as pieces: **`RoomPicture`** (a view in the table colour with the see-through picture on top, `docs/look/LOOK.md`), **`LoungePicker`** (the rows of swatches, used by Settings), and `useLounge()` which keeps the choice on the phone.
- Show the gallery page in at least four lounges: Layali (what everyone starts with), Classic, Desert (the palest table) and Smoke.
- From 02 (1 January 2027): **Already there:** `src/ui/theme/colours.js` (the owner's `theme.js` as a module; only its contrast check is missing, make it a test), `theme/index.ts` with a small `useTheme()` that always gives the starting lounge, `theme/fonts.ts` (Figtree by font name, `font[600]`), and `src/ui/Logo.tsx` (`Mark`, `Name`). Build on these.
- From 02 (1 January 2027): **The first download may be 300 KB and is 205.** The build fails above that. Reanimated and Gesture Handler are 240 KB together, so the shared pieces can't import them: use React Native's own `Animated` or `Pressable` styles, or a `.web.tsx` beside the phone's version, as `src/ui/Edge.tsx` does.
- From 02 (1 January 2027): For the gallery page add a place to `Place` in `useScreen.tsx` and fetch it with `lazy()` in `App.tsx`, so the family never downloads it. Add `test/shots/gallery.mjs`; `npm run shots -- gallery` runs only that.
- From 02 (1 January 2027): A test called `something.test.mjs` anywhere in `test/` or `src/` is picked up by `npm run check`. It can import `.ts` files but not `.tsx`.
