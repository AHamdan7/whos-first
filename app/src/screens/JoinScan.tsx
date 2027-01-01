import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { readInvite } from '../net/invite';
import { feel, radius, Say, space } from '../ui';
import { useT } from '../words';
import * as words from './room.words';

/** Reads the square on the host's phone. Only in the app: a browser's visitors can use their own camera, which opens the link. */
export default function JoinScan({ onFound }: { onFound(text: string): void }) {
  const { t } = useT(words), [may, ask] = useCameraPermissions(), once = useRef(false);
  useEffect(() => { if (may && !may.granted && may.canAskAgain) ask(); }, [may?.granted]);
  if (may && !may.granted && !may.canAskAgain) return <Say>{t('scan.no')}</Say>;
  return (
    <View style={{ gap: space.gap }}>
      <View style={{ height: 320, borderRadius: radius.panel, overflow: 'hidden' }}>{may?.granted && <CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => { if (once.current || !readInvite(data)) return; once.current = true; feel('good'); onFound(data); }} />}</View>
      <Say tone="mut" center>{t('scan.h')}</Say>
    </View>
  );
}
