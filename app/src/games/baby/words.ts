import type { Phrase } from '../../words';

export const en = {
  'name': 'Guess the Baby', 'line': 'Whose baby photo is it?',
  'how1': 'Add a photo of you as a baby', 'how2': 'A photo turns over. Who is it?', 'how3': 'Fool people with yours and you score',
  'few': 'It needs two baby photos. Add yours in the room first', 'n': { one: '{n} photo so far', other: '{n} photos so far' },
  'add': 'Add a baby photo of you', 'for': 'For Guess the Baby, if you play it', 'add.b': 'Nobody sees it until the game, and it’s deleted from every phone afterwards.', 'have': 'Your baby photo is in', 'photos': 'From my photos', 'print': 'Photograph an old print', 'change': 'Change it', 'remove': 'Take it out', 'bad': 'That picture can’t be opened. Try another one.', 'denied': 'Allow the camera in your phone’s settings, then try again.', 'busy': 'Adding it…',
  'q': 'Who is this?', 'own': 'It’s you! Pick anyone and keep a straight face.', 'own.b': 'You score 2 for everyone you fool.', 'it': 'It’s {name}!', 'you': 'It’s you!', 'got': { one: '{n} person knew', other: '{n} people knew' }, 'none': 'Nobody knew!', 'photo': 'A baby photo', 'coming': 'The photo is on its way',
  'now.ask': 'Who is this baby?', 'now.own': 'It’s you! Don’t give it away', 'now.look': 'They’re guessing who it is', 'now.was': 'That’s who it was',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  'name': 'من هذا الطفل؟', 'line': 'لمن صورة الطفولة هذه؟',
  'how1': 'أضف صورة من طفولتك', 'how2': 'تنقلب صورة. من هذا؟', 'how3': 'اخدعهم بصورتك فتكسب النقاط',
  'few': 'تحتاج اللعبة إلى صورتَي طفولة. أضف صورتك في الغرفة أولاً', 'n': { one: 'صورة واحدة حتى الآن', two: 'صورتان حتى الآن', few: '{n} صور حتى الآن', many: '{n} صورة حتى الآن', other: '{n} صورة حتى الآن' },
  'add': 'أضف صورة من طفولتك', 'for': 'للعبة «من هذا الطفل؟» إن لعبتموها', 'add.b': 'لا يراها أحد قبل اللعبة، وتُحذف بعدها من كل الهواتف.', 'have': 'وصلت صورة طفولتك', 'photos': 'من صوري', 'print': 'صوّر صورة ورقية قديمة', 'change': 'غيّرها', 'remove': 'احذفها', 'bad': 'لا يمكن فتح هذه الصورة. جرّب غيرها.', 'denied': 'اسمح بالكاميرا من إعدادات هاتفك ثم حاول مجدداً.', 'busy': 'نضيفها الآن…',
  'q': 'من هذا؟', 'own': 'هذه صورتك! اختر أي شخص ولا تضحك.', 'own.b': 'لك نقطتان عن كل شخص تخدعه.', 'it': 'إنها صورة {name}!', 'you': 'هذه صورتك!', 'got': { one: 'عرفها شخص واحد', two: 'عرفها شخصان', few: 'عرفها {n} أشخاص', many: 'عرفها {n} شخصاً', other: 'عرفها {n} شخص' }, 'none': 'لم يعرفها أحد!', 'photo': 'صورة طفولة', 'coming': 'الصورة في الطريق',
  'now.ask': 'من هذا الطفل؟', 'now.own': 'هذه صورتك! لا تفضح نفسك', 'now.look': 'يخمّنون الآن لمن الصورة', 'now.was': 'عرفنا لمن الصورة',
};
