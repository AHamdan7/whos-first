import { archery } from './archery';
import { baby } from './baby';
import { blink } from './blink';
import { bounce } from './bounce';
import { buzz } from './buzz';
import { cards } from './cards';
import { charades } from './charades';
import { count } from './count';
import { cups } from './cups';
import { blindDraw } from './draw';
import { family } from './family';
import { forecast } from './forecast';
import { forehead } from './forehead';
import { golf } from './golf';
import { hoops } from './hoops';
import { ramp } from './ramp';
import { letters } from './letters';
import { bowling } from './bowling';
import { odd } from './odd';
import { proverb } from './proverb';
import { quiz } from './quiz';
import { sketch } from './sketch';
import { secret } from './words';
import { votes } from './votes';
import type { Game } from './types';

/** Every game that can be played, in the order of the shelf. A new one: add its line here, and take `soon` out of its rules. */
export const SHELF: Game[] = [cards, family, sketch, charades, forehead, letters, secret, quiz, votes, blindDraw, baby, proverb, forecast, buzz, blink, odd, count, archery, bowling, golf, hoops, ramp, cups, bounce];
