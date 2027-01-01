import type { Phrase } from '../../words';

export const en = {
  'name': 'Forehead', 'line': 'Everyone knows it except you',
  'how1': 'Everyone sees the word, except you', 'how2': 'Guess it from their clues', 'how3': 'Tip down if correct, up to pass',
  'up': 'You’re guessing!', 'pick': 'How do you want to play it?', 'head': 'On my forehead', 'head.b': 'The phone faces the people in the room with you. Tip it to answer.', 'call': 'On the call', 'call.b': 'Put the phone down and listen. {name} taps for you.', 'go': 'Ready', 'no': 'Not this time',
  'put': 'Put it on your forehead', 'put.b': 'Sideways, with the screen facing out.', 'hold': 'Hold it still', 'down': 'Tip down: correct', 'above': 'Tip up: pass', 'tap': 'Tap the screen instead', 'tap.b': 'Tap the half that says Correct, or the half that says Pass.', 'show': 'Turn the screen to the others', 'start': 'Start',
  'right': 'Correct', 'pass': 'Pass', 'yes': 'Correct!', 'passed': 'Passed', 'n': { one: '{n} correct', other: '{n} correct' },
  'giving': 'They’re giving you clues', 'giving.b': 'Listen, and say what you think it is.', 'aid': 'Tap when {name} gets it', 'not': 'Someone else can tap', 'back': 'Take back the last one', 'clue': 'Anything but the word itself. No translating!', 'hush': 'Only {side} gives clues now.', 'helps': '{name} taps Correct or Pass',
  'now.up': 'Your turn to guess', 'now.pick': '{name} guesses next', 'now.guess': 'Guess from their clues', 'now.clue': 'Give {name} clues!', 'now.help': 'You tap for {name}', 'now.hush': 'Shh! It’s the other side’s turn', 'now.watch': '{name} is guessing',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'على الجبين', 'line': 'الجميع يعرفها إلا أنت',
  'how1': 'الجميع يرى الكلمة إلا أنت', 'how2': 'احزرها من تلميحاتهم', 'how3': 'أمِل الهاتف نزولاً: صح. صعوداً: غيرها',
  'up': 'دورك في الحزر!', 'pick': 'كيف تريد أن تلعبها؟', 'head': 'على جبيني', 'head.b': 'شاشة الهاتف نحو من معك في الغرفة. أمِله لتجيب.', 'call': 'في المكالمة', 'call.b': 'ضع الهاتف جانباً واستمع. الضغط على {name}.', 'go': 'جاهز', 'no': 'ليس هذه المرة',
  'put': 'ضعه على جبينك', 'put.b': 'بالعرض، والشاشة إلى الخارج.', 'hold': 'ثبّته قليلاً', 'down': 'أمِله نزولاً: صح', 'above': 'أمِله صعوداً: غيرها', 'tap': 'اضغط على الشاشة بدلاً من ذلك', 'tap.b': 'اضغط على النصف الذي يقول «صح»، أو على النصف الذي يقول «غيرها».', 'show': 'أدِر الشاشة نحو الآخرين', 'start': 'ابدأ',
  'right': 'صح', 'pass': 'غيرها', 'yes': 'صح!', 'passed': 'غيرها', 'n': { one: 'كلمة واحدة', two: 'كلمتان', few: '{n} كلمات', many: '{n} كلمة', other: '{n} كلمة' },
  'giving': 'يعطونك تلميحات الآن', 'giving.b': 'استمع، وقل ما تظنها.', 'aid': 'اضغط حين يأتي الجواب من {name}', 'not': 'ليضغط غيري', 'back': 'تراجع عن الأخيرة', 'clue': 'قل أي شيء إلا الكلمة نفسها. والترجمة ممنوعة!', 'hush': 'التلميحات الآن من {side} فقط.', 'helps': 'الضغط على {name}: صح أو غيرها',
  'now.up': 'حان دورك في الحزر', 'now.pick': 'الحزر بعد قليل: {name}', 'now.guess': 'احزر من تلميحاتهم', 'now.clue': 'أعطوا {name} تلميحات!', 'now.help': 'أنت تضغط عن {name}', 'now.hush': 'هدوء! الدور للفريق الآخر', 'now.watch': 'دور {name} في الحزر',
};
