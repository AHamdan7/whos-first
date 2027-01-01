import type { Phrase } from './say';

// Everything the shared screens say. Short, warm and plain. A game keeps its own words in its own folder.
// Names that start with `now.` go in the one line that says what to do: 40 letters at most, even with a long name in it (a test checks).
export const en = {
  'back': 'Back', 'close': 'Close', 'done': 'Done', 'cancel': 'Cancel', 'save': 'Save', 'retry': 'Try again', 'menu': 'Menu', 'leave': 'Leave',
  'you': 'You', 'away': 'Away', 'chosen': 'Chosen', 'busy': 'One moment',

  'now.you': 'Your turn',
  'now.wait': 'Waiting for {name}',
  'now.waitN': { one: 'Waiting for 1 more', other: 'Waiting for {n} more' },
  'now.turn': '{name}’s turn',
  'now.next': 'You’re next',
  'now.done': 'Done. Waiting for the others',
  'now.ready': 'Get ready',
  'now.watch': 'Watching',
  'now.watchNext': 'Watching. You’re in the next one',
  'now.paused': 'Paused',

  'rounds': 'Rounds', 'round': 'Round {n} of {of}',
  'secs': { one: '1 second left', other: '{n} seconds left' },
  'points': { one: '1 point', other: '{n} points' },
  'place': 'Place {n}',
  'more': 'and {n} more',
  'people': { one: '1 person', other: '{n} people' },

  'nav.play': 'Play', 'nav.rankings': 'Rankings', 'nav.me': 'Profile',
  'peek': 'Hold to see it in Arabic',

  'lang': 'Language', 'lang.en': 'English', 'lang.ar': 'العربية',
  'light': 'Light', 'light.auto': 'Like my phone', 'light.dark': 'Dark', 'light.light': 'Light',

  'text': 'Text size', 'text.1': 'Normal', 'text.1.15': 'Larger', 'text.1.3': 'Largest', 'sound': 'Sounds', 'sound.s': 'Quiet enough for a call', 'buzz': 'Taps you can feel',

  'lounge': 'Your lounge', 'lounge.only': 'This only changes your phone.', 'lounge.own': 'Your own mix',
  'lounge.ready': 'Lounge', 'lounge.table': 'Table', 'lounge.wood': 'Wood', 'lounge.tone': 'Colour', 'lounge.front': 'Card fronts', 'lounge.back': 'Card backs',
  'ready.layali': 'Layali', 'ready.classic': 'Classic', 'ready.midnight': 'Midnight', 'ready.velvet': 'Velvet', 'ready.coast': 'Coast', 'ready.fig': 'Fig', 'ready.ember': 'Ember', 'ready.desert': 'Desert', 'ready.smoke': 'Smoke',
  'table.green': 'Green', 'table.teal': 'Teal', 'table.blue': 'Blue', 'table.wine': 'Wine', 'table.plum': 'Plum', 'table.rust': 'Rust', 'table.sand': 'Sand', 'table.charcoal': 'Charcoal',
  'wood.walnut': 'Walnut', 'wood.oak': 'Oak', 'wood.black': 'Black',
  'tone.brass': 'Brass', 'tone.copper': 'Copper', 'tone.rose': 'Rose', 'tone.lilac': 'Lilac', 'tone.sky': 'Sky', 'tone.sea': 'Sea', 'tone.silver': 'Silver',
  'front.ivory': 'Ivory', 'front.night': 'Night', 'front.bold': 'Bold',
  'back.moon': 'Moon', 'back.seats': 'Six seats', 'back.stars': 'Stars', 'back.lines': 'Lines',
  'sign.heart': 'Heart', 'sign.circle': 'Circle', 'sign.triangle': 'Triangle', 'sign.square': 'Square',
} satisfies Record<string, Phrase>;
