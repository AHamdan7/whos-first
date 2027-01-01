import type { Phrase } from '../../words';

export const en = {
  'name': 'Big Quiz', 'line': 'Questions about everything, for everyone',
  'how1': 'Pick the answer you think is right', 'how2': 'Change it until the time is up', 'how3': 'Use your double once, when you’re sure',
  'rounds': 'Questions', 'packs': 'What about?', 'all': 'A bit of everything',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'المسابقة الكبرى', 'line': 'أسئلة في كل شيء، وللجميع',
  'how1': 'اختر الجواب الذي تظنه صحيحاً', 'how2': 'تستطيع تغييره حتى ينتهي الوقت', 'how3': 'ضاعف نقاطك مرة واحدة عندما تتأكد',
  'rounds': 'عدد الأسئلة', 'packs': 'عن ماذا؟', 'all': 'من كل شيء',
};
