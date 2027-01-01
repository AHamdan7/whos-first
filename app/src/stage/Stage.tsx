import { SkiaPictureView, type SkPicture } from '@shopify/react-native-skia';
import { useEffect, useRef } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { everyPicture } from './everyPicture';
import { Pen } from './Pen';
import type { Box, World } from './World';

/** Draws a scene over the whole screen, behind the bar at the top. The picture is made by our own code, sixty times a second, and handed straight to the engine: React isn't asked. `room`: the part with nothing over it. */
export function Stage({ world, room }: { world: World; room: Box | null }) {
  const view = useRef<any>(null), { width, height } = useWindowDimensions();
  if (room && (world.w !== width || world.h !== height || world.room !== room)) world.size(width, height, room);
  useEffect(() => {
    if (!room) return; const pen = new Pen(); let old: SkPicture | null = null;
    const put = (p: SkPicture) => { const v = view.current; if (!v) return p.dispose(); if (v.setPicture) v.setPicture(p); else (globalThis as any).SkiaViewApi.setJsiProperty(v.nativeId, 'picture', p); old?.dispose(); old = p; };
    const turn = (s: number) => { world.run(s); pen.begin(); try { world.draw(pen); } finally { put(pen.end()); } };
    turn(0); const stop = everyPicture(turn); return () => { stop(); pen.free(); };
  }, [world, !room]);
  return <SkiaPictureView ref={view} style={StyleSheet.absoluteFill} pointerEvents="none" />;
}
