# 02 Empty app in Expo Go and on the web

**State:** Done (1 January 2027) · **Needs:** nothing · **You own:** `app/` set-up files, `play/` · **The owner is needed once:** to paste an Expo access key into a secure form

## Goal
A nearly empty app that opens on the owner's iPhone in Expo Go and as a website, with version 1's rules inside it and their tests passing. And two commands that publish it.

## Already known
Tested on 1 January 2027; the working files are in `docs/reference/spike`:
- Expo 58.1.5, React 19.3.0, React Native 0.88.2, react-native-web 0.21.4, Skia 2.14.0, Reanimated 4.7.1, Worklets 0.13.3, Gesture Handler 3.3, planck 1.4, mqtt 5.14, `@noble/hashes`, `@noble/ciphers`, `@noble/curves`. Installs in half a minute.
- **Install now what later tasks need,** so chats working side by side never touch `package.json`: everything above, plus `expo-audio`, `expo-haptics`, `expo-sensors`, `expo-image`, `expo-image-picker`, `expo-image-manipulator`, `expo-linear-gradient`, `expo-crypto`, `expo-secure-store`, `expo-screen-orientation`, `expo-keep-awake`, `expo-clipboard`, `expo-camera`, `expo-sharing`, `expo-file-system`, `expo-document-picker`, `@react-native-async-storage/async-storage`, `react-native-svg`, `react-native-safe-area-context`, `react-native-view-shot`, and the plain JavaScript `fflate` and `qrcode-generator`. Check each is in Expo Go for SDK 58 before adding it, and note any that isn't.
- Version 1's rules bundle and run unchanged.
- On the web, Skia needs `LoadSkiaWeb({ locateFile })` before anything imports it, and `canvaskit.wasm` from `canvaskit-wasm/bin/full` (8 MB, 3.2 MB sent).

## Build
1. `app/` with TypeScript, strict. `app.config.ts`: portrait, light and dark automatic, web output `single`, base address `/whos-first/play`. Name from `docs/look/LOOK.md` if task 01 is done, otherwise "Game Night". Leave the Expo owner's name out of the file.
2. **No router.** The app is one place that changes with the room's state. A small `useScreen()` stack covers home, profile and rankings, with the phone's back gesture and button. Invite links are read from the address on the web, and pasted or scanned in Expo Go.
3. **Rules:** copy from `lamma/js` into `src/rules/`: `art avatars cards cloud-config content content2 games games2 i18n results room rules seats teams util votes`. Copy `lamma/tests/room.test.mjs` to `app/test/rules/` and point it at them. Version 1 stays where it is, untouched. `i18n.js` is only there until each game's words move to its own folder.
   - `quizfile.js` reads pictures and uses browser-only squeezing. Bring only `pack`, `unpack` and `picIds`, with `fflate`'s `deflateSync` and `inflateSync` (the same raw format, so old links still open). Files are task 13.
   - **Don't** bring `groups.js` or `midnight.js`: they're old screens. The New Year countdown isn't part of version 2 (D17).
   - **Then split, with no change in behaviour,** so later tasks don't share files: one file per game in `src/rules/games/<id>.js`, and one per list in `src/rules/content/` (names in CONTRACTS section 8). `games.js`, `games2.js` and `content.js` become lists that pass on the same names, so the 53 tests run unchanged. They prove the split.
   - Add a placeholder file for each new game: `charades forehead archery bowling golf hoops ramp cups bounce`.
   - Add a `feel()` that does nothing in `src/ui/feel.ts`, for task 09 to fill.
