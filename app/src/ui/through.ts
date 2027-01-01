import { StyleSheet } from 'react-native';

/** For a layer over other things: what's behind can be tapped wherever it's empty. Put it in `style`. Written straight into a style, a browser ignores 'box-none', and the whole layer swallows taps. */
export const { through } = StyleSheet.create({ through: { pointerEvents: 'box-none' } });
