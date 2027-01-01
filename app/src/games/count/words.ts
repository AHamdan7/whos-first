import type { Phrase } from '../../words';

export const en = {
  'name': 'Count Us In', 'line': 'Guess how many we make, all of us together',
  'how1': 'Say your own number. It stays secret', 'how2': 'Guess what we all add up to', 'how3': 'Closest to the real total wins',
  'rounds': 'Questions', 'yours': 'Your own number', 'home': 'Share a home? One of you counts, the others say 0.', 'all': 'All of us together, you think', 'skip': 'I’d rather not say mine', 'unskip': 'Say mine after all', 'send': 'Send', 'sent': 'You guessed {n}',
  'total': 'All together', 'guess': 'guessed {n}', 'nobody': 'Nobody guessed this time', 'people': { one: '{n} person answered', other: '{n} people answered' },
  'now.ask': 'Your number, then your guess', 'now.best': 'You were the closest!', 'now.they': '{name} was the closest', 'now.tie': 'The closest guesses', 'now.none': 'Here’s the total',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'كم نحن؟', 'line': 'خمّن مجموعنا كلنا معاً',
  'how1': 'قل رقمك أنت، ويبقى سراً', 'how2': 'خمّن مجموعنا كلنا', 'how3': 'يفوز الأقرب إلى المجموع الحقيقي',
  'rounds': 'عدد الأسئلة', 'yours': 'رقمك أنت', 'home': 'تسكنون معاً؟ يعدّ واحد منكم، والباقون يقولون 0.', 'all': 'مجموعنا كلنا برأيك', 'skip': 'أفضّل ألا أقول رقمي', 'unskip': 'سأقول رقمي', 'send': 'إرسال', 'sent': 'خمّنت {n}',
  'total': 'المجموع', 'guess': 'خمّن {n}', 'nobody': 'لم يخمّن أحد هذه المرة', 'people': { one: 'أجاب شخص واحد ({n})', two: 'أجاب شخصان ({n})', few: 'أجاب {n} أشخاص', many: 'أجاب {n} شخصاً', other: 'أجاب {n} شخص' },
  'now.ask': 'رقمك، ثم تخمينك', 'now.best': 'كنت الأقرب!', 'now.they': 'الأقرب: {name}', 'now.tie': 'أقرب التخمينات', 'now.none': 'هذا هو المجموع',
};