4. **`loadStage()`** in `src/stage/load.ts` and `load.web.ts`: gets Skia ready and returns when it can be imported. Include the numbering fix from CONTEXT's traps. On the web, `locateFile` must use the app's base address (`/whos-first/play/`), not `/` as in the reference; test it from the real folder.
5. **First screen:** the name, which copy this is (commit and date), a card game played by pretend players in text, and a button that loads the drawing engine and rolls a ball down a lane. It proves the whole chain. Later tasks replace it.
6. **`npm run check`, `publish:go`, `publish:web`, `shots`** as CONTRACTS section 7.
   - `publish:go`: `FOR_EXPO_GO=1 npx eas-cli update --channel expo-go --platform ios --message "…"`, and again with `--platform android`. With that flag the config must set `runtimeVersion` to the `sdkVersion` policy (`exposdk:58.0.0`), or Expo Go won't open it. It publishes committed code only. Print `exp://u.expo.dev/<project id>/group/<update group id>`.
   - `publish:web`: stop if there's anything uncommitted or `main` isn't up to date; export; replace `play/`; check for private things; commit; push; wait until the live copy matches. If the push is refused because another chat got there first: fetch, take theirs, build again. Three tries.
   - **Keep the previous build's numbered files for one more publish.** Someone with the page open would otherwise fail to load their next game.
   - **The check for private things** covers what's being committed and the built files. Refuse any 32-letter hex text whose SHA-256 is `family` in `cloud-config.js` (that's the family key), any private key block, and any known kind of token (GitHub, Expo, Google service account). Two long codes are public on purpose and allowed by exact match: `apiKey` and `family` in `cloud-config.js`. Test it with a made-up key and fingerprint.
7. **Publishing needs the network to allow `u.expo.dev`, and a key for `api.expo.dev`.** Propose an environment for this project with that host and ask for the key with the secure form, never in chat. The owner makes the key at expo.dev → Account settings → Access tokens. Put any word in `EXPO_TOKEN`; the real key is added on the way out. Create the Expo project with `eas init`.

## Done when
- [x] The owner opens the link in Expo Go and the ball rolls. Ask them to tell you, but carry on meanwhile
- [x] `https://ahamdan7.github.io/whos-first/play/` opens on a simulated phone: first screen in under 1 second, no errors, and still opens from a refresh
- [x] Version 1 at `/whos-first/lamma/` still works, and `lamma/` has no changes
- [x] All of version 1's rules tests pass in the new place
- [x] A fresh copy of the repository installs, checks and builds
- [x] `npm run check` takes under a minute

## Watch out
- If Expo Go on the phone says the project needs a newer version, do task S1 first.
- The website must not wait for Skia before showing something.

## What was built
- **Live:** https://ahamdan7.github.io/whos-first/play/ and, in Expo Go, the link each `publish:go` prints. First screen 0.3 s on a fast phone, 0.65 s on a slow one (20 Mb/s, simulated).
- `app/App.tsx` → `src/screens/First.tsx` (temporary) and `TryLane.tsx` with `src/stage/Lane.tsx` (temporary). `src/screens/useScreen.tsx` is the pile of places with every kind of "back".
- **Rules:** one file per game in `src/rules/games/`, one per list in `src/rules/content/`. Checked line by line against version 1: nothing lost. 14 games play; 9 new ones say `soon: true`, which keeps them out of `GAMES`.
- **Brought forward for task 03:** the owner's colours (`src/ui/theme/colours.js`), a small `useTheme()`, Figtree, and the logo (`src/ui/Logo.tsx`).
- **Commands:** `check` (2 s), `build`, `shots`, `publish:web`, `publish:go`, all in `app/tools/`. A page with an "Open in Expo Go" button: `play/go.html#<project>/<update>`.
- **Different from the plan:** no `FOR_EXPO_GO` switch, because nothing else is built from it; iPhone and Android go out together under one link; planck is held at 1.4.2, because newer ones ask for Node 24; `src/games/index.ts` is left to task 06.
- **Seen on the owner's iPhone** (their screen recording): opens in Expo Go and in Safari; the ball rolls in both, 120 pictures a second in Expo Go and 60 in Safari; a second visit to the lane isn't blank; going back works. In Safari the drawing engine took 2.4 s the first time, then nothing.
- **Not seen on a real phone:** the swipe from the left edge inside Expo Go, dark mode, and any Android.

## Notes from earlier tasks
- From 01: the app is called **Layali** (ليالي in Arabic). Use it for the app name and the web page title. The slug and addresses stay neutral; nothing called `lamma` in version 1 is renamed. The icon is `docs/look/icon.png`, with `icon-light.png` for phones set to light; the web page's small icon is `docs/look/logo.svg`.
