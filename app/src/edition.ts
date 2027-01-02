// Which Layali this is. There are two, from the same code:
//   the family's (this file): every game, at …/play/ and in Expo Go
//   the friends' (edition.friends.ts): groups on a street, and only the games that have been let out, at …/layali/
// `EDITION=friends` in front of a command builds the second. Then a file called `X.friends.ts(x)` is used in place of `X.ts(x)`, wherever there is one
// (metro.config.cjs), so what the friends' doesn't show isn't in it at all. `FRIENDS` is for small differences inside a shared file.
export const FRIENDS: boolean = false;
/** Where it lives. Invites lead there. */
export const SITE = 'https://ahamdan7.github.io/whos-first/play/';
/** What the names of everything kept on the phone start with. Both live at the same web address, so they must never read each other's. */
export const IN = 'gn2-';
