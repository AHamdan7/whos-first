// Written by tools/portraits/make.mjs. Change tools/portraits/list.mjs instead.
import type { ImageSourcePropType } from 'react-native';
import { PORTRAIT } from './oldPictures';

export type PortraitSet = 'people' | 'animals' | 'home' | 'sky' | 'play';
export type Portrait = { /** Its number, 200 to 239. Never changes once used: rooms, scores and version 1 all keep it. */ n: number; key: string; set: PortraitSet; en: string; ar: string; /** This person's colour: the picture's background, deep enough for a white letter. */ color: string; src: ImageSourcePropType };

/** The pictures people choose from: five sets of eight. */
export const portraits: Portrait[] = [
  { n: 200, key: 'cardigan', set: 'people', en: 'Silver beard and glasses', ar: 'لحية فضية ونظارة', color: '#3D5A50', src: require('../../assets/portraits/200.webp') },
  { n: 201, key: 'hoops', set: 'people', en: 'Long wavy hair', ar: 'شعر طويل مموّج', color: '#7C4A3A', src: require('../../assets/portraits/201.webp') },
  { n: 202, key: 'scarf', set: 'people', en: 'Cream headscarf', ar: 'حجاب كريمي', color: '#7D5732', src: require('../../assets/portraits/202.webp') },
  { n: 203, key: 'rollneck', set: 'people', en: 'Short beard', ar: 'لحية قصيرة', color: '#46557A', src: require('../../assets/portraits/203.webp') },
  { n: 204, key: 'pearls', set: 'people', en: 'Silver hair and pearls', ar: 'شعر فضي ولؤلؤ', color: '#8A4B66', src: require('../../assets/portraits/204.webp') },
  { n: 205, key: 'headphones', set: 'people', en: 'Curls and headphones', ar: 'شعر مجعّد وسماعات', color: '#2E6A6A', src: require('../../assets/portraits/205.webp') },
  { n: 206, key: 'puffs', set: 'people', en: 'Two puffs of hair', ar: 'كعكتا شعر', color: '#766493', src: require('../../assets/portraits/206.webp') },
  { n: 207, key: 'cap', set: 'people', en: 'Flat cap and moustache', ar: 'قبعة وشارب', color: '#77404C', src: require('../../assets/portraits/207.webp') },
  { n: 208, key: 'falcon', set: 'animals', en: 'Falcon', ar: 'صقر', color: '#46587A', src: require('../../assets/portraits/208.webp') },
  { n: 209, key: 'cat', set: 'animals', en: 'Cat', ar: 'قطة', color: '#7A3F46', src: require('../../assets/portraits/209.webp') },
  { n: 210, key: 'fox', set: 'animals', en: 'Fox', ar: 'ثعلب', color: '#2F6157', src: require('../../assets/portraits/210.webp') },
  { n: 211, key: 'horse', set: 'animals', en: 'Horse', ar: 'حصان', color: '#7B6236', src: require('../../assets/portraits/211.webp') },
  { n: 212, key: 'owl', set: 'animals', en: 'Owl', ar: 'بومة', color: '#5A4475', src: require('../../assets/portraits/212.webp') },
  { n: 213, key: 'tortoise', set: 'animals', en: 'Tortoise', ar: 'سلحفاة', color: '#8C5A3C', src: require('../../assets/portraits/213.webp') },
  { n: 214, key: 'lion', set: 'animals', en: 'Lion', ar: 'أسد', color: '#3F5F80', src: require('../../assets/portraits/214.webp') },
  { n: 215, key: 'gazelle', set: 'animals', en: 'Gazelle', ar: 'غزال', color: '#96503F', src: require('../../assets/portraits/215.webp') },
  { n: 216, key: 'cedar', set: 'home', en: 'Cedar', ar: 'أرزة', color: '#35506E', src: require('../../assets/portraits/216.webp') },
  { n: 217, key: 'coffee', set: 'home', en: 'Coffee pot', ar: 'ركوة قهوة', color: '#6E3E33', src: require('../../assets/portraits/217.webp') },
  { n: 218, key: 'oud', set: 'home', en: 'Oud', ar: 'عود', color: '#2C6664', src: require('../../assets/portraits/218.webp') },
  { n: 219, key: 'pomegranate', set: 'home', en: 'Pomegranate', ar: 'رمّانة', color: '#4A5A3C', src: require('../../assets/portraits/219.webp') },
  { n: 220, key: 'lantern', set: 'home', en: 'Lantern', ar: 'فانوس', color: '#514680', src: require('../../assets/portraits/220.webp') },
  { n: 221, key: 'backgammon', set: 'home', en: 'Backgammon', ar: 'طاولة زهر', color: '#3E6A52', src: require('../../assets/portraits/221.webp') },
  { n: 222, key: 'olive', set: 'home', en: 'Olive branch', ar: 'غصن زيتون', color: '#866738', src: require('../../assets/portraits/222.webp') },
  { n: 223, key: 'kite', set: 'home', en: 'Paper kite', ar: 'طيّارة ورق', color: '#357190', src: require('../../assets/portraits/223.webp') },
  { n: 224, key: 'moon', set: 'sky', en: 'Moon', ar: 'هلال', color: '#3B3F6E', src: require('../../assets/portraits/224.webp') },
  { n: 225, key: 'comet', set: 'sky', en: 'Comet', ar: 'مذنّب', color: '#2B3F66', src: require('../../assets/portraits/225.webp') },
  { n: 226, key: 'lighthouse', set: 'sky', en: 'Lighthouse', ar: 'منارة', color: '#35706F', src: require('../../assets/portraits/226.webp') },
  { n: 227, key: 'boat', set: 'sky', en: 'Sailing boat', ar: 'مركب شراعي', color: '#437093', src: require('../../assets/portraits/227.webp') },
  { n: 228, key: 'wave', set: 'sky', en: 'Wave', ar: 'موجة', color: '#906341', src: require('../../assets/portraits/228.webp') },
  { n: 229, key: 'planet', set: 'sky', en: 'Planet', ar: 'كوكب', color: '#6B3B62', src: require('../../assets/portraits/229.webp') },
  { n: 230, key: 'telescope', set: 'sky', en: 'Telescope', ar: 'تلسكوب', color: '#3F4A55', src: require('../../assets/portraits/230.webp') },
  { n: 231, key: 'whale', set: 'sky', en: 'Whale', ar: 'حوت', color: '#2F5B8C', src: require('../../assets/portraits/231.webp') },
  { n: 232, key: 'dice', set: 'play', en: 'Dice', ar: 'نرد', color: '#8E3B3B', src: require('../../assets/portraits/232.webp') },
  { n: 233, key: 'knight', set: 'play', en: 'Chess knight', ar: 'حصان شطرنج', color: '#45624F', src: require('../../assets/portraits/233.webp') },
  { n: 234, key: 'vinyl', set: 'play', en: 'Record', ar: 'أسطوانة', color: '#925F2F', src: require('../../assets/portraits/234.webp') },
  { n: 235, key: 'camera', set: 'play', en: 'Camera', ar: 'كاميرا', color: '#2E5F8A', src: require('../../assets/portraits/235.webp') },
  { n: 236, key: 'football', set: 'play', en: 'Football', ar: 'كرة قدم', color: '#4A7641', src: require('../../assets/portraits/236.webp') },
  { n: 237, key: 'teapot', set: 'play', en: 'Teapot', ar: 'إبريق شاي', color: '#7A4A78', src: require('../../assets/portraits/237.webp') },
  { n: 238, key: 'bicycle', set: 'play', en: 'Bicycle', ar: 'دراجة', color: '#A0573F', src: require('../../assets/portraits/238.webp') },
  { n: 239, key: 'radio', set: 'play', en: 'Old radio', ar: 'راديو قديم', color: '#31695A', src: require('../../assets/portraits/239.webp') },
];
/** A number from version 1 gives the portrait of the same thing, if there is one. */
export const portrait = (n?: number | null) => { const to = PORTRAIT[n ?? -1] ?? n; return portraits.find(p => p.n === to); };
/** The nearest picture nobody has: from the same set if there is one. */
export const freeNear = (n: number, taken: Set<number | undefined>) => { const from = portrait(n), far = (p: Portrait) => (p.set === from?.set ? 0 : 100) + Math.abs(p.n - n); return [...portraits].filter(p => !taken.has(p.n)).sort((a, b) => far(a) - far(b))[0]?.n ?? n; };
