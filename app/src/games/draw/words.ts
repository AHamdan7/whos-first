import type { Phrase } from '../../words';

export const en = {
  'name': 'Blind Draw', 'line': 'Draw without seeing your own lines',
  'how1': 'Everyone draws the same funny thing', 'how2': 'Your lines vanish as you draw', 'how3': 'Then vote for the best one',
  'rounds': 'Drawings each', 'lines': { one: '{n} line on the paper', other: '{n} lines on the paper' }, 'here': 'Draw here. The ink will vanish', 'done': 'Show it to everyone', 'pass': 'Hand in a blank page: modern art', 'sent': 'It’s in. You’ll see it with the others.',
  'yours': 'Yours', 'votes': { one: '{n} vote', other: '{n} votes' }, 'pick': 'Drawing {n}', 'best': 'The best one', 'bests': 'The best ones', 'rest': 'The others', 'blank': 'A blank page', 'few': 'Only one drawing this time',
  'now.draw': 'Draw it. You won’t see your lines', 'now.hold': 'Pens down!', 'now.vote': 'Tap the best one. Not your own', 'now.look': 'They’re drawing with no ink', 'now.judge': 'They’re choosing the best one', 'now.end': 'Here’s who drew what',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'ارسم بلا نظر', 'line': 'ارسم من دون أن ترى خطوطك',
  'how1': 'يرسم الجميع الشيء المضحك نفسه', 'how2': 'تختفي خطوطك وأنت ترسم', 'how3': 'ثم صوّتوا للأجمل',
  'rounds': 'كم رسمة لكل واحد', 'lines': { one: 'خط واحد على الورقة', two: 'خطان على الورقة', few: '{n} خطوط على الورقة', many: '{n} خطاً على الورقة', other: '{n} خط على الورقة' }, 'here': 'ارسم هنا، وسيختفي الحبر', 'done': 'أرِها للجميع', 'pass': 'سلّم ورقة بيضاء: فن حديث', 'sent': 'وصلت رسمتك. ستراها مع البقية.',
  'yours': 'رسمتك', 'votes': { one: 'صوت واحد', two: 'صوتان', few: '{n} أصوات', many: '{n} صوتاً', other: '{n} صوت' }, 'pick': 'الرسمة {n}', 'best': 'الأجمل', 'bests': 'الأجمل', 'rest': 'البقية', 'blank': 'ورقة بيضاء', 'few': 'رسمة واحدة فقط هذه المرة',
  'now.draw': 'ارسمها، ولن ترى خطوطك', 'now.hold': 'اتركوا الأقلام!', 'now.vote': 'اضغط على الأجمل، غير رسمتك', 'now.look': 'يرسمون بلا حبر', 'now.judge': 'يختارون الأجمل', 'now.end': 'هذه الرسومات وأصحابها',
};
