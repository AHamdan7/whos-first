import type { Phrase } from '../../words';
import * as family from '../family/words';

// Nobody is ever shown who voted for what, and the last of the three pictures says so: it's a promise (D16).
export const en = {
  ...family.en, 'name': 'Family Votes', 'line': 'Fun questions about us. No points',
  'how1': 'Read the question', 'how2': 'Vote for an answer, or for one of us', 'how3': 'See the totals. Never who voted for what',
  'none': 'Nobody has written any votes yet',
} satisfies Record<string, Phrase>;
export const ar: Record<keyof typeof en, Phrase> = {
  ...family.ar, 'name': 'تصويت العائلة', 'line': 'أسئلة مرحة عنّا، بلا نقاط',
  'how1': 'اقرأ السؤال', 'how2': 'صوّت لجواب، أو لواحد منا', 'how3': 'ترى المجموع فقط، لا من صوّت لماذا',
  'none': 'لم يكتب أحد أسئلة تصويت بعد',
};
