import type { Phrase } from '../../words';

export const en = {
  'name': 'Sketch and Guess', 'line': 'One person draws, everyone guesses',
  'how1': 'Pick a word. Harder ones score more', 'how2': 'Draw it. No letters or numbers', 'how3': 'Guess fast. The first gets the most',
  'mode': 'How to play', 'solo': 'Everyone', 'teams': 'Teams', 'loud': 'Out loud',
  'solo.s': 'Everyone types what they think it is. The faster, the more points.', 'teams.s': 'The artist’s team guesses first. The others can steal it in the last 15 seconds.', 'loud.s': 'Nobody types. Shout it out, and the artist taps the face of whoever got it.',
  'rounds': 'Drawings', 'secs': 'Time to draw',
  'l0': 'Easy', 'l1': 'Medium', 'l2': 'Hard', 'more1': '1 more point for the artist and everyone who gets it', 'more2': '2 more points for the artist and everyone who gets it', 'more0': 'The usual points', 'pass': 'Let someone else draw',
  'guess': 'Your guess', 'send': 'Send', 'said': 'Who said it?', 'empty': 'The drawing appears here', 'letters': { one: '{n} letter', other: '{n} letters' }, 'close': 'So close!', 'floats': '{name} guessed {t}', 'not': 'Not {t}. Try again',
  'first': 'First', 'nobody': 'Nobody this time. It was a hard one!', 'stole': 'Stolen by the other team', 'points': 'What everyone got',
  'now.pick': 'Choose what to draw', 'now.picking': '{name} is choosing a word', 'now.draw': 'Draw it. No letters or numbers', 'now.loud': 'Draw it, and tap whoever says it', 'now.guess': 'What is {name} drawing?', 'now.shout': 'Shout out what it is!',
  'now.close': 'So close! Try again', 'now.got': 'You got it!', 'now.mate': 'Your team got it!', 'now.steal': 'Steal it! What is it?', 'now.later': 'You can steal in the last 15 seconds', 'now.watch': '{name} is drawing', 'now.none': 'Nobody got it this time', 'now.was': { one: '{n} person got it', other: '{n} people got it' }, 'now.side': 'A whole team got it', 'now.pause': 'The pen is resting',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'ارسم وخمّن', 'line': 'واحد يرسم والجميع يخمّن',
  'how1': 'اختر كلمة. الأصعب بنقاط أكثر', 'how2': 'ارسمها بلا حروف ولا أرقام', 'how3': 'خمّن بسرعة. الأول يأخذ أكثر النقاط',
  'mode': 'طريقة اللعب', 'solo': 'كل واحد وحده', 'teams': 'فرق', 'loud': 'بصوت عالٍ',
  'solo.s': 'يكتب كل واحد ما يظنه. كلما أسرعت زادت نقاطك.', 'teams.s': 'فريق الرسّام يخمّن أولاً، وللآخرين أن يخطفوها في آخر 15 ثانية.', 'loud.s': 'لا أحد يكتب. قولوها بصوت عالٍ، ويضغط الرسّام على وجه من عرفها.',
  'rounds': 'الرسومات', 'secs': 'وقت الرسم',
  'l0': 'سهلة', 'l1': 'متوسطة', 'l2': 'صعبة', 'more1': 'نقطة إضافية للرسّام ولكل من يعرفها', 'more2': 'نقطتان إضافيتان للرسّام ولكل من يعرفها', 'more0': 'النقاط المعتادة', 'pass': 'ليرسم شخص آخر',
  'guess': 'تخمينك', 'send': 'أرسل', 'said': 'من قالها؟', 'empty': 'ستظهر الرسمة هنا', 'letters': { one: 'حرف واحد', two: 'حرفان', few: '{n} أحرف', many: '{n} حرفاً', other: '{n} حرف' }, 'close': 'قريب جداً!', 'floats': 'تخمين {name}: {t}', 'not': 'ليست {t}. حاول ثانيةً',
  'first': 'الأول', 'nobody': 'لا أحد هذه المرة. كانت صعبة!', 'stole': 'خطفها الفريق الآخر', 'points': 'ما ناله الجميع',
  'now.pick': 'اختر ماذا سترسم', 'now.picking': 'دور {name} في اختيار الكلمة', 'now.draw': 'ارسمها بلا حروف ولا أرقام', 'now.loud': 'ارسمها واضغط على من يقولها', 'now.guess': 'ماذا في رسمة {name}؟', 'now.shout': 'قلها بصوت عالٍ!',
  'now.close': 'قريب جداً! حاول مجدداً', 'now.got': 'عرفتها!', 'now.mate': 'عرفها فريقك!', 'now.steal': 'اخطفها! ما هي؟', 'now.later': 'يمكنك خطفها في آخر 15 ثانية', 'now.watch': 'دور {name} في الرسم', 'now.none': 'لم يعرفها أحد هذه المرة', 'now.was': { one: 'عرفها شخص واحد', two: 'عرفها شخصان', few: 'عرفها {n} أشخاص', many: 'عرفها {n} شخصاً', other: 'عرفها {n} شخص' }, 'now.side': 'عرفها فريق كامل', 'now.pause': 'القلم يستريح',
};
