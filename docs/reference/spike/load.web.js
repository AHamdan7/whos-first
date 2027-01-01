import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
export const LoadSkia = () => LoadSkiaWeb({ locateFile: f => '/' + f });
