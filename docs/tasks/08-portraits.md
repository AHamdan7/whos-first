# 08 New portraits

**State:** Done, 1 January 2027 · **Needs:** 01, 02 · **You own:** `app/assets/portraits/`, `app/src/ui/portraits.ts`, `app/tools/portraits/`

## Goal
Forty portraits that an adult is happy to be and a child still finds fun, to replace the 100 cartoons. Grown-up, warm, and clearly one family of drawings.

## Read as well
`docs/look/LOOK.md` and the six sample portraits chosen in task 01. Follow them.

## Make
Five sets of eight:
1. **People:** varied ages, skin tones, hair, glasses, beards, headscarves, hats. Nobody a caricature. Not based on any real person.
2. **Animals**, as calm portraits: falcon, cat, fox, horse, owl, tortoise, lion, gazelle.
3. **From home:** cedar, coffee pot, oud, pomegranate, lantern, backgammon piece, olive branch, paper kite. Nothing religious used as a game piece.
4. **Night sky and sea:** moon, comet, lighthouse, boat, wave, planet, telescope, whale.
5. **Play:** dice, chess knight, vinyl record, camera, football, teapot, bicycle, old radio.

Each reads well at 24 points and looks beautiful at 96. Each has its own background colour, so people can be told apart at a glance; those colours are also used for their seat and score. Check neighbours can be told apart by someone who is colour blind.

## How
Draw them as SVG in code, with shared lighting and line rules in `tools/portraits/`, and export WebP at 288 wide (15 KB or less each). Give each a name in English and Arabic for screen readers and for the picker.

`portraits.ts`: `{ n, key, set, en, ar, color, src }[]`. `n` is the portrait's **number, 200 to 239**, and never changes once used: the room, the scores database and version 1 all need a whole number. `key` is a word for people (`'falcon'`). Task 03 may have made this file with 01's six samples as 200 to 205: keep those numbers. In a room, two people can't have the same one: offer the nearest free one in the same set.

## Done when
- [x] All forty on one sheet, light and dark, at 24, 44 and 96. Look at it critically, redo the weakest eight, look again
- [x] Would a 60-year-old and a 10-year-old both find one they like? If not, change the set
- [x] All forty together under 600 KB

## What was built
- **Forty portraits:** eight people (the six the owner approved, untouched, plus a girl with two puffs of hair and a man in a flat cap), eight animals, eight things from home, eight of sky and sea, eight to play with. All drawn in code in `app/tools/portraits/`, all with light from the upper left and one shade. 235 KB together; the largest is under 15 KB.
- **Looked at** at 96, 44 and 24, on black, cream, green, sand and charcoal, and as someone with the commonest colour blindness sees them. Redone after the first look: the cedar (it looked like a Christmas tree), the olive branch (lost when small), the girl (too much of a cartoon), the cap's background (too close to the falcon's).
- **Choosing:** three to begin with, each from a different set; "More pictures" opens all forty in groups, and folds away once one is picked. If someone has yours already, you get the nearest free one in the same set.
- **Check:** `test/ui/portraits.test.mjs`.

## Notes from earlier tasks
- From 01: the app is **Layali**, and the owner kept the six sample portraits as they are. They are in `docs/look/source/portraits.js`. They sit on any table colour, so check all forty on the green, sand and charcoal cloths too.
- From 03 (1 January 2027): `src/ui/portraits.ts` has 200 to 205 and the pictures are in `assets/portraits/`, 288 wide, 3 to 5 KB each. Add 206 to 239 the same way. `color` is also the ring and what's behind the first letter, so white must be readable on it (a test checks): where a picture's own background is paler, give a deeper colour.
- From 07 (1 January 2027): Everyone who signs in with a version 1 profile is shown "New look, new picture" with all the portraits at once (`MeForm look`). With 40 it's a long list: check it scrolls well in a sheet, and consider groups.
