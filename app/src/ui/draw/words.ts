import type { Phrase } from '../../words';

export const en = {
  'pens': 'Colours and sizes', 'c0': 'Black', 'c1': 'Red', 'c2': 'Orange', 'c3': 'Yellow', 'c4': 'Green', 'c5': 'Light blue', 'c6': 'Blue', 'c7': 'Purple', 'c8': 'Pink', 'c9': 'Brown', 'c10': 'Rubber',
  'w0': 'Thin line', 'w1': 'Medium line', 'w2': 'Thick line', 'undo': 'Undo', 'clear': 'Clear the paper',
  'paper': 'The drawing', 'here': 'Draw here with your finger', 'again': 'See it drawn again',
  'album': 'Tonight’s drawings', 'by': '{name} drew this', 'share': 'Share this drawing', 'share.all': 'Share them all', 'saved': 'Saved to your downloads', 'no': 'This phone can’t share pictures', 'shut': 'Close',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'pens': 'الألوان والأحجام', 'c0': 'أسود', 'c1': 'أحمر', 'c2': 'برتقالي', 'c3': 'أصفر', 'c4': 'أخضر', 'c5': 'أزرق فاتح', 'c6': 'أزرق', 'c7': 'بنفسجي', 'c8': 'زهري', 'c9': 'بني', 'c10': 'ممحاة',
  'w0': 'خط رفيع', 'w1': 'خط متوسط', 'w2': 'خط عريض', 'undo': 'تراجع', 'clear': 'امسح الورقة',
  'paper': 'الرسمة', 'here': 'ارسم هنا بإصبعك', 'again': 'شاهدها تُرسم من جديد',
  'album': 'رسومات الليلة', 'by': 'رسمها {name}', 'share': 'شارك هذه الرسمة', 'share.all': 'شاركها كلها', 'saved': 'حُفظت في التنزيلات', 'no': 'هذا الهاتف لا يستطيع مشاركة الصور', 'shut': 'إغلاق',
};
