import { useState } from 'react';
import { change, linkOf, type Group } from '../../net/groups';
import { useMe } from '../../net/me';
import { Btn, Card, Icon, Row, Say, Sheet, toast } from '../../ui';
import { useT } from '../../words';
import { Edit } from './Edit';
import { Invite } from './Invite';
import { atWindows } from './people';
import { Street } from './Street';
import * as words from './words';

/** The group itself: its street, its link, changing it, and taking it off this phone. */
export function About({ g, gone }: { g: Group; /** Takes it off this phone. */ gone(): void }) {
  const { t } = useT(words), name = g.kind === 'tonight' ? t('n.tonight') : g.name, my = useMe(), [at, open] = useState<'link' | 'edit' | 'off' | null>(null), [last, setLast] = useState(at), now = at ?? last, go = (x: typeof at) => { setLast(x); open(x); }, shut = () => open(null);
  return (
    <>
      <Street name={name} houses={g.houses} of={atWindows(g, [], g.houses, my).map(p => ({ ...p, on: true }))} mine={g.mine} />
      <Card rows>
        <Row start={<Icon name="share" />} title={t('e.link')} sub={t('inv.t')} more onPress={() => go('link')} />
        <Row start={<Icon name="edit" />} title={t('e.change')} more onPress={() => go('edit')} />
        <Row start={<Icon name="trash" />} title={t('e.off')} more onPress={() => go('off')} />
      </Card>
      <Sheet open={!!at} onClose={shut} title={now === 'link' ? t('e.link') : now === 'edit' ? t('e.t') : t('e.offt', { name })}>
        {now === 'link' ? <Invite code={g.code} link={linkOf(g)} g={g} /> : now === 'edit' ? <Edit g={g} save={part => { change(g.key, part); toast(t('e.saved'), 'tick'); shut(); }} />
          : <><Say tone="mut">{t('e.offb')}</Say><Btn onPress={shut}>{t('e.no')}</Btn><Btn kind="danger" onPress={() => { shut(); gone(); }}>{t('e.off')}</Btn></>}
      </Sheet>
    </>
  );
}
