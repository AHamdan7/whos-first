# Version 1, reviewed (1 January 2027)

## What the owner said after game night 1
- A successful night. The base works.
- **It looked too childish.** Make it classy, in the style of the owner's other apps.
- **People were confused** about getting in (the easiest part, but it could be clearer), the rules, and what to tap right now.
- **Waiting was fine.** Rounds ending about 3 seconds after the last answer was "really good". Keep it.
- **Someone who wasn't playing had to leave the room** so they weren't in the list. People should tick in to each game, and the rest should watch.

## What the screens show
| # | Finding | Fixed by |
|---|---|---|
| R1 | Flat, loud colour floods, one per game; cartoon fruit; red tablecloth. Reads as a children's app | 01, 03 |
| R2 | English and Arabic stacked on nearly every button and question, so twice the text | 03, all games |
| R3 | The lobby mixes inviting, a test switch, teams, clocks and "Pick a game" on one screen | 05 |
| R4 | Fifteen games in one long list, and settings open inside the list | 06 |
| R5 | The rules are two or three paragraphs shown once, before the game, on a timer | 06 |
| R6 | "What do I do now?" sits in a different place in each game, and sometimes nowhere | 03, 06, all games |
| R7 | Players in the card game are a row of boxes. Nothing shows where you sit, or a card moving from one person to another | 10 |
| R8 | Your cards are a wrapped grid. With 12 cards it's three rows and the buttons are pushed down | 10 |
| R9 | Hardly any movement or sound. Results just appear | 09, all games |
| R10 | The 135 cartoon pictures are fun but the main source of the childish feel | 07, 08 |
| R11 | **Few questions.** 40 quiz, 16 proverbs, 14 forecasts, 12 drawings, 10 counts, 130 words. A second night would repeat the first | 12, 14, 15, 16, 18 |

## What the code shows
| # | Finding | Meaning |
|---|---|---|
| C1 | Rules, scoring, rooms, teams, content and words have no browser code: 16 of 29 files | Copied as they are. Proven: version 1's `room.js` and `cards.js` played a whole game inside an Expo app, unchanged |
| C2 | Every screen is HTML and CSS (`main`, `play`, `play2`, `pages`, `ui`, `style.css`) | All rebuilt |
| C3 | **The room's lock takes about 17 seconds in a phone app.** 120,000 rounds of PBKDF2 take 0.3 s in a browser; a phone app has no fast version | New design in task 04, measured at about 3 ms |
| C4 | Login uses the same method, 60,000 rounds: about 8 s in an app, once per phone | Kept so nobody loses a login; shown as "Signing in" (07) |
| C5 | The master's phone runs the game. If it goes to WhatsApp, an iPhone app pauses after a few seconds | Task 04: others take over sooner, and the master comes back cleanly |
| C6 | Only the seats and teams know who is playing. Everyone else counts as playing | Task 06 adds "I'm in" |
| C7 | 53 rules tests and a set of simulated-phone tests exist | Rules tests move with the rules; the simulated phones are rebuilt in 04 |

## What was measured for version 2
A throwaway app with version 1's rules, a drawn bowling lane and real physics (`reference/spike`), on Expo SDK 58.

| | Result |
|---|---|
| Website, first screen | 200 KB, 0.5 s on a fast phone, 0.7 s slowed 6 times |
| Drawing engine (Skia) on the web | 3.2 MB more, about 5 s at 8 Mbit/s. So it's fetched quietly in the lobby |
| Physics, 11 bodies | 0.3 ms a frame; 3.2 ms slowed 6 times |
| Drawing | 60 a second normal and 54 slowed 4 times; 35 slowed 6 times, **without a graphics chip**, so real phones should do better. Not proven on a real old phone |
| iPhone bundle | Builds, 3.7 MB. Not yet opened on a phone |
