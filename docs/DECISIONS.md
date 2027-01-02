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
| Name | **Layali / ليالي**, chosen from six (1 January 2027) |
| Logo | **Six seats and a moon**, chosen from six drawn for Layali |
| The lounge everyone starts with | The owner's own mix: blue table, walnut, brass, Bold cards, Stars on the back |
| The look, in the end | **Evening lounge**, improved, "and have multiple lounge themes that can be changed in settings such as table colour, general theme colour, amongst other things". All of it is in `docs/look/LOOK.md` |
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
| D21 | Each person's lounge (table, wood, colour, cards) changes only their own phone, and is kept on that phone | It's about taste. If the master's choice applied to everyone, people would undo each other's, and it would need the room's messages for nothing |
| D22 | One see-through picture for each room, with the table colour behind it, in place of a picture for every colour | 18 pictures in place of 144, colours can change live, and new colours cost nothing |
| D23 | The name changes only what people see. Addresses, database ids and login details keep `lamma` | Changing them would break everyone's login and saved scores |
| D24 | What a browser must fetch before anything shows may be 300 KB at most, and the build fails above it | Old phones feel it. Leaving out two libraries the first screen doesn't need halved the wait, from 1.4 s to 0.65 s on a slow phone |
| D25 | Publishing always builds from clean | The builder otherwise remembers the last copy's name and date, and the page says the wrong ones |
| D26 | Arabic turns the layout round with one wrapper (`Way`), not with the phone's own setting | The phone's setting needs a restart, and can't differ between two parts of a screen. Scenes (lanes, hands of cards) never turn, so everyone sees the same table |
| D27 | Numbers are 1, 2, 3 in both languages | Version 1 did, the family is used to it, and scores look the same on every phone |
| D28 | With two or three people everyone is on the scoreboard, but the last has no number | "Never show who came last" and "show the top three" can't both hold with three people |
| D29 | The website follows the phone's text size, as the app does, up to a limit for each kind of text | Older relatives set it large. Without limits a room code or the top bar breaks |
| D30 | The room's lock: a random key in the link. People with only the code knock, and a phone in the room hands them the key, sealed for them alone | It protects against anyone who watches the relays, who sees only noise. It doesn't protect against someone who tries all 900,000 codes while the room is open: they'd be let in as a guest, as in version 1. So everyone sees who has just come in, the master can send them out, and a locked room doesn't answer the door |
| D31 | Our own small connection to the relays, not the ready-made library | 100 KB less to download, and nothing to trick into running in an app. Tested on the same programs the public relays run |
| D32 | Who carries on if the master goes: the phone that has been there longest without dropping out | It needs no vote, and everyone already knows who it is |
| D33 | Signing in is never needed to play. Scores wait on the phone, and every signed-in phone in the room saves the same game; the database keeps one | Nobody is held up at the door, and a night isn't lost because the master wasn't signed in |
| D34 | Rankings show the top three, you, each game's best, and everyone A to Z by name. Never a number for the last | The owner's rule: nobody is shown at the bottom |
| D35 | Each phone has its own text size (normal, larger, largest) on top of the phone's own setting | Grandparents often don't know where the phone's setting is |
| D36 | The friends' Layali is a second website from the same app, not a switch inside the family's | Nobody can find the hidden games in it, because they aren't in it. And the family's copy can't be changed by accident |
| D37 | A group lives on its people's phones. Its link works for good, and its history passes from phone to phone | No accounts, nothing to pay, and no stranger's family in the owner's database. If one phone forgets, the link and the others bring it back |
| D38 | Anyone in a group may start the evening. If two start at once, they end up in one room | Otherwise nobody can play when whoever made the group is late |
| D39 | The street: each house has windows that light up as its people come in. Chosen by the owner from five drawings, with the step-by-step start from another | Everyone sees at a glance who's here and who's still missing |
| D40 | The guide for whoever is new: four short steps, by itself once, past it in one tap, and always in “You”. Somebody who comes by a link isn't stopped at the door; they're offered it while they wait, and their first game counts as having had it | A guide that holds up a room full of people is worse than none. Every game already shows its own rules before it starts |
| D41 | Groups are in the full Layali too, with all its games. The first page is a group's street once there is one; an evening with a code only is still one tap further | The owner wants one place for the family, friends and everybody else |
| D42 | Any two people of a group who play in the same room count for that group, wherever they play. Only their own rows are kept. Somebody else in the room never sees the group | “It doesn't have to be the whole group, but at least two” |
| D43 | One page has every score: everything of mine first, then each group. This month is points added up. All time is points a game from three games on, so that missing one costs nothing. The race shows the points adding up | Nothing to look for, and the same rule as in version 1 |
| D44 | Nothing gets lost: games are on the phones of everybody in the group, and, if somebody is signed in, scrambled in the family's own database. Signing in on a new phone brings back groups and scores. Nobody who finds the database can read a group's name or its people | Free, and no new account for anyone |
| D45 | The family can make itself a group and bring its old scores. Its games still go where they always went. The family's key goes only to people in that group, never to a friends' group | Version 1 and the old scores keep working, and friends don't see them |
