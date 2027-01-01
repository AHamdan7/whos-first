import { getRandomValues } from 'expo-crypto';

/** Random bytes nobody can guess. A phone app has no `crypto` of its own. */
export const random = (n: number) => getRandomValues(new Uint8Array(n));
