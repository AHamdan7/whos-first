import type { ImageSourcePropType } from 'react-native';

export type Portrait = { /** Its number, 200 to 239. Never changes once used: rooms, scores and version 1 all keep it. */ n: number; key: string; set: 'people' | 'animals' | 'home' | 'sky' | 'play'; en: string; ar: string; /** This person's colour: the picture's background, deep enough for a white letter. */ color: string; src: ImageSourcePropType };

/** The pictures people choose from. Six for now, from the owner's page; task 08 draws the other 34. */
export const portraits: Portrait[] = [
  { n: 200, key: 'cardigan', set: 'people', en: 'Silver beard and glasses', ar: 'لحية فضية ونظارة', color: '#3D5A50', src: require('../../assets/portraits/200.webp') },
  { n: 201, key: 'hoops', set: 'people', en: 'Long wavy hair', ar: 'شعر طويل مموّج', color: '#7C4A3A', src: require('../../assets/portraits/201.webp') },
  { n: 202, key: 'scarf', set: 'people', en: 'Cream headscarf', ar: 'حجاب كريمي', color: '#7D5732', src: require('../../assets/portraits/202.webp') },
  { n: 203, key: 'rollneck', set: 'people', en: 'Short beard', ar: 'لحية قصيرة', color: '#46557A', src: require('../../assets/portraits/203.webp') },
  { n: 204, key: 'pearls', set: 'people', en: 'Silver hair and pearls', ar: 'شعر فضي ولؤلؤ', color: '#8A4B66', src: require('../../assets/portraits/204.webp') },
  { n: 205, key: 'headphones', set: 'people', en: 'Curls and headphones', ar: 'شعر مجعّد وسماعات', color: '#2E6A6A', src: require('../../assets/portraits/205.webp') },
];
export const portrait = (n?: number | null) => portraits.find(p => p.n === n);
