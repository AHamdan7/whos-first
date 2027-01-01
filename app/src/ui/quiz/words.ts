import type { Phrase } from '../../words';

// What the question screens say, whichever of the five games it is.
export const en = {
  'bigger': 'Make the picture bigger', 'smaller': 'Make the picture smaller', 'picture': 'The picture is on its way',
  'answers': 'Answers', 'in': { one: '1 of {of} has answered', other: '{n} of {of} have answered' }, 'none.in': 'Nobody has answered yet',
  'double': 'Double points', 'x2': 'Use my double', 'x2.b': '20 points instead of 10. Once a game', 'x2.on': 'Doubled: 20 points if you’re right',
  'true': 'True', 'false': 'False', 'yours': 'Your number', 'lock': 'Send', 'change': 'Change it', 'yes': 'You said {n}', 'answer': 'The answer', 'nearest': 'The nearest',
  'run': { one: 'Right', other: '{n} right in a row' }, 'total': { one: '1 point', other: '{n} points' }, 'of.top': 'In the lead',
  'next': 'Next question', 'last': 'See the results', 'show': 'Show the answers', 'moves': '{name} moves us on', 'fun': 'Just for fun', 'write': 'By {name}',
  'now.read': 'Read the question', 'now.pick': 'Pick your answer', 'now.tf': 'True or false?', 'now.num': 'Type your number', 'now.vote': 'Which one is it?', 'now.who': 'Pick someone', 'now.end': 'Finish the saying', 'now.change': 'You can still change it',
  'now.yours': 'Your question. They’re answering it', 'now.right': 'That’s right!', 'now.near': 'You were the nearest!', 'now.close': 'So close!', 'now.wrong': 'Not this time', 'now.no': 'No answer this time', 'now.seen': 'Here’s the answer', 'now.said': 'Here’s what we said', 'now.tie': 'It’s a tie!', 'now.nobody': 'Nobody voted',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'bigger': 'كبّر الصورة', 'smaller': 'صغّر الصورة', 'picture': 'الصورة في الطريق',
  'answers': 'الأجوبة', 'in': { one: 'أجاب واحد من {of}', two: 'أجاب {n} من {of}', few: 'أجاب {n} من {of}', many: 'أجاب {n} من {of}', other: 'أجاب {n} من {of}' }, 'none.in': 'لم يجب أحد بعد',
  'double': 'نقاط مضاعفة', 'x2': 'ضاعِف نقاطي', 'x2.b': '20 نقطة بدل 10، مرة واحدة في اللعبة', 'x2.on': 'مضاعفة: 20 نقطة إن كان جوابك صحيحاً',
  'true': 'صح', 'false': 'خطأ', 'yours': 'رقمك', 'lock': 'إرسال', 'change': 'غيّر الرقم', 'yes': 'قلت {n}', 'answer': 'الجواب', 'nearest': 'الأقرب',
  'run': { one: 'جواب صحيح', two: 'صحيحان متتاليان', few: '{n} صحيحة متتالية', many: '{n} صحيحاً متتالياً', other: '{n} صحيح متتالٍ' }, 'total': { one: 'نقطة واحدة', two: 'نقطتان', few: '{n} نقاط', many: '{n} نقطة', other: '{n} نقطة' }, 'of.top': 'في المقدمة',
  'next': 'السؤال التالي', 'last': 'إلى النتائج', 'show': 'أظهر الأجوبة', 'moves': 'ننتقل عندما يضغط {name}', 'fun': 'للمرح فقط', 'write': 'من كتابة {name}',
  'now.read': 'اقرأ السؤال', 'now.pick': 'اختر جوابك', 'now.tf': 'صح أم خطأ؟', 'now.num': 'اكتب رقمك', 'now.vote': 'ماذا تختار؟', 'now.who': 'اختر شخصاً', 'now.end': 'أكمل المثل', 'now.change': 'ما زلت تستطيع تغييره',
  'now.yours': 'هذا سؤالك، وهم يجيبون عنه', 'now.right': 'جواب صحيح!', 'now.near': 'كنت الأقرب!', 'now.close': 'قريب جداً!', 'now.wrong': 'ليس هذه المرة', 'now.no': 'لا جواب هذه المرة', 'now.seen': 'هذا هو الجواب', 'now.said': 'هذا ما قلناه', 'now.tie': 'تعادل!', 'now.nobody': 'لم يصوّت أحد',
};
