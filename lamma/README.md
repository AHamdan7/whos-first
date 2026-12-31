# Lamma / لمّة

Family game night in the browser. One person (the master) opens a room, everyone joins with a six-digit code, and all phones play together. "Lamma" is a working name.

**Games:** Letter Rush (name, food, country, city…), Family Quiz (written by one of the family), Big Quiz, Family Forecast, Blind Draw, Count Us In, Odd Face Out, Blink, Who's First?

## How it works
- Plain files, no build step, no server, no accounts. Any static host works, but it must be https.
- The master's phone runs the game. Other phones send it their answers and show what it sends back. Unrevealed answers stay on the master's phone.
- Phones find each other through free public message relays (`js/net.js`). Messages are encrypted with a key made from the room code, so anyone who has the code could read that room.
- If the master's phone disappears for 20 seconds in a game (60 between games), any phone can take over. Finished scores survive; the game in progress ends.
- `sw.js` always fetches the newest files and keeps a copy for when there's no signal. It also keeps this folder separate from the Who's First? helper one level up.
- To have someone write the Family Quiz, send them the page address followed by `#write`. They send it back by WhatsApp or from inside the room, and sit that game out. The master never sees the answers. Questions can be pick-one, true or false, or closest number, with a picture (optionally blurry at first), double points and a story shown afterwards. Pictures are shrunk to about 60 KB, scrambled, and sent phone to phone when the writer joins the room, or as a file. A test run keeps no scores.
- Teams (optional): the master adds places, each split into as many teams as needed, and players tap their own. A side scores the average of its members who played, so sizes don't have to match. Rankings can be shown by player, team or place, and teams are remembered on the master's phone.
- Rankings: points per game (after 3 games, a mini game counts as half), total points, games won or games played. Missing a game never lowers an average.
- Scores stay on each phone unless a free Firebase project is filled in at `js/cloud-config.js`. With one, people can log in with a name and 4-digit PIN and see scores on any phone. `firestore.rules` holds the database's security rules. Each phone has to be connected to the family once, by the private family link (My profile → Send the family link) or by joining a room with someone who is. Only the key matching the fingerprint in the config is accepted, so the scores can't split in two. Never commit the key. To reset a forgotten PIN, delete that login in the Firebase console and make the profile again.

## Where things are
| File | What it does |
|---|---|
| `js/content.js` | Questions, prompts, letters and titles, in English and Arabic. **Edit this to change the content.** |
| `js/games.js`, `js/room.js` | Rules, scoring, timing |
| `js/session.js`, `js/net.js` | Phones talking to each other, practice players |
| `js/main.js`, `js/play.js`, `js/ui.js` | Screens |
| `js/i18n.js` | Button text in both languages |
| `js/art.js`, `js/avatars.js`, `style.css` | Pictures people play as, and the look |

Rules tests: `npm test`. To try it locally: `npx serve .`
