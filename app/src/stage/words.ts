import type { Phrase } from '../words';

export const en = {
  'now.soon': 'Ready?', 'now.up': 'Time’s up!', 'now.watch': 'Watching them play', 'now.cant': 'This phone can’t draw it. Watch here', 'now.done': 'Done! Waiting for the others', 'now.best': 'The best shot of the game', 'now.best.me': 'Your shot was the best!',
  'fun': 'Have another go, just for fun', 'fun.w': 'Have a go, just for fun', 'fun.b': 'Just for fun. This doesn’t count', 'fun.end': 'Scores', 'now.more': 'Another one, coming up',
  'easy': 'Easier aim', 'easy.on': 'Easier aim is on. Only you can see this', 'easy.off': 'Easier aim is off', 'score': 'Your score', 'live': 'Scores so far', 'shots': '{n} of {of}', 'of': 'Shot {n} of {of}', 'yet': 'Not started', 'in': 'Finished', 'best.by': '{name}', 'you': 'You', 'left': { one: '1 left', other: '{n} left' },
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'now.soon': 'مستعد؟', 'now.up': 'انتهى الوقت!', 'now.watch': 'تشاهدهم وهم يلعبون', 'now.cant': 'هاتفك لا يعرض اللعبة. تابع هنا', 'now.done': 'انتهيت! ننتظر الباقين', 'now.best': 'أجمل رمية في اللعبة', 'now.best.me': 'رميتك كانت الأجمل!',
  'fun': 'جولة أخرى للتسلية', 'fun.w': 'جرّب اللعبة للتسلية', 'fun.b': 'للتسلية فقط، ولا تُحسب', 'fun.end': 'النتائج', 'now.more': 'جولة أخرى بعد قليل',
  'easy': 'تصويب أسهل', 'easy.on': 'التصويب الأسهل يعمل، ولا يراه غيرك', 'easy.off': 'التصويب الأسهل متوقف', 'score': 'نقاطك', 'live': 'النقاط حتى الآن', 'shots': '{n} من {of}', 'of': 'الرمية {n} من {of}', 'yet': 'لم يبدأ', 'in': 'انتهى', 'best.by': '{name}', 'you': 'أنت', 'left': { one: 'بقيت واحدة', two: 'بقيت اثنتان', few: 'بقيت {n}', many: 'بقيت {n}', other: 'بقيت {n}' },
};
