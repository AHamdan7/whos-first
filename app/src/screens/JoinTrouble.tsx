import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSession } from '../net';
import type { Trouble } from '../net/types';
import { Btn, Empty, Screen, type IconName } from '../ui';
import { useT } from '../words';
import * as words from './room.words';

const ICON: Record<NonNullable<Trouble>, IconName> = { none: 'search', signal: 'warn', full: 'people', out: 'leave', ended: 'moon', wait: 'clock', twin: 'copy' };
/** Why we aren't in the room, and what to do about it. Each has its own words and a way on. */
export function JoinTrouble({ why, onAgain, onHome, typed }: { why: NonNullable<Trouble>; onAgain(): void; onHome(): void; typed: boolean }) {
  const { t } = useT(words), s = useSession(), [left, setLeft] = useState(s.waitFor);
  useEffect(() => { if (why !== 'wait') return; const w = setInterval(() => setLeft(s.waitFor), 500); return () => clearInterval(w); }, [why]);
  const again = why === 'twin' ? t('x.twina') : typed && (why === 'none' || why === 'wait') ? t('x.code') : t('retry');
  return (
    <Screen glow>
      <View style={{ flex: 1, justifyContent: 'center' }}><Empty icon={ICON[why]} title={t(`x.${why}`)}>{why === 'wait' ? left ? t('x.waitb', { n: left }) : '' : t(`x.${why}b`)}</Empty></View>
      {why !== 'ended' && <Btn onPress={onAgain} off={why === 'wait' && left > 0}>{again}</Btn>}
      <Btn kind={why === 'ended' ? 'main' : 'quiet'} onPress={onHome}>{t('x.home')}</Btn>
    </Screen>
  );
}
