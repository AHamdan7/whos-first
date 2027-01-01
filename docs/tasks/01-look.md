# 01 Name, logo and look

**State:** Doing (1 January 2027). The owner chose Evening lounge and Layali, and asked for improvements, changeable colours and more logo ideas. All made; waiting for the final logo and the lounge everyone starts with. Then: put both in `LOOK.md`, run `source/final_logo.js`, mark this Done · **Needs:** nothing · **You own:** `docs/look/` · **The owner is needed at the end**

## Goal
The owner picks a name, a logo and a look from real pictures, before any screen is built. This is one of only two stops, so it must settle everything about how the app feels.

## What the owner said
Version 1 looked too childish. Make it classy, in the style of their other apps. Light and dark versions. A new name and logo: show a mix. Card table like Plato's Ocho, "but better": your cards at the bottom, the others around a hexagon.

Their other apps, in short: near-black graphite ground `#0A0A0B` with surfaces `#161618` and `#1F1F22`; text `#F5F5F7`, quieter `#A6A6AF`; light mode on warm or cool white with near-black text `#141417`. Figtree, 15-point body, bold 28 to 40 for the one big thing. One white button a screen (near-black in light). Corners 12 to 20. Green only means done. A soft coloured glow at the top of a page. A floating bar at the bottom with the logo raised in its middle. Movement of 150 to 300 ms. If the owner's other app projects are open to you, look at their theme folders and design pictures; if not, this paragraph is enough.

## Make
One web page, opened on a phone, with:
1. **Six names**, two each: an Arabic word that's easy in English, a short made-up name, one about game night. For each: how it's said, why, and a quick search for well-known apps or games already using it (search the name only, nothing about the family). Mark clashes. Recommend one.
2. **Three logos** for the recommended name, and one each for the two runners-up. Each at full size, as an app icon, and in the bottom bar, on dark and light. Drawn as SVG.
3. **Three looks.** Each shows the same five screens at 390 wide, light and dark:
   - Home (join, host, the bar)
   - Lobby with 8 people, mixed portraits and photos
   - **Card table with 6 players**: you at the bottom with a fan of 9 cards, five others around the table with their card backs, whose turn it is, which way play is going
   - A quiz question
   - Bowling, mid-throw

   The three must really differ in material and light, not only in colour. For example: *Evening lounge* (graphite, deep green felt, brass light); *Gallery* (flat, lots of space, one strong colour a game); *Night garden* (deep blue, warm lanterns, soft depth). Recommend one.
4. **Six sample portraits** in the recommended look, showing the grown-up style task 08 will follow.

Let the page switch look and light or dark with one tap. Make the card table move: deal, play a card, turn passes.

## Rules
- Nothing copied from Plato, Uno or any other app: not their card faces, colours in the same arrangement, logo shapes or artwork. Use them only to judge quality and layout.
- No real family names or photos. Use made-up names.
- Check every text colour against its ground: 4.5 to 1.

## Then ask the owner
Which name? Which logo? Which look? Anything to change? Use selectable answers, with your recommendation first. Then save the result in `docs/look/`:
- `LOOK.md`: the chosen name, and the values for light and dark (colours, type, corners, spacing, shadows, movement), and how to light a game scene in each
- `logo.svg`, `icon.png` (1024), and the chosen pictures as small JPEGs

## Done when
- [ ] The owner has chosen all three, in their own words
- [x] LOOK.md is complete enough that task 03 needs no design decisions
- [x] The chosen name is written into DECISIONS, and a line in tasks 02, 03, 05 and 08 (also 07, 10 and 20, for the lounge settings)

## What was built
**Round one:** three looks, six names, five logos. The owner chose Evening lounge, Layali and Six seats, with this note: "let's firstly optimise them, also on top of that, have multiple lounge themes that can be changed in settings such as table colour, general theme colour, amongst other things that can make it personalised, also for the logo think of a few ideas but locking in layali".

**Round two:**
- The room redone: a floor and a rug under the table, a pool of lamp light on the cloth, satin wood in place of glossy, calmer bowling lane.
- **Your lounge**, in Settings: 8 ready-made lounges, or your own mix of 8 tables, 3 woods, 7 colours, 3 card fronts and 4 backs, light or dark. Only on your own phone. Colours come from `docs/look/theme.js`, checked for contrast in all 112 mixes.
- One see-through picture for each room takes any table colour.
- Six logos for Layali: Six seats redrawn, and five new.

**Not done:** the pictures are at 1.5 times size, enough for choosing. Task 03 or 10 makes them at 3 times.

## Notes from earlier tasks
*None yet.*
