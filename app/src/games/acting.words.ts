import type { Phrase } from '../words';

// What Charades and Forehead both say.
export const en = {
  'k.animal': 'Animal', 'k.action': 'Something you do', 'k.job': 'Job', 'k.food': 'Food', 'k.place': 'Place', 'k.film': 'Film or show', 'k.person': 'Famous person', 'k.home': 'At home', 'k.saying': 'Saying', 'k.house': 'Around the house', 'k.thing': 'Anything',
  'who': 'Who plays with whom', 'each': 'Everyone alone', 'teams': 'In teams', 'secs': 'Time for a turn', 'level': 'Words', 'easy': 'Easy', 'mixed': 'Mixed', 'many': 'Who gets a turn', 'all': 'Everyone', 'half': 'Half tonight', 'kinds': 'Kinds of word', 'least': 'Keep at least two kinds',
  'got': { one: '{name}: {n} word', other: '{name}: {n} words' }, 'zero': 'None this time. Good try!', 'miss': 'Time ran out', 'pass': 'Passed', 'next': 'Next turn', 'last': 'See who won', 'list': 'The words', 'talk': 'A word slipped out',
  'not': 'Not this time', 'not.t': 'Skip your turn?', 'not.b': 'Somebody else goes now. It may come back to you later.', 'not.stay': 'No, I’ll do it', 'not.go': 'Yes, skip it',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'k.animal': 'حيوان', 'k.action': 'شيء نفعله', 'k.job': 'مهنة', 'k.food': 'طعام', 'k.place': 'مكان', 'k.film': 'فيلم أو برنامج', 'k.person': 'شخص مشهور', 'k.home': 'في البيت', 'k.saying': 'مثل أو قول', 'k.house': 'أغراض البيت', 'k.thing': 'أي شيء',
  'who': 'من يلعب مع من', 'each': 'كل واحد وحده', 'teams': 'في فرق', 'secs': 'وقت الدور', 'level': 'الكلمات', 'easy': 'سهلة', 'mixed': 'منوّعة', 'many': 'من يأخذ دوراً', 'all': 'الجميع', 'half': 'نصفنا الليلة', 'kinds': 'أنواع الكلمات', 'least': 'اترك نوعين على الأقل',
  'got': { one: '{name}: كلمة واحدة', two: '{name}: كلمتان', few: '{name}: {n} كلمات', many: '{name}: {n} كلمة', other: '{name}: {n} كلمة' }, 'zero': 'لا شيء هذه المرة. محاولة جيدة!', 'miss': 'انتهى الوقت', 'pass': 'تجاوزناها', 'next': 'الدور التالي', 'last': 'لنرَ من فاز', 'list': 'الكلمات', 'talk': 'أفلتت كلمة',
  'not': 'ليس هذه المرة', 'not.t': 'هل تؤجّل دورك؟', 'not.b': 'يلعب شخص آخر الآن، وقد يعود إليك الدور لاحقاً.', 'not.stay': 'لا، سألعب', 'not.go': 'نعم، أجّله',
};
