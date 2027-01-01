import type { Phrase } from '../../words';

export const en = {
  'name': 'Who’s First?', 'line': 'One asks out loud. The fastest hand answers',
  'how1': 'One person asks out loud, on the call', 'how2': 'Know it? Ring your bell', 'how3': 'The first to ring answers',
  'rounds': 'Questions', 'asks': 'Who asks', 'asks.one': 'The host', 'asks.all': 'Everyone, in turn',
  'read': 'Read this out, or ask one of your own', 'answer': 'Answer', 'other': 'Another question', 'nobody': 'Nobody knows', 'ring': 'Ring the bell', 'rung': 'You rang',
  'right': 'Right', 'wrong': 'Wrong', 'again': 'Let them ring again', 'then': 'Then', 'after': '{n} later', 'sec': '{n} s', 'asker': '{name} asks', 'listen': 'Listen to {name} on the call',
  'now.ask': 'Ask it out loud', 'now.bell': 'Know it? Ring the bell!', 'now.watch': '{name} is asking', 'now.out': 'You’ve had your go at this one', 'now.again': 'Too close! Ring again', 'now.two': 'Only those who tied ring now',
  'now.rang': 'Somebody rang!', 'now.mine': 'You rang! Were you first?', 'now.you': 'You were first! Say your answer', 'now.they': '{name} was first', 'now.judge': 'Was {name} right?', 'now.tie': 'Too close to call!', 'now.point': 'The point is yours!', 'now.got': '{name} got it!', 'now.none': 'Nobody got that one',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'من الأول؟', 'line': 'واحد يسأل بصوت عالٍ، والأسرع يجيب',
  'how1': 'واحد يسأل بصوت عالٍ في المكالمة', 'how2': 'تعرف الجواب؟ اقرع جرسك', 'how3': 'من يقرع أولاً يجيب',
  'rounds': 'عدد الأسئلة', 'asks': 'من يسأل', 'asks.one': 'المضيف', 'asks.all': 'الكل بالدور',
  'read': 'اقرأ هذا بصوت عالٍ، أو اسأل سؤالاً من عندك', 'answer': 'الجواب', 'other': 'سؤال آخر', 'nobody': 'لا أحد يعرف', 'ring': 'اقرع الجرس', 'rung': 'قرعت الجرس',
  'right': 'صح', 'wrong': 'خطأ', 'again': 'فليقرعوا من جديد', 'then': 'ثم', 'after': 'بعده بـ {n}', 'sec': '{n} ث', 'asker': 'السؤال من {name}', 'listen': 'استمع إلى {name} في المكالمة',
  'now.ask': 'اسأل بصوت عالٍ', 'now.bell': 'تعرف الجواب؟ اقرع الجرس!', 'now.watch': 'السؤال الآن من {name}', 'now.out': 'أخذت فرصتك في هذا السؤال', 'now.again': 'متقاربان جداً! اقرع من جديد', 'now.two': 'الآن فقط لمن تعادلوا',
  'now.rang': 'قُرع الجرس!', 'now.mine': 'قرعت الجرس! هل كنت الأول؟', 'now.you': 'كنت الأول! قل جوابك', 'now.they': 'الأول: {name}', 'now.judge': 'هل جواب {name} صحيح؟', 'now.tie': 'متقاربون جداً!', 'now.point': 'النقطة لك!', 'now.got': 'الجواب الصحيح من {name}!', 'now.none': 'لم يعرفه أحد',
};
