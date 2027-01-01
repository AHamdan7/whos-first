import type { Phrase } from '../../words';

export const en = {
  'name': 'Bounce', 'line': 'One thumb, one ball, one more go',
  'how1': 'Tap, and the ball hops. Keep tapping', 'how2': 'Go through your own colour only', 'how3': 'As many goes as you like. Your best counts',
  'easy': 'Slower turning', 'easy.on': 'Everything turns slower, from your next go', 'easy.off': 'Back to the usual speed, from your next go',
  'now.play': 'Tap anywhere to hop', 'now.match': 'Only through your own colour', 'now.go': 'Tap, tap, and up you go', 'now.again': 'Tap to have another go', 'now.beat': 'Your best yet! Keep going', 'now.best': 'The best go of the game', 'now.best.me': 'Your go was the best!',
  'score': 'This go {n}. Your best {best}. {left} seconds left', 'secs': 'Seconds', 'top': 'Your best',
  'best': { one: '1 star in one go', other: '{n} stars in one go' },
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'القفزة', 'line': 'إصبع واحد وكرة واحدة ومحاولة أخرى',
  'how1': 'المس الشاشة فتقفز الكرة، وتابع اللمس', 'how2': 'مرّ من خلال لونك فقط', 'how3': 'حاول قدر ما تشاء، وتُحسب أفضل محاولة',
  'easy': 'دوران أبطأ', 'easy.on': 'سيدور كل شيء أبطأ من محاولتك التالية', 'easy.off': 'نعود إلى السرعة المعتادة من محاولتك التالية',
  'now.play': 'المس الشاشة لتقفز الكرة', 'now.match': 'مرّ من خلال لونك فقط', 'now.go': 'لمسة بعد لمسة وتصعد الكرة', 'now.again': 'المس الشاشة لمحاولة أخرى', 'now.beat': 'أفضل محاولاتك! تابع الصعود', 'now.best': 'أجمل محاولة في اللعبة', 'now.best.me': 'محاولتك كانت الأجمل!',
  'score': 'هذه المحاولة {n}. أفضل محاولاتك {best}. بقي {left} ثانية', 'secs': 'الثواني', 'top': 'الأفضل',
  'best': { one: 'نجمة واحدة في محاولة', two: 'نجمتان في محاولة', few: '{n} نجوم في محاولة', many: '{n} نجمة في محاولة', other: '{n} نجمة في محاولة' },
};
