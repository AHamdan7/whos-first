# Who's First?

A buzzer for quizzes and card games. Everyone taps on their own phone, and the app settles who was first.

- `index.html`, `style.css`, `app.js`: the screens
- `game.js`: the rules (order, ties, wrong answers, scores)
- `net.js`: messages between phones and clock matching
- `sound.js`: buzzer sounds and spoken results
- `sw.js`: keeps a copy on the phone so one-phone mode works without signal

There is no server or build step. Host the folder anywhere that serves static files over https, such as GitHub Pages.

Phones talk through two free public message relays (EMQX and HiveMQ). Messages aren't encrypted, so use nicknames.

Tests: `node --test tests/game.test.mjs`
