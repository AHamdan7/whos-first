# The full check, before anyone else sees it

Done on 1 January 2027, on the website and its rules, with pretend phones. **No real phone has been used yet.** That's what the rehearsal is for.

## What was checked
| What | How | Result |
|---|---|---|
| **A whole evening** | 15 phones, mixed languages, every game once. One message in five lost, slow lines, a line lost for half a minute in every game, people coming, going and watching, and the host's phone dying twice | Every score added up, on every phone |
| **Every screen** | About 8,000 checks of pictures: 320 and 390 wide, light and dark, English and Arabic, and the largest text. Nothing off the screen, on top of something else, cut, or too small to tap | All pass. Two that measure time failed while the computer was busy, and passed by themselves |
| **One long sitting** | Four different phones in one room, all 24 games one after another, nothing reloaded, two people changing language halfway | 888 screens looked at, nothing wrong on any |
| **The rules** | 327 small tests: scoring, turns, ties, leaving, joining halfway, all 500 Bounce courses. Every golf hole was played thousands of ways in task 21 | All pass |
| **Secrets** | What's sent to each phone in a game of every kind, and what's on the relay | Nobody is sent a hand, word, answer or photo that isn't theirs. Nothing readable on the relay |
| **An old phone** | 320 by 568, the processor 4 and 6 times slower | First screen in about a second or less (the limit was 2). Every game opens within a quarter of a second. A tap is answered within a fifth |
| **Moving over from version 1** | A phone with a full history, the switch on and off again | Nothing lost, every old link opens the right place |
| **Fresh eyes** | A designer, a grandparent and a ten-year-old (played by Claude, given only the pictures and a running copy) | About 70 things found. The serious ones are fixed; what's left is below |
| **The code** | Three reviews by someone who hadn't written it | Everything they found is fixed |
| **The website's size** | The first visit | 244 KB, less than one photo |

## The worst things it found, all fixed
1. Mini Golf froze, and Archery went black, when a finger touched the very edge of the screen.
2. On a phone, choosing a colour after "+4" closed by itself before anyone could choose.
3. Blink sometimes asked about a colour that hadn't been the same for everyone.
4. Ending a game early lost everyone's points in it.
5. With the largest text, on a small phone, answers and buttons fell off the bottom of the screen.
6. A game that used up its words just stopped. They come round again now.
7. The line that says what to do looked like a button, so people would tap it and nothing would happen.

## What couldn't be checked here
In order of how much it could matter on the night. The rehearsal covers each one.
1. **The real relays.** Claude's computer isn't allowed to reach them. Everything ran through a private one that behaves the same.
2. **Real phones:** iPhone and Android, Safari, Chrome, and Expo Go. How smooth the sports are, and how a flick feels under a real thumb.
3. **Tipping a phone** in Forehead. It may even be the wrong way up on one kind of phone; that's one sign to change.
4. **Sounds.** They play, but nobody has heard them.
5. **The camera, photos, WhatsApp and the share button.** They need a real phone.
6. **The keyboard** on a real phone, over the boxes you type in.
7. **VoiceOver.** Everything has a name to read out, but nobody has listened to it.
8. **The Arabic,** by someone who speaks it every day. Thirty phrases to look at are in [REHEARSAL](REHEARSAL.md).

## What was left, and what became of it
The owner asked for all five on 2 January 2027, and for two ways to play Bounce. Done the same day.
| It was | Now |
|---|---|
| People who finish a sport first only watch the scores | They can have another go, just for fun, until everyone's done. So can anyone who's watching |
| Family Quiz questions are in one language | The writer can have them in both, by hand or all at once from a translator. Each phone shows its own |
| Skipping a turn in Charades doesn't ask | It asks first, in Forehead too |
| The host can't change somebody's name | Tap their face, then "Change their name". Their phone keeps it |
| No "That's cheating!" button | It's there. One person is a warning; most of them together take the word out |

**And looking for more like them, the same day:** passing your turn in Sketch and Guess asks first too; clearing the paper in Blind Draw can be undone; and the games' pages say how long a game takes for the people who are here (Charades with twelve is a quarter of an hour, or half that with "Half tonight"). Somebody who hadn't written any of it then read it all, and found fifteen mistakes, large and small. All are fixed, and nearly all have a test. The ones that mattered: joining in from a go for fun left you in it; a side in Charades could throw out its own hard words; after a long pause a sport could end at once for the host; and an answer to an older copy of a translation could land on the wrong questions.

**The bell in Who's First?** The last full run called the wrong person first 6 times in 200 very close races, by 42 ms at most. The game hadn't changed: a question about the time that was already on its way when a phone started measuring afresh could go by a quick line and come back by a slow one, and put that phone's clock out by 80 ms. Those aren't counted now, and a phone with few replies says it's less sure (`src/net/clock.ts`, `test/rules/clock.test.mjs`). After that, four runs in a row passed, the last with nobody called wrongly.
