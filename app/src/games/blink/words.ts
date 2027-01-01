import type { Phrase } from '../../words';

export const en = {
  'name': 'Blink', 'line': 'Look well, then the light goes out',
  'how1': 'Look closely at everything', 'how2': 'The light goes out. One question', 'how3': 'Tap what you remember',
  'many': 'How many of these were there?', 'gone': 'Which one was not there?', 'next': 'What stood just to the right of this?', 'answers': 'Answers',
  'now.look': 'Remember what you see', 'now.seen': 'Everyone is looking', 'now.ask': 'What do you remember?', 'now.watch': 'They’re trying to remember', 'now.change': 'You can still change it',
  'now.right': 'You remembered!', 'now.wrong': 'Not this time', 'now.no': 'No answer this time', 'now.was': 'This is how it was', 'none': 'Nobody remembered that one',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'لمح البصر', 'line': 'انظر جيداً قبل أن ينطفئ الضوء',
  'how1': 'انظر إلى كل شيء بانتباه', 'how2': 'ينطفئ الضوء، ثم سؤال واحد', 'how3': 'اختر ما تتذكّره',
  'many': 'كم واحداً من هذا كان هناك؟', 'gone': 'أيّ من هذه لم يكن هناك؟', 'next': 'ماذا كان على يمين هذا مباشرة؟', 'answers': 'الأجوبة',
  'now.look': 'تذكّر ما تراه', 'now.seen': 'الكل ينظر الآن', 'now.ask': 'ماذا تتذكّر؟', 'now.watch': 'إنهم يحاولون التذكّر', 'now.change': 'ما زلت تستطيع تغييره',
  'now.right': 'ذاكرتك قوية!', 'now.wrong': 'ليس هذه المرة', 'now.no': 'لا جواب هذه المرة', 'now.was': 'هكذا كان المشهد', 'none': 'لم يتذكّر أحد هذه المرة',
};
