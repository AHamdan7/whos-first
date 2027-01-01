import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

/** See load.ts. In a browser the engine is a separate 8 MB file (3 MB sent), fetched once, from wherever the app lives. */
let ready: Promise<void> | undefined;
export const loadStage = () => (ready ??= LoadSkiaWeb({ locateFile: (f: string) => `${process.env.EXPO_BASE_URL ?? ''}/${f}` })
  .catch((e: unknown) => { ready = undefined; throw e; }));       // a lost connection: the next try starts again
