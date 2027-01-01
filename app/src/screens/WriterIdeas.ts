import type { Q } from '../net/quizbox';

/** Beginnings for when nothing comes to mind. The dots are for a name. [English, Arabic, what kind, whether the votes are for one of us]. Kind to everyone. */
export type Idea = [en: string, ar: string, k?: Q['k'], who?: 1];
export const QUIZ: Idea[] = [
  ['What was …’s first job?', 'ما أول عمل قام به …؟'],
  ['What did … want to be when they grew up?', 'ماذا كان … يريد أن يصبح عندما يكبر؟'],
  ['How did … and … meet?', 'كيف التقى … و…؟'],
  ['In which year did … and … get married?', 'في أي سنة تزوج … و…؟', 'num'],
  ['Where was this picture taken?', 'أين التُقطت هذه الصورة؟'],
  ['Who is the child in this picture?', 'من الطفل في هذه الصورة؟'],
  ['What is …’s favourite dish?', 'ما الطبق المفضّل عند …؟'],
  ['How old was … when they learned to drive?', 'كم كان عمر … عندما تعلّم القيادة؟', 'num'],
  ['What was the name of our first pet?', 'ما اسم أول حيوان ربّيناه في البيت؟'],
  ['… once got lost in a supermarket.', 'ضاع … مرة في السوبرماركت.', 'tf'],
  ['How many cousins are we?', 'كم عددنا نحن أولاد الأعمام والأخوال؟', 'num'],
  ['Which song did … dance to at the wedding?', 'على أي أغنية رقص … في العرس؟'],
  ['What did … do before they came to live here?', 'ماذا كان … يعمل قبل أن يأتي ليعيش هنا؟'],
  ['… has met someone famous.', 'التقى … بشخص مشهور.', 'tf'],
  ['What is the one thing … never leaves home without?', 'ما الشيء الذي لا يخرج … من البيت من دونه؟'],
  ['What was …’s nickname as a child?', 'ماذا كان لقب … وهو صغير؟'],
  ['How many countries has … lived in?', 'في كم بلد عاش …؟', 'num'],
  ['What does … always say on the phone?', 'ماذا يقول … دائماً على الهاتف؟'],
  ['… is afraid of cats.', '… يخاف من القطط.', 'tf'],
  ['Where did we spend that summer?', 'أين أمضينا ذلك الصيف؟'],
];
export const VOTES: Idea[] = [
  ['Who would survive longest without a phone?', 'من يصمد أطول مدة من دون هاتف؟', 'vote', 1],
  ['Who would be the best prime minister?', 'من يصلح رئيساً للوزراء؟', 'vote', 1],
  ['Who gives the best hugs?', 'من صاحب أدفأ عناق؟', 'vote', 1],
  ['Who always brings too much food?', 'من يُحضر دائماً طعاماً يكفي جيشاً؟', 'vote', 1],
  ['Who would you want on your team?', 'من تريد في فريقك؟', 'vote', 1],
  ['Where should we go on holiday together?', 'إلى أين نسافر معاً في العطلة؟', 'vote'],
  ['Who will be the first to cry at the next wedding?', 'من يبكي أولاً في العرس القادم؟', 'vote', 1],
  ['What should we cook for the next big dinner?', 'ماذا نطبخ للعزيمة القادمة؟', 'vote'],
  ['Who takes the longest to get ready?', 'من يحتاج إلى أطول وقت ليجهز؟', 'vote', 1],
  ['Who would win a dance-off?', 'من يفوز في تحدي الرقص؟', 'vote', 1],
  ['Sea or mountains?', 'البحر أم الجبل؟', 'vote'],
  ['Who knows everybody in town?', 'من يعرف كل الناس في البلد؟', 'vote', 1],
  ['Who gives the best advice?', 'من يعطي أفضل نصيحة؟', 'vote', 1],
  ['Which film could we watch a hundred times?', 'أي فيلم نشاهده مئة مرة ولا نملّ؟', 'vote'],
  ['Who would be the funniest teacher?', 'من يكون أظرف معلم؟', 'vote', 1],
  ['Who is most likely to become famous?', 'من الأقرب إلى الشهرة؟', 'vote', 1],
];
