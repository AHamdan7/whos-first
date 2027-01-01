export const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
