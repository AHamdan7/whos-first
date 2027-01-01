// Twelve ready-made family votes, for when nobody has had time to write any. Kind to everyone. Each is in both languages, with a dot between.
const WHO = q => ({ q, k: 'vote', who: 1 }), PICK = (q, ...o) => ({ q, k: 'vote', o });
export const sampleVotes = (name = '') => ({ name, secs: 20, t: 1, list: [
  WHO('Who will fall asleep first tonight? · من سينام أولاً الليلة؟'),
  WHO('Who is always late? · من يتأخر دائماً؟'),
  WHO('Who takes the most photos? · من يلتقط أكثر الصور؟'),
  PICK('Where should we all meet next? · أين نجتمع في المرة القادمة؟', 'Lebanon · لبنان', 'London · لندن', 'Dubai · دبي', 'Somewhere new · مكان جديد'),
  WHO('Who would you call from a desert island? · بمن تتصل من جزيرة مهجورة؟'),
  WHO('Who makes the best coffee? · من يحضّر أطيب قهوة؟'),
  WHO('Who tells the longest stories? · من يحكي أطول القصص؟'),
  PICK('Best thing on the table? · أطيب شيء على المائدة؟', 'Tabbouleh · تبولة', 'Hummus · حمّص', 'Kibbeh · كبّة', 'Dessert · الحلويات'),
  WHO('Who would win a cooking show? · من يفوز في برنامج طبخ؟'),
  PICK('Best way to spend a day off? · أجمل طريقة لقضاء يوم عطلة؟', 'By the sea · على البحر', 'In the mountains · في الجبل', 'Asleep · في النوم', 'At the table · حول المائدة'),
  WHO('Who keeps every secret? · من يحفظ كل الأسرار؟'),
  WHO('Who laughs the loudest? · من صاحب أعلى ضحكة؟'),
] });
