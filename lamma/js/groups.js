// The team screens: the master sets the teams up, everyone taps the one they're in, and scores are shown by team and by place.
import { html, useState, t, Food, Sure } from './ui.js';
import { teamList, placeKey } from './teams.js';
import { records, grouped, ranking, leaders, same } from './results.js';

const Heads = ({ who }) => html`<span class="heads">${who.slice(0, 4).map(p => html`<${Food} i=${p.av} key=${p.n ?? p.name} />`)}</span>`;
const names = who => who.map(p => p.n ?? p.name).join(' + ');

export function TeamSetup({ room }) {
  const [text, setText] = useState(''), P = room.places, [open, setOpen] = useState(!P.length), total = teamList(P).length, save = l => room.setTeams(true, l);
  const add = e => { e.preventDefault(); if (!placeKey(text)) return; save([...P, { c: text, k: 1 }]); setText(''); };
  const size = (i, d) => save(P.map((p, n) => n === i ? { ...p, k: p.k + d } : p));
  if (!open) return html`<button class="link" onClick=${() => setOpen(true)}>${t('editTeams', teamList(P).map(x => x.name).join(' · '))}</button>`;
  return html`<section class="card teams"><h3>${t('teamsWho')}</h3>${P.length > 0 && html`<ul class="places">${P.map((p, i) => html`<li key=${p.c}><b><bdi>${p.c}</bdi></b><button aria-label=${`${t('fewer')} ${p.c}`} disabled=${p.k < 2} onClick=${() => size(i, -1)}>−</button><span>${p.k}</span><button aria-label=${`${t('moreT')} ${p.c}`} disabled=${p.k > 7 || total > 14} onClick=${() => size(i, 1)}>+</button><${Sure} cls="link" go=${() => save(P.filter((_, n) => n !== i))}>${t('remove')}</${Sure}></li>`)}</ul><p class="soft">${t('teamsTip')}</p>`}
    <form class="addplace" onSubmit=${add}><label class="field"><span>${t('addPlace')}</span><input id="t-place" dir="auto" maxlength="14" autocomplete="off" value=${text} onInput=${e => setText(e.target.value)} /></label><button class="go" disabled=${!placeKey(text) || total > 14}>${t('add')}</button></form>${P.length > 0 && html`<button class="go alt" onClick=${() => setOpen(false)}>${t('teamsDone')}</button>`}</section>`;
}
// Everyone picks for themselves. The master can also pick for someone who needs a hand.
export function TeamPick({ S, me, room, act }) {
  const [sel, setSel] = useState(null), who = room ? sel ?? me : me, teams = teamList(S.teams), chosen = S.players.find(p => p.id === who), left = S.players.filter(p => !p.team && p.on);
  if (!teams.length) return null;
  const pick = id => { room ? room.setTeam(who, id) : act({ team: id }); const next = room && left.find(p => p.id !== who); if (room && sel) setSel(next ? next.id : null); };
  return html`<section class="card teams"><h3>${t(room ? 'teamsPick' : 'yourTeam')}</h3>
    ${room && html`<div class="chips" role="group" aria-label=${t('pickFor')}>${S.players.map(p => html`<button key=${p.id} class=${p.team ? '' : 'todo'} aria-pressed=${p.id === who} onClick=${() => setSel(p.id)}><bdi>${p.name}</bdi></button>`)}</div>`}
    <div class="teamgrid">${teams.map(x => { const in_ = S.players.filter(p => p.team === x.id); return html`<button key=${x.id} aria-pressed=${chosen?.team === x.id} disabled=${!who} onClick=${() => pick(x.id)}><b><bdi>${x.name}</bdi></b><${Heads} who=${in_} /><small>${in_.length ? html`<bdi>${names(in_)}</bdi>` : t('noneYet')}</small></button>`; })}</div>
    ${left.length > 0 && html`<p class="soft">${t('noTeam', names(left))}</p>`}</section>`;
}
export const TeamRows = ({ rows, mine, val, label }) => html`<ol class="ranks teamranks">${rows.map((r, i) => html`<li key=${r.k} class=${`${r.place === 1 ? 'first' : ''} ${r.k === mine ? 'me' : ''}`} style=${`--i:${i}`}><strong>${r.place}</strong><span><b><bdi>${r.n}</bdi></b><small><bdi>${names(r.who)}</bdi></small></span><${Heads} who=${r.who} /><em aria-label=${label}>${val(r)}</em></li>`)}</ol>`;
// Does any place have more than one team? If not, places and teams are the same thing.
export const split = games => games.some(g => g.p.some(p => p.tm?.[1]));
export const myTeam = (games, k, how) => { for (const g of [...games].reverse()) { const p = g.p.find(p => k(p)); if (p?.tm) return same(grouped([{ ...g, p: [p] }], how)[0].p[0].n); } return null; };

export function TeamNight({ S, my }) {
  const games = records(S, true), [how, setHow] = useState('team'); if (!games.some(g => g.p.some(p => p.tm))) return null;
  const list = ranking(grouped(games, how), 'avg', { when: 'last' }), top = leaders(list), mine = my && myTeam(games, p => p.n === my.name, how), own = list.find(r => r.k === mine);
  return list.length > 0 && html`<section class="nightteams"><h3>${t('teamsNight')}</h3>${split(games) && html`<div class="seg" role="group" aria-label=${t('teamsNight')}>${[['team', t('r_team')], ['place', t('r_place')]].map(([v, n]) => html`<button key=${v} aria-pressed=${how === v} onClick=${() => setHow(v)}>${n}</button>`)}</div>`}
    <${TeamRows} rows=${top} mine=${mine} val=${r => r.avg.toFixed(1)} label=${t('by_avg')} />${own && !top.includes(own) && html`<p class="mine"><span><bdi>${own.n}</bdi> · ${t('teamPlace', own.place)}</span><b>${own.avg.toFixed(1)}</b></p>`}<p class="soft">${t('teamAvg')}</p></section>`;
}
// Who won the last game, by team. Null when it wasn't played in teams.
export function lastTeamWin(S) {
  const g = records(S, true).at(-1); if (!g || !S.last || g.game !== S.last.id) return null;
  const x = grouped([g], 'team')[0]; return x && x.p.length > 1 ? x.p.filter(p => p.w).map(p => p.n).join(' + ') || null : null;
}
export function nightTeams(S) {
  const g = records(S, true), best = how => { const r = ranking(grouped(g, how), 'avg', { when: 'last' }); return r.length > 1 ? r.filter(x => x.place === 1) : []; };
  return { teams: best('team'), places: split(g) ? best('place') : [] };
}
// Live team scores inside the quiz: the average of everyone in the team who has joined in, the same rule as the final score.
export function liveTeams(S, g) {
  return teamList(S.teams).map(x => { const m = S.players.filter(p => p.team === x.id && g.in.includes(p.id)); return { id: x.id, name: x.name, who: m, pts: m.length ? Math.round(m.reduce((a, p) => a + (g.pts[p.id] ?? 0), 0) / m.length) : 0 }; })
    .filter(x => x.pts > 0).sort((a, b) => b.pts - a.pts);
}
