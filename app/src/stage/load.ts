/**
 * Gets the drawing engine (Skia) ready. Nothing may import Skia before this has finished:
 *   await loadStage(); const { Lane } = await import('./Lane');
 */
let ready: Promise<void> | undefined;
export const loadStage = () => (ready ??= start());

async function start() {
  // Expo Go drops the first picture sent to a number it has already closed, and Skia counts from 1000 at every start, so the
  // second opening came up blank. Start somewhere new each time. It must be Skia's `src`, the copy the phone really uses.
  const { SkiaViewNativeId } = require('@shopify/react-native-skia/src/views/SkiaViewNativeId') as { SkiaViewNativeId: { current: number } };
  SkiaViewNativeId.current = 1000 + (Math.floor(Date.now()) % 2_000_000_000);
}
