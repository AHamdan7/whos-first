import type { Phrase } from '../../words';

export const en = {
  'name': 'Count Us In', 'line': 'Guess how many we make, all of us together',
  'how1': 'Type your own number. No one sees whose it is', 'how2': 'Guess what we all add up to', 'how3': 'Closest to the real total wins',
  'rounds': 'Questions', 'yours': 'Your own number', 'home': 'Share a home? One of you counts, the others say 0.', 'all': 'All of us together, you think', 'skip': 'I’d rather not say mine', 'unskip': 'Say mine after all', 'send': 'Send',
  'total': 'All together', 'guess': 'guessed {n}', 'nobody': 'Nobody guessed this time', 'people': { one: '{n} person answered', other: '{n} people answered' },
  'then': 'Next', 'change': 'Change my number', 'mine': 'You: {n}', 'most': 'The most here is {n}', 'now.ask': 'First, your own number', 'now.all': 'Now guess for everyone together', 'now.best': 'You were the closest!', 'now.they': '{name} was the closest', 'now.tie': 'The closest guesses', 'now.none': 'Here’s the total',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'كم نحن؟', 'line': 'خمّن مجموعنا كلنا معاً',
  'how1': 'اكتب رقمك أنت. لن يعرف أحد أنه لك', 'how2': 'خمّن مجموعنا كلنا', 'how3': 'يفوز الأقرب إلى المجموع الحقيقي',
  'rounds': 'عدد الأسئلة', 'yours': 'رقمك أنت', 'home': 'تسكنون معاً؟ يعدّ واحد منكم، والباقون يقولون 0.', 'all': 'مجموعنا كلنا برأيك', 'skip': 'أفضّل ألا أقول رقمي', 'unskip': 'سأقول رقمي', 'send': 'إرسال',
  'total': 'المجموع', 'guess': 'التخمين: {n}', 'nobody': 'لم يخمّن أحد هذه المرة', 'people': { one: 'أجاب شخص واحد ({n})', two: 'أجاب شخصان ({n})', few: 'أجاب {n} أشخاص', many: 'أجاب {n} شخصاً', other: 'أجاب {n} شخص' },
  'then': 'التالي', 'change': 'تغيير رقمي', 'mine': 'أنت: {n}', 'most': 'الحد الأقصى هنا {n}', 'now.ask': 'أولاً، رقمك أنت', 'now.all': 'والآن خمّن مجموعنا كلنا', 'now.best': 'كنت الأقرب!', 'now.they': 'الأقرب: {name}', 'now.tie': 'أقرب التخمينات', 'now.none': 'هذا هو المجموع',
};
