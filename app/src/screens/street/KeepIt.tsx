import { useState } from 'react';
import { NAME_MOST } from '../../net/groups';
import { Btn, Card, Chip, Chips, Field, Say, Sheet } from '../../ui';
import { useT } from '../../words';
import * as words from './words';

/** An evening that was only for tonight: give it a name, and it's a group. */
export function KeepIt({ save }: { save(name: string): void }) {
  const { t } = useT(words), [open, set] = useState(false), [name, setName] = useState(''), [bad, setBad] = useState(false);
  const go = () => { const n = name.trim(); if (!n) return setBad(true); set(false); save(n); };
  return (
    <>
      <Card><Say kind="h3">{t('kept.q')}</Say><Say tone="mut">{t('kept.b')}</Say><Btn kind="quiet" icon="heart" onPress={() => set(true)}>{t('kept.go')}</Btn></Card>
      <Sheet open={open} onClose={() => set(false)} title={t('n.t')} foot={<Btn onPress={go}>{t('kept.go')}</Btn>}>
        <Chips>{words.list(t('n.friends')).map(n => <Chip key={n} on={n === name} onPress={() => { setName(n); setBad(false); }}>{n}</Chip>)}</Chips>
        <Field label={t('n.own')} value={name} onChangeText={x => { setName([...x].slice(0, NAME_MOST).join('')); setBad(false); }} bad={bad ? t('n.bad') : undefined} returnKeyType="done" onSubmitEditing={go} />
      </Sheet>
    </>
  );
}
