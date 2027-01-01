import type { Lang } from '../words';

// Every game's name, for scores: some were saved by version 1, and some games come later than the rankings.
const NAMES: Record<string, [string, string]> = {
  letters: ['Letter Rush', 'سباق الحروف'], family: ['Family Quiz', 'مسابقة العائلة'], votes: ['Family Votes', 'تصويت العائلة'], quiz: ['Big Quiz', 'المسابقة الكبرى'], forecast: ['Family Forecast', 'توقّعات العائلة'], sketch: ['Sketch and Guess', 'ارسم وخمّن'],
  cards: ['Colour Clash', 'صراع الألوان'], words: ['Secret Words', 'الكلمات السرية'], proverb: ['Finish the Saying', 'أكمل المثل'], baby: ['Guess the Baby', 'من هذا الطفل؟'], draw: ['Blind Draw', 'رسم بلا نظر'], count: ['Count Us In', 'كم مجموعنا؟'], odd: ['Odd Face Out', 'الوجه المختلف'], blink: ['Blink', 'لمح البصر'], buzz: ['Who’s First?', 'من الأول؟'],
  charades: ['Charades', 'تمثيل بلا كلام'], forehead: ['Forehead', 'على الجبين'], archery: ['Archery', 'الرماية'], bowling: ['Bowling', 'البولينغ'], golf: ['Mini Golf', 'غولف مصغّر'], hoops: ['Basketball', 'كرة السلة'], ramp: ['Ramp Roll', 'الكرة والمنحدر'], cups: ['Cup Toss', 'رمي الأكواب'], bounce: ['Bounce', 'القفزة'],
};
export const gameName = (id: string, L: Lang) => NAMES[id]?.[L === 'ar' ? 1 : 0] ?? id;
