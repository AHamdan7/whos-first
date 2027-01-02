# 16 Charades

**State:** Done, 1 January 2027 · **Needs:** 06 · **You own:** `app/src/games/charades/`, `app/src/rules/games/charades.js`, `app/src/rules/content/charades.js`

## Goal
One person acts, no words; the others shout. It works for a family spread over several houses on one video call, with several people in some houses.

## How it plays
1. **Whose turn:** the actor's phone says "You're acting. Stand where the camera can see you." Everyone else sees who's acting. 8 seconds, or the actor taps Ready.
2. **Acting, 60 seconds** (45, 60 or 90): the word is **only on the actor's phone**, very large, readable from a phone lying on a table, with its kind (film, food, job, animal, saying…). Two big halves: **Got it** and **Pass** (two passes).
   - Everyone else's phone: the actor's face, the time, the kind of word, how many found so far. They shout on the call; there's nothing to type.
3. **Got it:** the actor taps the face of whoever said it first (big faces, teammates first in teams). Then the next word comes.
4. **After each turn:** the words, who got them, points. Then the next actor.

**Scoring.** For themselves: 2 for the actor and 3 for whoever guessed. Teams: 1 each word for the team; only teammates guess. Everyone acts once a game, in an order that alternates houses or teams. With more than 8 playing, offer "half of us act tonight", to keep it near 12 minutes.

**Settings:** teams or not, seconds, kinds of word, easy or mixed.

## Rules details
- In the shape of CONTRACTS section 1, `cap: 100`. Steps: `ready`, `act`, `sum`. `secret()` gives the word to the actor only. The list of words in a turn is chosen on the master's phone.
- The actor's phone drops out: wait 10 seconds, then give their turn back later and move on.
- `bot()`: taps Got it every 6 to 12 seconds for a random person.
- Titles for the end of the night: best actor, sharpest ear.

## Words (`content/charades.js`)
At least **400**, each in English and Arabic, with a kind and easy, medium or hard: animals, actions, jobs, food (plenty of Lebanese and Gulf dishes), places, films and shows everyone knows, famous people (well known, not political, not religious figures), sayings in both languages, "in our house" (things every family does). Each must be possible to act in 20 seconds. Some only work in one language: mark them, and give them only to phones using that language. Nothing rude, political or religious.

Forehead (task 17) keeps its own list, since what's good to act and what's good to describe differ.

## Done when
- [x] Passes `npm run shots`; the word is readable from 2 metres (at least 64 points, or as large as fits)
- [x] Only the actor's phone ever gets the word
- [x] Works with 3 people and with 15, alone and in teams
- [x] Rules tests, including the actor leaving, nobody guessing, and running out of words
- [x] The words have been read through by a fresh reviewer for family-friendliness, repeats, and Arabic

## What was built
- **Charades** (`src/games/charades`), with the pieces it shares with Forehead in `src/games/acting.tsx` and `acting.words.ts`: the settings, the two large halves (`Halves`), the kind of word (`Kind`) and the page after a turn (`Sum`). `src/rules/turns.js` chooses whose turn it is and the next word for both.
- **A turn:** ready (12 seconds rather than 8: people need to stand up and step back), acting, a moment more if time ran out while the actor was choosing who said it, then the words with who got each. The actor taps **Got it**, then the face of whoever said it.
- **Words:** 411, and only those with a word in the actor's own language. `src/ui/Huge.tsx` makes words as large as the space allows, measures them, and makes them smaller until they fit: `npm run shots -- huge` tries every word of both games.
- **In teams** everyone acts for their own side, and each side gets as many turns as the largest one, so somebody in a small team may act twice. Turns go round the houses where there are teams, and never to the same person twice running.
- **Added:** take back the last one, "not this time" for someone who'd rather not act, and with more than 8 a choice of half tonight.
- **For every page:** `src/ui/Middle.tsx` centres what's in the middle and scrolls when large text doesn't fit. The picture tests now also find words lying on top of other words.

Checked on simulated phones: `npm run shots -- charades`, `huge`, `largetext`; `npm run sim -- acting` (15 phones, a fifth of the messages lost: the word sent only to the actor, every tap counted once). A fresh reviewer read all the words; about 60 were changed or taken out. Never tried: standing back from a real phone.

**Added on 2 January 2027.** "Not this time" asks "are you sure?" first, in Forehead too (`NotNow` in `acting.tsx`). "That's cheating!" for when the actor talks: one person only makes the actor's phone say "No words!". When more than half of the others heard it, that word is out and a new one comes, and it isn't one of the actor's passes. In teams there has to be somebody from the actor's side and somebody from another one among them, or a side could throw out its own hard words. Nobody is told who tapped it, and the list afterwards says "A word slipped out", about the word and not the person.

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/charades.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 06 (1 January 2027): More than `max`, or someone who'd rather watch: the room does both. Sides are shown by `Sides.tsx`.
- From 15 (1 January 2027): `Sketch` has the same "out loud" turn: the actor taps the face of whoever said it. See `Loud` in `src/games/sketch/Screen.tsx` and `{ said: id }` in its rules. `People` in `src/ui/quiz` shows four in two rows of two or more when there's room.
- From 15 (1 January 2027): Easy, medium and hard for words is in `src/rules/content/levels.js`.
