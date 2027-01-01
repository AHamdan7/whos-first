# Decisions

Don't reopen one without a new reason. Add to the end as tasks decide things.

## The owner's answers (1 January 2027)
| Question | Answer |
|---|---|
| What the family plays on | The same kind of link as before, nothing to install. The owner also has it in Expo Go. Same rooms |
| The look | Classy, like the owner's other apps (calm graphite, Figtree, one clear button). **Light and dark versions of everything** |
| Sports games with up to 15 | Everyone at once, live scores, best shot replayed at the end |
| Bounce | Tap to keep a ball going up, passing only through its own colour |
| Who plays | People tick in to each game. The others watch, without leaving |
| Old games | All come along, redesigned |
| Charades and Forehead | Groups in different houses on one video call. Build both the same-room and the call version |
| Card game with many players | Two tables at once from 9 players, then a final |
| Pictures of people | A redrawn, more grown-up set, **or** their own photo or selfie |
| Language | One per phone, English or Arabic, with a small button to peek at the other |
| Must-haves | All the new games |
| Check-ins | Only the look, then the end. Plus a rehearsal with 3 or 4 relatives |
| Name | New name and logo; show a mix of styles |
| Logins and rankings | All kept |
| Date | When it's ready |
| Task list | Files in the project |

## Decided for the owner, with reasons
| # | Decision | Why |
|---|---|---|
| D1 | One Expo app, also built as a website | One set of screens to design and test; the family installs nothing |
| D2 | Expo SDK 58 now | It's what Expo Go on the owner's iPhone runs. Expo Go follows the newest, so S1 will be needed, probably in January |
| D3 | Version 2 lives beside version 1, at `/whos-first/play/` | Version 1 keeps working until version 2 has passed its rehearsal |
| D4 | Rules stay plain JavaScript, screens are TypeScript | The rules are tested and work. Rewriting them adds risk and nothing else |
| D5 | Ordinary views for menus, quizzes and **cards**; Skia only for sports and drawing | Cards then work before the drawing engine arrives, in Arabic, and with a screen reader |
| D6 | Sports are drawn in Skia with depth, not true 3D | Measured and known to work in Expo Go. True 3D (expo-gl) would look a little richer, but it's slower on old phones and can't be checked here |
| D7 | In sports, each phone works out its own shots, then sends the score and the path of its best | No lag in aiming. Phones can work out the same throw slightly differently, so a replay is a recording, not a recalculation. A cheat could send a false score; this is a family |
| D8 | No sign-in or key needed to join a room | As before |
| D9 | Photos stay on phones and go between them scrambled. Never in the scores database, never in this repository | Family photos, children included |
| D10 | Own names: Sketch and Guess, Forehead, Ramp Roll, Cup Toss | Pictionary, Heads Up!, Skee-Ball and Uno are trademarks, and the site is public |
| D11 | Cup Toss uses lemonade | Family game |
| D12 | Plato is a reference for quality and layout only. No copied art, card design, sounds or wording | The owner's own brief says so |
| D13 | No chat. Quick reactions only | Everyone's already on a call |
| D14 | No paid services | The brief says near-zero cost |
| D15 | Arabic uses the phone's own Arabic letters, Figtree the Latin ones | Figtree has no Arabic. The owner's other apps do the same |
| D16 | Who voted for what stays secret, as version 1 promised. So does who got a question wrong | "Nobody sees who voted for what" is on the how-to-play screen. Only right answers show faces |
| D17 | The New Year countdown isn't brought over | It's for 31 December. Version 1's is in `lamma/js/midnight.js` when it's wanted again |
| D18 | No single phone ever holds everyone's hidden cards except the master's | If the master's phone dies, the locked copy of the game is on one phone and its key on another (task 04) |
| D19 | Version 2 keeps its own storage names, `gn2-…` | Both versions live on one web address. Sharing names would overwrite version 1's rooms and scores |
| D20 | Sports count as quick games: 50 points, not 100 | They take three or four minutes, like the other quick games |
