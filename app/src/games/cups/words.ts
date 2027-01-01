import type { Phrase } from '../../words';

export const en = {
  'name': 'Cup Toss', 'line': 'Ten glasses of lemonade, and one small ball',
  'how1': 'Flick the ball into a glass', 'how2': 'Flick softly: a bounce first counts double', 'how3': 'Clear all ten before the time runs out',
  'now.play': 'Flick the ball into a glass', 'now.harder': 'Flick it up a bit harder', 'now.hot': 'You can’t miss! 20 for each now', 'now.bounce': 'Try a soft one: a bounce is double', 'now.clear': 'All ten! Here come ten more',
  'score': 'Your score {n}. {left} seconds left. {run} in a row', 'secs': 'Seconds', 'row': 'In a row', 'left': 'Glasses left: {n}',
  'best.bounce': 'Off the table, and in!', 'best.in': 'Straight in!',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'رمي الأكواب', 'line': 'عشرة أكواب ليموناضة وكرة صغيرة',
  'how1': 'ارمِ الكرة في أحد الأكواب', 'how2': 'ارمِ بلطف: إن ارتدّت عن الطاولة تضاعفت النقاط', 'how3': 'أفرغ الطاولة من الأكواب قبل انتهاء الوقت',
  'now.play': 'ارمِ الكرة في أحد الأكواب', 'now.harder': 'ادفعها إلى الأعلى بقوة أكبر', 'now.hot': 'رمياتك لا تخطئ! 20 لكل كوب', 'now.bounce': 'جرّب رمية خفيفة: الارتداد يضاعف', 'now.clear': 'العشرة كلها! وإليك عشرة أخرى',
  'score': 'نقاطك {n}. بقي {left} ثانية. {run} على التوالي', 'secs': 'الثواني', 'row': 'على التوالي', 'left': 'الأكواب الباقية: {n}',
  'best.bounce': 'ارتدّت ثم دخلت!', 'best.in': 'دخلت مباشرة!',
};
