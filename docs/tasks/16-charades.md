# 16 Charades

**State:** To do · **Needs:** 06 · **You own:** `app/src/games/charades/`, `app/src/rules/games/charades.js`, `app/src/rules/content/charades.js`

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
- [ ] Passes `npm run shots`; the word is readable from 2 metres (at least 64 points, or as large as fits)
- [ ] Only the actor's phone ever gets the word
- [ ] Works with 3 people and with 15, alone and in teams
- [ ] Rules tests, including the actor leaving, nobody guessing, and running out of words
- [ ] The words have been read through by a fresh reviewer for family-friendliness, repeats, and Arabic

## What was built
*Filled in by whoever does this task.*

## Notes from earlier tasks
- From 02 (1 January 2027): fill in `src/rules/games/charades.js`. Take `soon: true` out when it works: until then the room can't start it and the shelf doesn't show it.
- From 06 (1 January 2027): More than `max`, or someone who'd rather watch: the room does both. Sides are shown by `Sides.tsx`.
