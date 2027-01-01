import type { Phrase } from '../../words';

export const en = {
  'name': 'Letter Rush', 'line': 'One letter, and a word for every box',
  'how1': 'A letter turns over', 'how2': 'Fill each box with words starting with it', 'how3': 'A word nobody else wrote scores double',
  'script': 'Letters in', 'both': 'Both', 'en': 'English', 'ar': 'عربي', 'time': 'Time to write', 'boxes': 'Boxes', 'least': 'Keep at least three boxes',
  'name.c': 'Name', 'animal': 'Animal', 'thing': 'Thing', 'food': 'Food', 'country': 'Country', 'city': 'City', 'colour': 'Colour', 'job': 'Job', 'famous': 'Famous person', 'sport': 'Sport or game',
  'next': 'Next', 'done': 'Done!', 'left': { one: '{n} box left', other: '{n} boxes left' }, 'full': 'All full', 'start': '{l}…', 'bad': 'Start it with {l}', 'short': 'One letter isn’t a word', 'empty': 'Empty', 'edit': 'Change something',
  'or': '{a} or {b}', 'stopped': '{name} is done. Hurry!', 'ready': 'Get your fingers ready', 'fill': 'You’ll fill these',
  'at': 'Box {n} of {of}', 'more': { one: '{n} more to rule it out', other: '{n} more to rule it out' }, 'out': 'Ruled out', 'notl': 'Doesn’t start with {l}', 'sure': 'Not sure?', 'nobody': 'Nobody wrote one', 'each': '{n} each',
  'yes': 'It counts', 'vote': 'We decide', 'no': 'It doesn’t', 'mine': 'I’m not sure about it', 'move': 'Next: {c}', 'sum': 'Add it all up', 'wait': '{name} moves it on', 'tapme': 'Tap an answer to settle it yourself',
  'round': 'This round', 'unsure': { one: '{n} person isn’t sure', other: '{n} people aren’t sure' },
  'now.spin': 'Here comes the letter', 'now.write': 'Fill your boxes', 'now.stop': '{name} is done. Hurry!', 'now.look': 'They’re filling their boxes', 'now.time': 'Time’s up!', 'now.check': 'Don’t believe one? Tap it', 'now.lead': 'Read them out, then move on', 'now.see': 'Checking the answers', 'now.sum': 'Points for this round',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'سباق الحروف', 'line': 'حرف واحد، وكلمة لكل خانة',
  'how1': 'ينكشف الحرف', 'how2': 'املأ كل خانة بكلمة تبدأ به', 'how3': 'الكلمة التي لم يكتبها غيرك بضعف النقاط',
  'script': 'الحروف', 'both': 'الاثنان', 'en': 'English', 'ar': 'عربي', 'time': 'وقت الكتابة', 'boxes': 'الخانات', 'least': 'أبقِ ثلاث خانات على الأقل',
  'name.c': 'اسم', 'animal': 'حيوان', 'thing': 'جماد', 'food': 'أكل', 'country': 'بلد', 'city': 'مدينة', 'colour': 'لون', 'job': 'مهنة', 'famous': 'شخص مشهور', 'sport': 'رياضة أو لعبة',
  'next': 'التالي', 'done': 'انتهيت!', 'left': { one: 'بقيت خانة واحدة', two: 'بقيت خانتان', few: 'بقيت {n} خانات', many: 'بقيت {n} خانة', other: 'بقيت {n} خانة' }, 'full': 'كلها مليئة', 'start': '{l}…', 'bad': 'ابدأها بـ {l}', 'short': 'الحرف وحده لا يكفي', 'empty': 'فارغة', 'edit': 'أريد تغيير شيء',
  'or': '{a} أو {b}', 'stopped': 'خانات {name} اكتملت. أسرعوا!', 'ready': 'جهّزوا أصابعكم', 'fill': 'ستملأ هذه الخانات',
  'at': 'الخانة {n} من {of}', 'more': { one: 'صوت واحد بعد لإلغائها', two: 'صوتان بعد لإلغائها', few: '{n} أصوات بعد لإلغائها', many: '{n} صوتاً بعد لإلغائها', other: '{n} صوت بعد لإلغائها' }, 'out': 'أُلغيت', 'notl': 'لا تبدأ بـ {l}', 'sure': 'غير متأكد؟', 'nobody': 'لم يكتب أحد شيئاً', 'each': '{n} لكل واحد',
  'yes': 'تُحسب', 'vote': 'نحن نقرر', 'no': 'لا تُحسب', 'mine': 'لست متأكداً منها', 'move': 'التالي: {c}', 'sum': 'اجمع النقاط', 'wait': 'الانتقال إلى التالي بيد {name}', 'tapme': 'اضغط على جواب لتحسمه بنفسك',
  'round': 'هذه الجولة', 'unsure': { one: 'شخص واحد غير متأكد', two: 'شخصان غير متأكدين', few: '{n} أشخاص غير متأكدين', many: '{n} شخصاً غير متأكدين', other: '{n} شخص غير متأكدين' },
  'now.spin': 'ها هو الحرف قادم', 'now.write': 'املأ خاناتك', 'now.stop': 'خانات {name} اكتملت. أسرعوا!', 'now.look': 'يملؤون خاناتهم الآن', 'now.time': 'انتهى الوقت!', 'now.check': 'لا تصدّق جواباً؟ اضغط عليه', 'now.lead': 'اقرأها بصوت عالٍ، ثم انتقل', 'now.see': 'نراجع الأجوبة', 'now.sum': 'نقاط هذه الجولة',
};
/** The phrase for a box. `name` is already the game's own. */
export const box = (c: string) => (c === 'name' ? 'name.c' : c) as keyof typeof en;
/** Every box there is, in the order they're asked. The same as in rules/content/letters.js, which is too big for the first download. */
export const BOXES = ['name', 'animal', 'thing', 'food', 'country', 'city', 'colour', 'job', 'famous', 'sport'], USUAL = BOXES.slice(0, 7);
