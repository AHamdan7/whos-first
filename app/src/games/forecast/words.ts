import type { Phrase } from '../../words';

export const en = {
  'name': 'Family Forecast', 'line': 'Guess what most of us will say',
  'how1': 'First, your own honest answer', 'how2': 'Then guess what most people will say', 'how3': 'Guess it right and you score',
  'rounds': 'Questions', 'for.me': 'What do you say?', 'for.them': 'What will most of us say?', 'to.me': 'Change my answer', 'to.them': 'Change my guess', 'change': 'You can still change both', 'read': 'They read the family right',
  'now.me': 'First, your answer', 'now.them': 'Now guess: what will most say?', 'now.right': 'You read us right!', 'now.wrong': 'Most of us said something else', 'now.seen': 'Here’s what we said', 'now.none': 'Nobody answered this time',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'توقّعات العائلة', 'line': 'خمّن ماذا سيقول معظمنا',
  'how1': 'أولاً، جوابك أنت بصراحة', 'how2': 'ثم خمّن ماذا سيقول معظم الناس', 'how3': 'إذا عرفت رأي العائلة تكسب النقاط',
  'rounds': 'عدد الأسئلة', 'for.me': 'ما جوابك أنت؟', 'for.them': 'وماذا سيقول معظمنا؟', 'to.me': 'تغيير جوابي', 'to.them': 'تغيير تخميني', 'change': 'ما زلت تستطيع تغيير الاثنين', 'read': 'هؤلاء عرفوا رأي العائلة',
  'now.me': 'جوابك أنت أولاً', 'now.them': 'والآن: ماذا سيقول معظمنا؟', 'now.right': 'عرفت رأي العائلة!', 'now.wrong': 'معظمنا قال شيئاً آخر', 'now.seen': 'هذا ما قلناه', 'now.none': 'لم يجب أحد هذه المرة',
};
