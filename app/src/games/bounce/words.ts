import type { Phrase } from '../../words';

export const en = {
  'name': 'Bounce', 'line': 'One thumb, one ball, one more go',
  'how1': 'Tap, and the ball hops. Keep tapping', 'how2': 'Go through your own colour only', 'how3': 'As many goes as you like. Your best counts',
  'easy': 'Slower turning', 'easy.on': 'Everything turns slower, from your next go', 'easy.off': 'Back to the usual speed, from your next go',
  'now.play': 'Tap anywhere to hop', 'now.match': 'Only through your own colour', 'now.go': 'Tap, tap, and up you go', 'now.again': 'Tap to have another go', 'now.beat': 'Your best yet! Keep going', 'now.best': 'The best go of the game', 'now.best.me': 'Your go was the best!',
  'score': 'This go {n}. Your best {best}. {left} seconds left', 'secs': 'Seconds', 'top': 'Your best',
  'best': { one: '1 star in one go', other: '{n} stars in one go' },
  'mode': 'How to play', 'endless': 'Endless', 'race': 'Race', 'long': 'How many to get past',
  'endless.b': 'Two minutes, as many goes as you like. Your highest go counts', 'race.b': 'First to the top. Each one you pass is a safe place: fall, and you carry on from there',
  'line.race': 'A race to the top, one safe place at a time', 'how3.race': 'Each one you pass is safe: fall, and carry on from there',
  'now.safe': 'Safe! Go when you’re ready', 'now.back': 'Tap, and carry on from here', 'now.top': 'You’re at the top!', 'now.best.race': 'First to the top!', 'now.best.me.race': 'You were first to the top!', 'now.far.race': 'Nobody got further', 'now.far.me.race': 'Nobody got further than you!',
  'score.race': '{n} of {of} passed. {falls} falls. {left} seconds left', 'falls': 'Falls', 'rail': 'How far everyone is', 'best.time': 'In {time}', 'best.race': '{n} of {of} passed',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'القفزة', 'line': 'إصبع واحد وكرة واحدة ومحاولة أخرى',
  'how1': 'المس الشاشة فتقفز الكرة، وتابع اللمس', 'how2': 'مرّ من خلال لونك فقط', 'how3': 'حاول قدر ما تشاء، وتُحسب أفضل محاولة',
  'easy': 'دوران أبطأ', 'easy.on': 'سيدور كل شيء أبطأ من محاولتك التالية', 'easy.off': 'نعود إلى السرعة المعتادة من محاولتك التالية',
  'now.play': 'المس الشاشة لتقفز الكرة', 'now.match': 'مرّ من خلال لونك فقط', 'now.go': 'لمسة بعد لمسة وتصعد الكرة', 'now.again': 'المس الشاشة لمحاولة أخرى', 'now.beat': 'أفضل محاولاتك! تابع الصعود', 'now.best': 'أجمل محاولة في اللعبة', 'now.best.me': 'محاولتك كانت الأجمل!',
  'score': 'هذه المحاولة {n}. أفضل محاولاتك {best}. بقي {left} ثانية', 'secs': 'الثواني', 'top': 'الأفضل',
  'mode': 'طريقة اللعب', 'endless': 'بلا نهاية', 'race': 'سباق', 'long': 'كم عائقاً؟',
  'endless.b': 'دقيقتان، وحاول قدر ما تشاء. تُحسب أعلى محاولة', 'race.b': 'الفائز أول من يصل إلى القمة. كل عائق تعبره مكان آمن: إن وقعت تابعت من هناك',
  'line.race': 'سباق إلى القمة، من مكان آمن إلى آخر', 'how3.race': 'كل عائق تعبره مكان آمن: إن وقعت تابع من هناك',
  'now.safe': 'أنت بأمان! تابع حين تريد', 'now.back': 'المس الشاشة وتابع من هنا', 'now.top': 'وصلت إلى القمة!', 'now.best.race': 'أول الواصلين إلى القمة!', 'now.best.me.race': 'كنت أول الواصلين!', 'now.far.race': 'لم يصل أحد أبعد من هنا', 'now.far.me.race': 'لم يسبقك أحد!',
  'score.race': 'عبرت {n} من {of}. الوقعات {falls}. بقي {left} ثانية', 'falls': 'الوقعات', 'rail': 'أين وصل الجميع', 'best.time': 'في {time}', 'best.race': 'عبر {n} من {of}',
  'best': { one: 'نجمة واحدة في محاولة', two: 'نجمتان في محاولة', few: '{n} نجوم في محاولة', many: '{n} نجمة في محاولة', other: '{n} نجمة في محاولة' },
};
