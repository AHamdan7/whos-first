import type { Phrase } from '../../words';

export const en = {
  'name': 'Family Quiz', 'line': 'A quiz one of us wrote, about us',
  'how1': 'Read the question first', 'how2': 'Then pick your answer. Faster earns more', 'how3': 'Right again and again earns extra',
  'read': 'Time to read', 'secs': 'Time to answer', 'gap': 'After each answer', 'tap': 'I tap', 's': '{n} s', 'less': 'Less time', 'plus': 'More time', 'tip': 'Zero means it waits for you to tap.',
  'none': 'Nobody has written a quiz yet',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'مسابقة العائلة', 'line': 'مسابقة كتبها واحد منا، عنّا نحن',
  'how1': 'اقرأ السؤال أولاً', 'how2': 'ثم اختر جوابك، والأسرع يكسب أكثر', 'how3': 'الأجوبة الصحيحة المتتالية تكسب أكثر',
  'read': 'وقت القراءة', 'secs': 'وقت الجواب', 'gap': 'بعد كل جواب', 'tap': 'بالضغط', 's': '{n} ث', 'less': 'وقت أقل', 'plus': 'وقت أكثر', 'tip': 'الصفر يعني أن ينتظر حتى تضغط أنت.',
  'none': 'لم يكتب أحد مسابقة بعد',
};
