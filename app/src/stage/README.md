# Building a sport

Seven sports share everything here. A sport is **a course** (numbers, no drawing), **a scene** (what's there, how it moves, what a finger does, how it's drawn) and **a page** (words, pictures, what's under the scene). Copy Archery.

## The files
1. **`src/rules/courses/<id>.js`**: `id`, `secs`, `shots` (or null), `max`, `seed(rnd, cfg)`, `add(list, cfg)` (the score from the shots so far), `show(score)`, `shot(rnd, n, cfg)` (one shot by a pretend player), `titles`. If needed: `lower` (fewest wins), `unfinished(sc, n, cfg)`, `done(list, cfg)`, `clean(cfg)`, `cap`. Anything the scene needs to know about the course goes in here too: the scene reads it as `this.p.course`.
2. **`src/rules/games/<id>.js`**: `export const archery = sport(course);` and `soon` is gone.
3. **`src/games/<id>/World.ts`**: a class that `extends World`. **No React and no Skia in it**, so a test can play it a thousand times in a second.
4. **`src/stage/all.ts`**: export the scene there. That's the one late part with the drawing engine in it. Never import a scene, `Pen`, `flight`, `path` or `camera` from anywhere else: what two late parts share lands in the first download.
5. **`src/games/<id>/index.tsx`**: `load: sport(course, m => m.Range, { words, Under, sounds, best })`. `Under` is the strip below the scene, `Over` one above it (Bowling's score sheet). Add the game to `SHELF`.
6. **Tests**: `test/rules/<id>.test.mjs` with `world()` from `test/help/play.mjs` (a made-up beginner and a careful player), and `test/shots/<id>.mjs` with `sport()` from `test/help/sport.mjs` (every page, both languages, large text, then played for real with a mouse). `test/rules/shots.test.mjs` plays every sport with pretend players by itself.

## A scene
- `step(dt)` is called 120 times for each second, however slow the phone is. Move things there and nowhere else. Don't read the clock, except `this.p.now() - this.p.start` for what moves by itself (a gate, a hoop): then it's in the same place on every phone, and a pause doesn't shift it.
- `draw(pen)` draws it. Work in metres, put the camera somewhere (`this.cam`), and ask it where things are: `cam.see(x, y, z)` gives `cam.px`, `cam.py` and `cam.k` (points in a metre there). `cam.hold(x, y, z, px, py)` puts a point in space at a place on the screen, without tilting anything. `this.room` is the part of the screen with nothing over it: what matters belongs there.
- `down`, `move`, `up`, `cancel`: one finger. `Finger` (in `aim.ts`) knows its speed over the last 80 ms and how much it bent. Do nothing if `p.locked` or `p.done`.
- When a shot is over: `p.shot(worth, path)`. The list, the score, sending it, the others, the end and the replay are done for you. `busy` is true while a shot is on its way, so time's up waits for it.
- `p.keep([...])` before `p.shot` remembers a place through a pause or a reload, and it's there as `p.mark` when the scene is made again (where a golf ball lies). `p.at([...])`, four whole numbers at most, tells the others where I am; they're in `p.others` (golf's dots).
- `p.hud({ now: 'now.aim' })` changes the line at the top (a phrase of the game). `idle: true` when there's nothing to do but look. Anything else in it reaches `Under`.
- **Work a shot out ahead, and show it after** (Bowling): the ball and pins are finished half a second after the flick, long before they're seen, so the camera knows it's a strike and can slow down for it. `chance(n)` in `flight.ts` gives chances that come out the same for the same number.
- `watch(path)` shows a shot again. If a shot can be worked out from a few numbers, send only those (Archery sends six). If not, set `this.rec = new Recorder()`, give `things()`, and play it back with `this.reel.at(name, ms)`. Both must look the same.
- `p.easy` is this person's "easier aim": a longer guide and a steadier hand. `p.calm`: less swaying of things that only decorate.

- `tap()` is called for every finger that comes down, a second one too. `down` is only for the first.
- The words `easy`, `easy.on`, `easy.off`, `now.best` and `now.best.me` in a game's own phrase book take the place of the usual ones (Bounce has "Slower turning", and a best *go*).
- `this.p` may also be a go just for fun, while the others finish: another seed, an empty list, and `others` empty. Ask `p` for everything and it works by itself.
- Something of the page that must move with the scene, like a face: see `Faces` in Bounce. The scene gives out a function with `p.hud({ where })`, and in a browser it's moved by hand, without Reanimated.

## Looks
- Colours that belong to the sport are in its `look.ts`, one set for dark and one for light. The thing you play with takes `p.look.table`; floors and frames take `p.look.wood`. Dark: one warm lamp over what matters, a weak warm light behind, edges nearly black. Light: afternoon sun from the left, pale walls, short soft shadows, nothing pure white.
- `pen.soft()` under everything that stands on the ground does nearly all the work. `pen.ball()` is a lit ball. Further away: smaller, and mixed a little with the haze (`blend`).
- Draw from the back to the front. Finish with the fades at the top and bottom, in `p.look.bg`.
- Nothing may be made for a picture and left behind: `Pen` keeps colours, soft edges and `still()` pictures, and throws the rest away. `pen.still(name, draw)` records what doesn't move once, and lays it down again: golf's whole course is one of those, so a picture takes 0.3 ms. About 300 things a picture is fine: Archery takes 1.4 ms, and 6 ms slowed down four times.
- Words and numbers never go in the scene. They belong in `Under` or the line at the top, where they can be read aloud and made larger.

## Looking at it
`globalThis.sport` is there in tests: `{ world, play, hud }`. `globalThis.seldom = .5` draws only twice a second, for a computer without a graphics chip.
