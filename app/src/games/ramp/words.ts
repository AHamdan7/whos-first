import type { Phrase } from '../../words';

export const en = {
  'name': 'Ramp Roll', 'line': 'Roll nine balls up the ramp, into the rings',
  'how1': 'Flick up: harder goes further', 'how2': 'Small rings, big points', 'how3': 'The ninth ball is gold: it counts double',
  'now.play': 'Flick the ball up the ramp', 'now.harder': 'Flick it up a bit harder', 'now.roll': 'There it goes…', 'now.gold': 'The gold one! It counts double', 'now.again': 'Too soft. Try that one again', 'now.lost': 'It rolled back. On to the next', 'now.in': '{n} for you', 'now.fifty': 'Fifty! Lovely', 'now.hundred': 'The hundred! What a ball!',
  'score': 'Your score {n}. Balls so far: {list}', 'balls': 'Ball {n} of 9',
  'best': 'A {n}!', 'best.hundred': 'Into the hundred!',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'الكرة والمنحدر', 'line': 'دحرج تسع كرات على المنحدر إلى الحلقات',
  'how1': 'ادفع إلى الأعلى: الأقوى تصل أبعد', 'how2': 'حلقات صغيرة ونقاط كبيرة', 'how3': 'الكرة التاسعة ذهبية، ونقاطها مضاعفة',
  'now.play': 'ادفع الكرة إلى أعلى المنحدر', 'now.harder': 'ادفعها إلى الأعلى بقوة أكبر', 'now.roll': 'ها هي تنطلق…', 'now.gold': 'الكرة الذهبية! نقاطها مضاعفة', 'now.again': 'ضعيفة قليلاً. أعد رميها', 'now.lost': 'رجعت الكرة. إلى التالية', 'now.in': 'لك {n}', 'now.fifty': 'خمسون! رائع', 'now.hundred': 'المئة! يا لها من رمية!',
  'score': 'نقاطك {n}. الكرات حتى الآن: {list}', 'balls': 'الكرة {n} من 9',
  'best': 'رمية بـ {n}!', 'best.hundred': 'في حلقة المئة!',
};
