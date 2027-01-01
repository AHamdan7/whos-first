import type { ReactNode } from 'react';
import { View } from 'react-native';

// Gesture Handler and Reanimated are half of the whole first download, and a browser has its own way back.
// Keep both out of anything the first screen needs: import them only in screens that are fetched when needed.
export const Root = ({ colour, children }: { colour: string; children: ReactNode }) => <View style={{ flex: 1, backgroundColor: colour }}>{children}</View>;
export const Edge = ({ children }: { on: boolean; back(): void; at: string; children: ReactNode }) => <View style={{ flex: 1 }}>{children}</View>;
