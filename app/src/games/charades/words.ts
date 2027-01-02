import type { Phrase } from '../../words';

export const en = {
  'name': 'Charades', 'line': 'Act it out without a word',
  'how1': 'Act your word. No talking!', 'how2': 'Everyone shouts what it is', 'how3': 'Tap whoever said it first',
  'up': 'You’re acting!', 'up.b': 'Stand where the camera can see you. No words, no sounds.', 'up.t': 'Only {side} may guess.', 'go': 'Ready',
  'got': 'Got it', 'pass': 'Pass', 'left': { one: '{n} left', other: '{n} left' }, 'back': 'Take back the last one', 'who': 'Who said it?', 'oops': 'Nobody yet', 'nobody': 'Nobody did',
  'found': { one: '{n} found', other: '{n} found' }, 'shout': 'Say it out loud, on the call or in the room.', 'hush': 'Only {side} may guess now.',
  'now.up': 'Your turn to act', 'now.act': 'Act it out. No words!', 'now.who': 'Tap whoever said it first', 'now.late': 'Time! Who said this one?', 'now.soon': '{name} is next. Watch closely', 'now.shout': 'Shout what it is!', 'now.hush': 'Shh! It’s the other side’s turn', 'now.watch': '{name} is acting', 'now.end': 'Time! One moment',
  'cheat': 'That’s cheating!', 'cheat.n': '{n} of {of} heard the actor talk', 'out': 'They talked, so that word is out. Here’s another!', 'now.talk': 'No words! {n} of {of} heard you', 'now.out': 'That one’s out. Act this one',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'بدون كلام', 'line': 'مثّل الكلمة من دون أن تنطق',
  'how1': 'مثّل كلمتك. ممنوع الكلام!', 'how2': 'الجميع يصرخ: ما هي؟', 'how3': 'اضغط على أول من قالها',
  'up': 'دورك في التمثيل!', 'up.b': 'قف حيث تراك الكاميرا. بلا كلام ولا أصوات.', 'up.t': 'التخمين لـ{side} فقط.', 'go': 'جاهز',
  'got': 'عرفوها', 'pass': 'غيرها', 'left': { one: 'بقيت مرة', two: 'بقيت مرتان', few: 'بقيت {n}', many: 'بقيت {n}', other: 'بقيت {n}' }, 'back': 'تراجع عن الأخيرة', 'who': 'من قالها؟', 'oops': 'لا أحد بعد', 'nobody': 'لم يقلها أحد',
  'found': { one: 'كلمة واحدة', two: 'كلمتان', few: '{n} كلمات', many: '{n} كلمة', other: '{n} كلمة' }, 'shout': 'قلها بصوت عالٍ، في المكالمة أو في الغرفة.', 'hush': 'التخمين الآن لـ{side} فقط.',
  'now.up': 'حان دورك في التمثيل', 'now.act': 'مثّلها من دون كلام!', 'now.who': 'اضغط على أول من قالها', 'now.late': 'انتهى الوقت! من قال هذه؟', 'now.soon': 'الدور على {name}. انتبهوا!', 'now.shout': 'اصرخ: ما هي؟', 'now.hush': 'هدوء! الدور للفريق الآخر', 'now.watch': 'دور {name} في التمثيل', 'now.end': 'انتهى الوقت! لحظة',
  'cheat': 'هذا غش!', 'cheat.n': 'سمع كلاماً {n} من {of}', 'out': 'سُمع كلام، فسقطت الكلمة وجاءت غيرها!', 'now.talk': 'بلا كلام! سمعك {n} من {of}', 'now.out': 'سقطت الكلمة. مثّل هذه',
};
