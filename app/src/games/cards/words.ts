import type { Phrase } from '../../words';

export const en = {
  'name': 'Colour Clash', 'line': 'Get rid of your cards before anyone else does',
  'how1': 'Match the colour or the sign', 'how2': 'Special cards turn the table on someone', 'how3': 'Two cards left? Say “Last card!”',
  'col0': 'Red', 'col1': 'Yellow', 'col2': 'Green', 'col3': 'Blue',
  'v.skip': 'skip', 'v.rev': 'turn round', 'v.+2': 'plus 2', 'v.any': 'Any colour', 'v.+4': 'Plus 4, any colour', 'card': '{c} {v}', 'card.ok': '{card}, you can play it',
  'rounds': 'Rounds', 'goal': 'To 500', 'sides': 'Who plays', 'solo': 'Each alone', 'teams': 'In teams', 'bots': 'Computer players', 'who': 'In a team, who chooses', 'any': 'Anyone', 'cap': 'The captain', 'pile': 'Answer a +2 with a +2', 'no': 'No', 'yes': 'Yes',
  'role': 'I’ll be captain', 'role.is': '{name} is captain',
  'now.deal': 'Dealing the cards', 'now.play': 'Your turn: play a card', 'now.none': 'Nothing fits. Take a card', 'now.again': 'Tap it again to play it', 'now.kept': 'Play it, or keep it', 'now.col': 'Choose a colour', 'now.dare': 'Take 4, or challenge', 'now.pend': 'Take {n}, or add to them', 'now.take': 'Take {n}', 'now.say': 'Say “Last card!” now',
  'now.next': '{name}’s turn, then you', 'now.capt': '{name} chooses for your team', 'now.won': 'You won!', 'now.wonT': 'Your team won!', 'now.they': '{name} won', 'now.sent': 'Well played',
  'take': 'Take a card', 'takeN': 'Take {n}', 'play': 'Play it', 'keep': 'Keep it', 'dare': 'Challenge', 'say': 'Last card!', 'catch': 'Catch {name}',
  'cards': { one: '{n} card', other: '{n} cards' }, 'seat': '{name}, {cards}', 'last': 'Last card',
  'dare.q': 'Did {name} still have {c}?', 'dare.b': 'If so, they take the 4. If not, you take 6.', 'pick': 'Which colour now?', 'pick.first': 'You start. Which colour?', 'bluff': 'You still have {c}. If they challenge you, you take the 4.', 'back': 'Not yet',
  'm.slow': 'Too slow', 'm.caught': 'Caught!', 'm.bluff': 'Bluff!', 'm.fair': 'It was fair', 'm.last': 'Last card!',
  'help': 'What the cards do', 'h.num': 'Play it on the same colour, or the same number', 'h.skip': 'The next person misses a turn', 'h.rev': 'Play goes the other way', 'h.+2': 'The next person takes 2 and misses a turn', 'h.any': 'Play it any time, and choose the colour', 'h.+4': 'Choose the colour, and the next person takes 4. Fair only if you have none of the colour on the table', 'h.last': 'When you have two cards left, press “Last card!” before you play. Forget, and anyone can catch you: 2 more cards.',
  'tip': 'Tap a card to show it to your team', 'nobody': 'Nobody played a card', 'plus': '+{n}', 'pts': 'from the cards left',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'صراع الألوان', 'line': 'تخلّص من أوراقك قبل الجميع',
  'how1': 'طابق اللون أو الرمز', 'how2': 'أوراق خاصة تقلب الطاولة', 'how3': 'بقيت ورقتان؟ قل «آخر ورقة!»',
  'col0': 'أحمر', 'col1': 'أصفر', 'col2': 'أخضر', 'col3': 'أزرق',
  'v.skip': 'تخطٍّ', 'v.rev': 'عكس الاتجاه', 'v.+2': 'زائد 2', 'v.any': 'أي لون', 'v.+4': 'زائد 4، أي لون', 'card': '{v} {c}', 'card.ok': '{card}، يمكنك لعبها',
  'rounds': 'الجولات', 'goal': 'حتى 500', 'sides': 'من يلعب', 'solo': 'كلٌّ وحده', 'teams': 'فرق', 'bots': 'لاعبو الكمبيوتر', 'who': 'من يختار في الفريق', 'any': 'أي لاعب', 'cap': 'القائد', 'pile': 'الرد على +2 بورقة +2', 'no': 'لا', 'yes': 'نعم',
  'role': 'أنا القائد', 'role.is': 'القائد: {name}',
  'now.deal': 'جارٍ توزيع الورق', 'now.play': 'دورك: العب ورقة', 'now.none': 'لا ورقة تناسب. اسحب ورقة', 'now.again': 'اضغطها مرة ثانية لتلعبها', 'now.kept': 'العبها أو احتفظ بها', 'now.col': 'اختر لوناً', 'now.dare': 'اسحب 4 أو تحدَّ', 'now.pend': 'اسحب {n} أو زد عليها', 'now.take': 'اسحب {n}', 'now.say': 'قل «آخر ورقة!» الآن',
  'now.next': 'دور {name}، ثم دورك', 'now.capt': 'القائد يختار لفريقك: {name}', 'now.won': 'فزت!', 'now.wonT': 'فاز فريقك!', 'now.they': 'الفوز: {name}', 'now.sent': 'لعبة جيدة',
  'take': 'اسحب ورقة', 'takeN': 'اسحب {n}', 'play': 'العبها', 'keep': 'احتفظ بها', 'dare': 'أتحدّاك', 'say': 'آخر ورقة!', 'catch': 'أمسكتك يا {name}',
  'cards': { one: 'ورقة واحدة', two: 'ورقتان', few: '{n} أوراق', many: '{n} ورقة', other: '{n} ورقة' }, 'seat': '{name}، {cards}', 'last': 'آخر ورقة',
  'dare.q': 'هل بقي لدى {name} لون {c}؟', 'dare.b': 'إذا نعم فالسحب على الطرف الآخر: 4. وإذا لا فاسحب أنت 6.', 'pick': 'أي لون الآن؟', 'pick.first': 'أنت تبدأ. أي لون؟', 'bluff': 'ما زال لديك لون {c}. إذا تحدّاك أحد فاسحب أنت الـ 4.', 'back': 'ليس الآن',
  'm.slow': 'انتهى الوقت', 'm.caught': 'أمسكتك!', 'm.bluff': 'خدعة!', 'm.fair': 'كانت صحيحة', 'm.last': 'آخر ورقة!',
  'help': 'ماذا تفعل الأوراق', 'h.num': 'العبها على اللون نفسه أو الرقم نفسه', 'h.skip': 'التالي يخسر دوره', 'h.rev': 'ينعكس اتجاه اللعب', 'h.+2': 'التالي يسحب ورقتين ويخسر دوره', 'h.any': 'العبها متى شئت واختر اللون', 'h.+4': 'اختر اللون، والتالي يسحب 4. لا تصح إلا إذا لم يكن لديك شيء من اللون الموجود', 'h.last': 'عندما تبقى معك ورقتان اضغط «آخر ورقة!» قبل أن تلعب. وإن نسيت فقد يمسك بك أحد: ورقتان إضافيتان.',
  'tip': 'اضغط ورقة لتقترحها على فريقك', 'nobody': 'لم يلعب أحد', 'plus': '+{n}', 'pts': 'من الأوراق الباقية',
};
