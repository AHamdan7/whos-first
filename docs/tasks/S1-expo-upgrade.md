# S1 Expo Go has moved to a newer version

**State:** When it happens · **Needs:** 02 · **You own:** versions in `app/package.json`

## When
Expo Go on the owner's iPhone says "Project is incompatible with this version of Expo Go", or the number it shows is no longer 58. Likely in January 2027: version 59 was in testing in December. Expo Go only ever runs one version, and updates itself. **The family's website isn't affected.**

## Do
1. Ask the owner which number Expo Go shows (bottom of its home screen or settings). Use that one.
2. `npx expo install expo@^59 --fix`, then `npx expo-doctor`. Read Expo's upgrade notes for that version, from their GitHub if their site is blocked.
3. Look at these first: Skia (is the numbering fix in CONTEXT's traps still needed, and does its import still exist?), Reanimated and Worklets, `expo-audio`, `expo-sensors`, and the address `exposdk:59.0.0`.
4. `npm run check`, `npm run sim`, and `npm run shots` for one game of each group. Compare with the pictures from before.
5. Publish both ways. Keep the website on the old build until the new one has passed.
6. Update the version in `docs/CONTEXT.md` and DECISIONS D2.

## Done when
- [ ] The owner opens it in Expo Go again
- [ ] The website is unchanged for the family

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
- From 02 (1 January 2027): The version to check against is `apps/expo-go/package.json` on GitHub, branch `sdk-59`. The sender's version is in `tools/publish-go.mjs` (`EAS`). `runtimeVersion` follows the SDK by itself.
