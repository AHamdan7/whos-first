import { useSyncExternalStore } from 'react';

/** Where people's photos come from. `get` gives an address an Image can show, or nothing while it's on its way; `hear` is told when one arrives. */
export type PhotoStore = { get(id: string): string | undefined; hear(f: () => void): () => void };
let from: PhotoStore = { get: () => undefined, hear: () => () => {} };
/** Called once at the start by whatever fetches pictures (`src/net/pics.ts`). Until then everyone shows their portrait, or their first letter. */
export const photosFrom = (s: PhotoStore) => { from = s; };
/** The photo as it is now, outside a screen. */
export const photoNow = (id?: string) => id ? from.get(id) : undefined;
export const usePhoto = (id?: string) => useSyncExternalStore(f => from.hear(f), () => id ? from.get(id) : undefined, () => undefined);
