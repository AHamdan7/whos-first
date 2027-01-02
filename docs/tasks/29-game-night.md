# 29 Game night

**State:** To do · **Needs:** 28 · **You own:** the switch, `docs/NIGHT.md`

## Goal
A calm evening where nobody thinks about the app.

## The week before
1. **Two days before: no more changes,** except for something that stops a game.
2. Ask the owner, then switch over (task 26): old links now open version 2. Check each kind of link live. Write how to go back at the top of `NIGHT.md`.
3. **Check Expo Go** still opens it, for the owner. If Expo Go has moved on, do S1, or the owner uses the website that night like everyone else. The website doesn't depend on Expo.
4. Messages for the owner to send: an invitation, a reminder an hour before, and "open this once now, to check your phone" two days before.
5. **A running order** for the time and number of people, asked of the owner in two selectable questions. Start with something everyone can do at once, put the card tournament or charades in the middle, sports after food, and end with a quiz and the titles. Plan for two thirds of the time: nights run over.
6. A card for the master: start, who's in, pause, someone's stuck, my phone died, end the night. One screen long.

## On the day
Check the relays, the live site and a practice room in the morning and an hour before. Use a room with scores off, and leave nothing behind.

## Afterwards
Ask the owner how it went, with selectable answers as after night 1. Write it in `REVIEW.md`, and start the list for night 3.

## Done when
- [ ] The night happened, and what was learned is written down

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
*None yet.*
- From 07 (1 January 2027): Send the family link round before the night, or have one signed-in person in the room: everyone else then gets the key by themselves.
- From 11 (1 January 2027): For 15 people allow 15 minutes for Colour Clash, and up to 25 if people are slow.
- From 15 (1 January 2027): Ask for baby photos a few days before. They can be added as soon as the room is open, and everyone needs the room's link for that.
- From 18 (1 January 2027): Who's First? works with no preparation: whoever asks gets a card with a question and its answer.
- From 26 (1 January 2027): **To switch over:** `npm run switch -- on` in `app/`, from an up-to-date main. Then check live: `/lamma/`, and with `#123456`, `#write` and `#votes` at the end. **To go back:** `npm run switch -- off`. Each takes a minute or two to be live. Nothing is lost either way.
- From 26 (1 January 2027): If something goes wrong in the middle of the night, don't wait for the switch: send `https://ahamdan7.github.io/whos-first/lamma/?old`. Version 1 opens there at once, and its invitations keep `?old`.
- From 26 (1 January 2027): Old icons of version 1 on home screens open version 2 after the switch, but keep their yellow picture. Adding the new one is in the invitation's small print, not needed.
- From 27 (1 January 2027): `docs/NIGHT.md` is written, but for the day, the time and the number of people. Ask for those, then choose one of its three running orders. Forehead with 15 people takes 15 minutes: leave it out of a short night.
- From 27 (1 January 2027): `npm run sim -- night` takes 75 minutes and plays every game with 15 phones. Run it once more after the last change, two days before.
- From the groups work (2 January 2027): the easiest way in is now a family group: **Host a night**, **Family**, leave **Bring our family's scores** on, and send the group's link once, a few days before. It works for good. `npm run sim -- groups-web` checks groups, scores and the safe copy; run it beside `night`, not at the same time.
