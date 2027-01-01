// Everything here is [English, Arabic].
// Everything the family reads: [English, Arabic]. In questions the first option is the right one; the game shuffles them.
export const CATS = {
  animal: ['Animal', 'حيوان'], thing: ['Thing', 'شيء'], food: ['Food', 'أكل'], country: ['Country', 'بلد'],
  city: ['City', 'مدينة'], colour: ['Colour', 'لون'], name: ['Name', 'اسم'],
};
// One sound, both alphabets: a round of "B / ب" takes Bread or بطة.
export const LETTERS = {
  both: [['A', 'ا', 'ع'], ['B', 'ب'], ['D', 'د', 'ض'], ['F', 'ف'], ['G', 'غ', 'ج'], ['H', 'ه', 'ح'], ['J', 'ج'], ['K', 'ك', 'ق'],
    ['L', 'ل'], ['M', 'م'], ['N', 'ن'], ['R', 'ر'], ['S', 'س', 'ص'], ['T', 'ت', 'ط']].map(([en, ...ar]) => ({ en, ar })),
  en: [...'ABCDEFGHIJKLMNOPRSTW'].map(en => ({ en, ar: [] })),
  ar: [...'ابتجحخدرزسشصطعفقكلمنهوي'].map(a => ({ en: '', ar: [a] })),
};
// Words for the pretend players only.
export const BOT_WORDS = {
  B: { animal: ['Bear', 'بطة', 'Butterfly', 'بقرة'], thing: ['Balloon', 'باب', 'Button'], food: ['Bread', 'بطيخ', 'Banana', 'بامية'], country: ['Brazil', 'البحرين', 'Belgium'], city: ['Beirut', 'بغداد', 'Berlin'], colour: ['Blue', 'بني', 'Black', 'برتقالي'], name: ['Basma', 'بلال', 'Ben'] },
  M: { animal: ['Monkey', 'ماعز', 'Mouse'], thing: ['Mirror', 'مفتاح', 'Mop'], food: ['Mango', 'موز', 'Molokhia'], country: ['Morocco', 'مصر', 'Malta'], city: ['Madrid', 'مسقط', 'Manchester'], colour: ['Maroon', 'Mint', 'Magenta'], name: ['Maya', 'محمود', 'Mona'] },
  S: { animal: ['Snake', 'سمكة', 'Swan'], thing: ['Spoon', 'ساعة', 'Sofa'], food: ['Soup', 'سمبوسك', 'Salad'], country: ['Sudan', 'سوريا', 'Spain'], city: ['Sydney', 'صنعاء', 'Seville'], colour: ['Silver', 'Sky blue', 'سماوي'], name: ['Sara', 'سمير', 'Sam'] },
};
