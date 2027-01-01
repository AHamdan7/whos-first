import type { Phrase } from '../../words';

export const en = {
  'name': 'Bowling', 'line': 'Slide, flick, and watch them fall',
  'how1': 'Slide the ball to where you want it', 'how2': 'Flick it up the lane. Bend it if you like', 'how3': 'Two balls to knock all ten down',
  'now.play': 'Slide the ball, then flick it', 'now.rest': 'Now get the rest', 'now.roll': 'There it goes…', 'now.harder': 'Flick it harder, up the lane', 'now.strike': 'Strike! All ten at once', 'now.spare': 'Spare! That’s all of them', 'now.gutter': 'Into the gutter!', 'now.none': 'So close! None fell', 'now.fell': { one: '1 pin down', other: '{n} pins down' },
  'frames': 'Frames', 'bumpers': 'Bumpers at the sides', 'bumpers.0': 'If you want them', 'bumpers.1': 'For everyone', 'sheet': 'Score sheet. {list}', 'frame': 'Frame {n}: {balls}, {sum}', 'frame.now': 'Frame {n} of {of}', 'strike': 'strike', 'spare': 'spare', 'total': 'Your score',
  'best.strike': 'Strike!', 'best.run': '{n} strikes in a row!', 'best.split': 'Two far apart, and both down!', 'best.spare': 'Spare!', 'best.pins': { one: '1 pin down', other: '{n} pins down' },
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'البولينغ', 'line': 'حرّك، ادفع، وشاهدها تقع',
  'how1': 'حرّك الكرة إلى المكان الذي تريده', 'how2': 'ادفعها بإصبعك إلى الأمام، واجعلها تنحني إن أردت', 'how3': 'كرتان لتوقع القوارير العشر',
  'now.play': 'حرّك الكرة ثم ادفعها بسرعة', 'now.rest': 'الآن أوقع الباقي', 'now.roll': 'ها هي تتدحرج…', 'now.harder': 'ادفعها بقوة أكبر إلى الأمام', 'now.strike': 'سترايك! العشر دفعة واحدة', 'now.spare': 'سبير! أوقعتها كلها', 'now.gutter': 'في المجرى!', 'now.none': 'كدت تصيب! لم يقع شيء', 'now.fell': { one: 'وقعت قارورة واحدة', two: 'وقعت قارورتان', few: 'وقعت {n} قوارير', many: 'وقعت {n} قارورة', other: 'وقعت {n} قارورة' },
  'frames': 'الجولات', 'bumpers': 'حواجز على الجانبين', 'bumpers.0': 'لمن يريدها', 'bumpers.1': 'للجميع', 'sheet': 'ورقة النقاط. {list}', 'frame': 'الجولة {n}: {balls}، {sum}', 'frame.now': 'الجولة {n} من {of}', 'strike': 'سترايك', 'spare': 'سبير', 'total': 'نقاطك',
  'best.strike': 'سترايك!', 'best.run': '{n} سترايك على التوالي!', 'best.split': 'متباعدتان، وأوقعهما معاً!', 'best.spare': 'سبير!', 'best.pins': { one: 'وقعت قارورة واحدة', two: 'وقعت قارورتان', few: 'وقعت {n} قوارير', many: 'وقعت {n} قارورة', other: 'وقعت {n} قارورة' },
};
