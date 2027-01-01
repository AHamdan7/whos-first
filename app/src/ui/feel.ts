export type Feel = 'tap' | 'pick' | 'deal' | 'flip' | 'good' | 'bad' | 'turn' | 'tick' | 'win' | 'hit' | 'roll' | 'whoosh' | 'cup' | 'net';

/** Plays a sound and the matching tap you can feel. Does nothing until task 09 fills it in, so call it anyway. */
export function feel(_what: Feel) {}
