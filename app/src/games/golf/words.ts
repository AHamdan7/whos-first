import type { Phrase } from '../../words';

export const en = {
  'name': 'Mini Golf', 'line': 'Little holes, big arguments',
  'how1': 'Pull back anywhere, then let go', 'how2': 'Sand slows it. Water costs one more stroke', 'how3': 'Fewest strokes wins. Eight is the most',
  'now.play': 'Pull back, then let go', 'now.more': 'Again, from where it stopped', 'now.back': 'Back to where you hit it from', 'now.roll': 'There it goes…', 'now.ace': 'Hole in one!', 'now.under': { one: 'In! Just 1 stroke', other: 'In! Just {n} strokes' }, 'now.par': { one: 'In, with 1 stroke. That’s par', other: 'In, with {n} strokes. That’s par' }, 'now.in': { one: 'In, with 1 stroke', other: 'In, with {n} strokes' }, 'now.wet': 'In the water! One more stroke', 'now.most': 'That’s eight. On to the next',
  'hole.cedar': 'Hole {n}: Cedar Hill', 'hole.corner': 'Hole {n}: The Square', 'hole.dunes': 'Hole {n}: The Dunes', 'hole.bank': 'Hole {n}: Off the Wall', 'hole.slope': 'Hole {n}: Downhill', 'hole.harbour': 'Hole {n}: The Harbour', 'hole.gate': 'Hole {n}: The Garden Gate', 'hole.tunnel': 'Hole {n}: The Tunnel', 'hole.caravan': 'Hole {n}: The Caravan',
  'holes': 'Holes', 'par': 'Par {n}', 'card': 'Hole {n} of {of}, par {par}, strokes {s}. {list}', 'card.one': 'Hole {n}: {s}, par {par}', 'so': 'So far',
  'best.ace': 'Hole in one!', 'best.far': 'In from {m} metres!',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'غولف مصغّر', 'line': 'حفر صغيرة ومنافسة كبيرة',
  'how1': 'اسحب إصبعك إلى الخلف ثم اتركه', 'how2': 'الرمل يبطئها، والماء يكلّفك ضربة إضافية', 'how3': 'الأقل ضربات يفوز، والحد الأقصى ثمانٍ',
  'now.play': 'اسحب إلى الخلف ثم اترك', 'now.more': 'مرة أخرى، من حيث توقفت', 'now.back': 'عادت إلى حيث ضربتها', 'now.roll': 'ها هي تتدحرج…', 'now.ace': 'من ضربة واحدة!', 'now.under': { one: 'دخلت! بضربة واحدة فقط', two: 'دخلت! بضربتين فقط', few: 'دخلت! بـ{n} ضربات فقط', many: 'دخلت! بـ{n} ضربة فقط', other: 'دخلت! بـ{n} ضربة فقط' }, 'now.par': { one: 'دخلت بضربة، وهذا هو المعدّل', two: 'دخلت بضربتين، وهذا هو المعدّل', few: 'دخلت بـ{n} ضربات، وهذا هو المعدّل', many: 'دخلت بـ{n} ضربة، وهذا هو المعدّل', other: 'دخلت بـ{n} ضربة، وهذا هو المعدّل' }, 'now.in': { one: 'دخلت بضربة واحدة', two: 'دخلت بضربتين', few: 'دخلت بـ{n} ضربات', many: 'دخلت بـ{n} ضربة', other: 'دخلت بـ{n} ضربة' }, 'now.wet': 'في الماء! ضربة إضافية', 'now.most': 'ثماني ضربات. إلى الحفرة التالية',
  'hole.cedar': 'الحفرة {n}: تلة الأرز', 'hole.corner': 'الحفرة {n}: الساحة', 'hole.dunes': 'الحفرة {n}: الكثبان', 'hole.bank': 'الحفرة {n}: عن الحائط', 'hole.slope': 'الحفرة {n}: المنحدر', 'hole.harbour': 'الحفرة {n}: الميناء', 'hole.gate': 'الحفرة {n}: بوابة الحديقة', 'hole.tunnel': 'الحفرة {n}: النفق', 'hole.caravan': 'الحفرة {n}: القافلة',
  'holes': 'الحفر', 'par': 'المعدّل {n}', 'card': 'الحفرة {n} من {of}، المعدّل {par}، الضربات {s}. {list}', 'card.one': 'الحفرة {n}: {s}، المعدّل {par}', 'so': 'حتى الآن',
  'best.ace': 'من ضربة واحدة!', 'best.far': 'أدخلها من بُعد {m} متر!',
};
