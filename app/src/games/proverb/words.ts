import type { Phrase } from '../../words';

export const en = {
  'name': 'Finish the Saying', 'line': 'How does the old saying end?',
  'how1': 'Read the start of the saying', 'how2': 'Pick how it really ends', 'how3': 'Then see what it means',
  'rounds': 'Sayings',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'أكمل المثل', 'line': 'كيف ينتهي المثل القديم؟',
  'how1': 'اقرأ أول المثل', 'how2': 'اختر نهايته الصحيحة', 'how3': 'ثم اقرأ معناه',
  'rounds': 'عدد الأمثال',
};
