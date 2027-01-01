// Logging in, profiles, rankings, and the page where someone writes the family quiz.
import { html, useState, useEffect, useRef, t, pickL, prefs, Food, Plate, PicPick, Seg, Sure, Icon } from './ui.js';
import { GAME_TEXT } from './i18n.js';
import { cleanQuiz } from './games.js';
import { digits } from './util.js';
import { store } from './session.js';
import { cloud } from './cloud.js';
import { TeamRows, myTeam, split } from './groups.js';
import { merge, people, ranking, grouped, same, leaders, MIN } from './results.js';
import { pack, toFile, picIds } from './quizfile.js';
import { pics } from './pics.js';

export const wa = text => 'https://wa.me/?text=' + encodeURIComponent(text);
export const page = hash => location.origin + location.pathname + (/[?&]old\b/.test(location.search) ? '?old' : '') + '#' + hash;      // once the address leads to version 2, ?old stays here
const Top = ({ title, back }) => html`<header class="bar"><button class="tool sq" aria-label=${t('back')} onClick=${back}><${Icon} n="back" /></button><h2>${title}</h2></header>`;
// The family's shared list, plus anything this phone saw that hasn't been saved online (say, if nobody was logged in).
const allGames = () => merge(store.get('games', []), store.get('queue', []), store.get('cloudgames', []));
const onlyHere = () => { const saved = new Set(store.get('cloudgames', []).map(g => g.id)); return store.get('games', []).some(g => !saved.has(g.id)); };

export function Login({ me, done, back }) {
  const [list, setList] = useState(store.get('profiles', [])), [who, setWho] = useState(null), [neu, setNeu] = useState(false), [name, setName] = useState(me.name), [av, setAv] = useState(me.av), [pin, setPin] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { if (cloud.fam) cloud.profiles().then(l => { setList(l); if (!l.length) setNeu(true); }, () => setErr('offline')); }, []);
  if (!cloud.fam) return html`<main><${Top} title=${t('login')} back=${back} /><div class="center grow"><p class="big">${t('needFam')}</p></div></main>`;
  const p = digits(pin).replace(/\D/g, '').slice(0, 4), form = neu || who, ok = p.length === 4 && (who || name.trim());
  const go = async e => {
    e.preventDefault(); if (!ok || busy) return; setBusy(true); setErr('');
    try { const n = who ? who.name : name.trim(), a = who ? who.av : av; await (who ? cloud.logIn(n, a, p) : cloud.signUp(n, a, p)); done(n, a); }
    catch (x) { setErr(x.message); setPin(''); } setBusy(false);
  };
  return html`<main class="whoami"><${Top} title=${t(neu ? 'newProfile' : 'login')} back=${() => form && list.length ? (setWho(null), setNeu(false), setErr(''), setPin('')) : back()} />
    ${err && html`<p class="note" role="alert">${t({ taken: 'eTaken', pin: 'ePin', wait: 'eWait', offline: 'eOffline' }[err] ?? 'eOther')}</p>`}
    ${!form ? html`<p class="ask"><b>${t('whoAreYou')}</b></p><div class="whos">${list.map(x => html`<button key=${x.name} onClick=${() => { setWho(x); setErr(''); }}><${Plate} i=${x.av} /><b><bdi>${x.name}</bdi></b></button>`)}</div><button class="go alt" onClick=${() => setNeu(true)}>${t('newProfile')}</button>`
      : html`<form onSubmit=${go}><div class="hero"><${Plate} i=${who?.av ?? av} /><b dir="auto">${who?.name ?? name}</b></div>
      ${neu && html`<label class="field"><span>${t('yourName')}</span><input id="l-name" dir="auto" maxlength="16" autocomplete="off" value=${name} onInput=${e => setName(e.target.value)} /></label>`}
      <label class="field code"><span>${t(neu ? 'pickPin' : 'pin')}</span><input id="l-pin" type="password" inputmode="numeric" autocomplete="off" placeholder="••••" maxlength="4" value=${p} onInput=${e => setPin(e.target.value)} />${neu && html`<small>${t('pinHint')}</small>`}</label>
      ${neu && html`<p class="lab">${t('pickFood')}</p><${PicPick} av=${av} set=${setAv} />`}
      <div class="dockgo"><button class="go" disabled=${!ok || busy}>${t(busy ? 'oneSec' : neu ? 'makeProfile' : 'login')}</button></div></form>`}</main>`;
}

function useGames() {
  const [games, set] = useState(allGames()), [state, setState] = useState(cloud.on && cloud.fam ? 'load' : '');
  useEffect(() => { if (cloud.on && cloud.fam) cloud.flush().then(() => cloud.games()).then(() => { set(allGames()); setState(''); }, () => setState('offline')); }, []);
  return [games, state];
}
const val = (r, by) => by === 'avg' ? r.avg.toFixed(1) : Math.round(r[by]);

export function Rankings({ me, back, open }) {
  const [games, state] = useGames(), [by, setBy] = useState('avg'), [when, setWhen] = useState('all'), [game, setGame] = useState('all');
  const [who, setWho] = useState('player'), inTeams = games.some(g => g.p.some(p => p.tm)), kindsOf = [['player', t('r_player')], ['team', t('r_team')], ...(split(games) ? [['place', t('r_place')]] : [])];
  const list = ranking(who === 'player' ? games : grouped(games, who), by, { when, game }), key = who === 'player' ? same(me.name) : myTeam(games, p => same(p.n) === same(me.name), who), mine = list.find(r => r.k === key), top = leaders(list), kinds = [...new Set(games.map(g => g.game))].filter(k => GAME_TEXT[k]);
  return html`<main class="records"><${Top} title=${t('rankings')} back=${back} />
    ${!games.length ? html`<div class="center"><div class="target"><${Food} i=${8} mood=${1} /></div><p class="big">${t(state === 'load' ? 'oneSec' : 'noRecords')}</p></div>` : html`
      ${inTeams && html`<div class="seg wide" role="group" aria-label=${t('rankWho')}>${kindsOf.map(([v, n]) => html`<button key=${v} aria-pressed=${who === v} onClick=${() => setWho(v)}>${n}</button>`)}</div>`}
      <div class="tabs" role="group" aria-label=${t('sortBy')}>${['avg', 'pts', 'wins', 'played'].map(k => html`<button key=${k} aria-pressed=${by === k} onClick=${() => setBy(k)}>${t('by_' + k)}</button>`)}</div>
      <${Seg} label=${t('when')} value=${when} set=${setWhen} items=${[['all', t('allTime')], ['last', t('lastNight')]]} />
      <label class="opt"><span>${t('whichGame')}</span><select id="r-game" value=${game} onChange=${e => setGame(e.target.value)}><option value="all">${t('allGames')}</option>${kinds.map(k => html`<option key=${k} value=${k}>${pickL(GAME_TEXT[k].name)}</option>`)}</select></label>
      ${state === 'offline' && html`<p class="note">${t('oldScores')}</p>`}
      ${top.length && who !== 'player' ? html`<${TeamRows} key=${who + by + when + game} rows=${top} mine=${key} val=${r => val(r, by)} label=${t('by_' + by)} />` : top.length ? html`<ol class="ranks" key=${by + when + game}>${top.map((r, i) => html`<li key=${r.k} class=${`${r.place === 1 ? 'first' : ''} ${r === mine ? 'me' : ''}`} style=${`--i:${i}`}><strong>${r.place}</strong><${Plate} i=${r.av} mood=${r.place === 1 ? 2 : 0} /><span><b><bdi>${r.n}</bdi></b><small>${t('playedN', r.played)}</small></span><em>${val(r, by)}</em></li>`)}</ol>` : html`<p class="big mid">${t('playMore', MIN)}</p>`}
      ${mine && !top.includes(mine) && html`<p class="mine">${who === 'player' && html`<${Food} i=${mine.av} />`}<span>${t(who === 'player' ? 'yourPlace' : 'theirPlace', mine.place)}</span><b>${val(mine, by)}</b></p>`}
      ${by === 'avg' && html`<p class="soft">${t('avgTip', MIN)}</p>`}${who !== 'player' && html`<p class="soft">${t('teamAvg')}</p>`}`}
    ${cloud.on ? html`<button class="go alt" onClick=${open}>${t(cloud.user ? 'myProfile' : 'login')}</button>` : html`<p class="soft">${t('recordsTip')}</p>`}${state !== 'load' && onlyHere() && html`<${Sure} cls="link" go=${() => { store.set('games', null); store.set('queue', null); back(); }}>${t(cloud.on ? 'wipeHere' : 'wipe')}</${Sure}>`}</main>`;
}

export function Profile({ me, back, out, pic }) {
  const [av, setAv] = useState(null), [games] = useGames(), u = cloud.user, r = people(games).find(p => p.k === same(u?.name ?? me.name)), box = (k, v) => html`<div><strong>${v}</strong><span>${t(k)}</span></div>`, place = r && ranking(games, 'avg').find(p => p.k === r.k)?.place;
  return html`<main class="records"><${Top} title=${t('myProfile')} back=${back} /><div class="hero"><${Plate} i=${av ?? u?.av ?? me.av} /><b dir="auto">${u?.name ?? me.name}</b>${place && html`<span>${t('yourPlace', place)}</span>`}</div>
    ${av === null ? html`<button class="link" onClick=${() => setAv(u?.av ?? me.av)}>${t('changePic')}</button>` : html`<${PicPick} av=${av} set=${setAv} /><button class="go" onClick=${() => { pic(av); setAv(null); }}>${t('savePic')}</button>`}
    ${r ? html`<div class="stats">${box('by_avg', r.avg.toFixed(1))}${box('by_pts', r.pts)}${box('by_wins', r.wins)}${box('by_played', r.played)}</div>
      <section><h3>${t('byGame')}</h3><ul class="champs">${Object.entries(r.best).filter(([k]) => GAME_TEXT[k]).map(([k, b]) => html`<li key=${k} class=${'plain g-' + k}><b>${pickL(GAME_TEXT[k].name)}</b><span>${t('bestScore', b.top)}</span><span>${t('winsOf', b.wins, b.played)}</span></li>`)}</ul></section>` : html`<p class="big mid">${t('noGames')}</p>`}
    <a class="go alt" target="_blank" rel="noopener" href=${wa(t('famMsg') + '\n' + page('family-' + cloud.fam))}>${t('famSend')}</a><p class="soft mid">${t('famTip')}</p>
    <${Sure} cls="link" go=${out}>${t('logOut')}</${Sure}></main>`;
}

// The quiz writer: one question at a time, saved on this phone with every keystroke.
const SIZES = [10, 15, 20], blank = () => ({ q: '', o: ['', '', '', ''] });
export const myQuiz = fun => cleanQuiz(store.get(fun ? 'myvotes' : 'myquiz'));
const Thumb = ({ q }) => { const [u, set] = useState(null); useEffect(() => { let live = true; set(null); pics.open(q.p, q.pk).then(x => live && set(x), () => {}); return () => { live = false; }; }, [q.p]); return u && html`<img class="thumb" src=${u} alt="" />`; };
const begun = x => x.q.trim() || (x.o ?? []).some(o => o.trim()) || x.p || x.k === 'num' && String(x.a ?? '').trim();
const lastOne = l => l.reduce((a, x, k) => begun(x) ? k + 1 : a, 0);
// As many boxes as asked for, but never fewer than have already been written.
const sized = (l, want, fun) => { const need = Math.max(want, lastOne(l)), size = fun ? need : SIZES.find(v => v >= need) ?? need; return { size, list: [...l, ...Array(size).fill(0).map(() => fun ? { ...blank(), k: 'vote', who: 1 } : blank())].slice(0, size) }; };
// With `fun` it writes the eight family votes instead: no right answers, no points, saved and sent separately.
export function Writer({ me, back, use, tryIt, fun }) {
  const [z, setZ] = useState(() => { const s = store.get(fun ? 'myvotes' : 'myquiz'); return { name: s?.name || me.name, secs: s?.secs ?? 20, t: s?.t ?? 0, ...sized(s?.list ?? [], fun ? 8 : s?.size ?? 15, fun) }; }), [i, setI] = useState(0), [link, setLink] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const now = useRef(z), keep = n => { n.t = Date.now(); now.current = n; setZ(n); store.set(fun ? 'myvotes' : 'myquiz', n); setLink(''); }, q = z.list[i], kind = q.k ?? 'mc';
  const put = (at, more) => keep({ ...now.current, list: now.current.list.map((x, n) => n === at ? { ...x, ...more } : x) }), set = (k, v) => put(i, k === 'q' ? { q: v } : { o: q.o.map((o, m) => m === k ? v : o) });
  const one = x => cleanQuiz({ list: [x] }), okay = x => !!one(x), n = z.list.filter(okay).length, half = z.list.map((x, k) => begun(x) && !okay(x) ? k + 1 : 0).filter(Boolean), ready = n > 0 && !!z.name.trim(), withPics = ready && picIds(cleanQuiz(z)).length > 0;
  useEffect(() => { let live = true; if (ready && !withPics) pack(cleanQuiz(z)).then(s => live && setLink(page((fun ? 'votes-' : 'quiz-') + s))); return () => { live = false; }; }, [z]);
  const jump = k => { setI(k); setErr(''); };
  const photo = async e => { const f = e.target.files[0], at = i; e.target.value = ''; if (!f) return; setBusy(true); setErr(''); try { put(at, await pics.make(f)); } catch (x) { setErr(x.message === 'space' ? 'fullPic' : 'badPic'); } setBusy(false); };
  const share = async () => { const f = toFile(cleanQuiz(z), fun); if (navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (x) { if (x.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const field = (k, label, max, more = '') => html`<label class=${'field ' + more}><span>${label}</span><input id=${`z-${k}`} dir="auto" autocomplete="off" maxlength=${max} value=${k === 'q' ? q.q : q.o[k]} onInput=${e => set(k, e.target.value)} /></label>`;
  const flip = (k, label) => html`<${Seg} label=${label} value=${!!q[k]} set=${v => put(i, { [k]: v ? 1 : 0 })} items=${[[false, t('off')], [true, t('on')]]} />`;
  return html`<main class="writer"><${Top} title=${t(fun ? 'writeVotes' : 'writeQuiz')} back=${back} /><p>${t(fun ? 'votesTip' : 'writeTip')}</p>
    <label class="field"><span>${t('yourName')}</span><input id="z-name" dir="auto" maxlength="16" autocomplete="off" value=${z.name} onInput=${e => keep({ ...z, name: e.target.value })} /></label>
    ${!fun && html`<${Seg} label=${t('howLong')} value=${z.list.length} set=${v => { const n = sized(now.current.list, v); keep({ ...now.current, ...n }); if (i >= n.size) jump(0); }} items=${SIZES.filter(v => v >= lastOne(z.list)).map(v => [v, String(v)])} />`}
    <div class="nums-strip" role="group" aria-label=${t('questions')}>${z.list.map((x, k) => html`<button key=${k} class=${okay(x) ? 'ok' : begun(x) ? 'half' : ''} aria-current=${k === i} onClick=${() => jump(k)}>${k + 1}</button>`)}</div>
    <section class="card" key=${i}><h3>${t('qOf', i + 1, z.list.length)}</h3>
      ${!fun && html`<div class="kinds" role="group" aria-label=${t('kind')}>${['mc', 'vote', 'tf', 'num'].map(k => html`<button key=${k} aria-pressed=${kind === k} onClick=${() => put(i, { k: k === 'mc' ? undefined : k, a: k === 'tf' ? 0 : '', who: undefined })}>${t('k_' + k)}</button>`)}</div>`}
      ${field('q', t('ownQ'), 160)}
      ${q.p && html`<${Thumb} q=${q} key=${q.p} />`}${err && html`<p class="note" role="alert">${t(err)}</p>`}
      <div class="picrow"><label class="ghost filepick">${t(busy ? 'picBusy' : q.p ? 'swapPic' : 'addPic')}<input id="z-pic" type="file" accept="image/*" disabled=${busy} onChange=${photo} /></label>${q.p && html`<button class="link" onClick=${() => put(i, { p: undefined, pk: undefined, blur: 0 })}>${t('dropPic')}</button>`}</div>${q.p && html`<p class="soft">${t('picTip')}</p>`}
      ${kind === 'mc' ? html`${field(0, t('ownRight'), 70, 'right')}${field(1, t('ownWrong'), 70)}${field(2, t('wrongMore'), 70)}${field(3, t('wrongMore'), 70)}`
        : kind === 'vote' ? html`${!fun && html`<p class="soft">${t('voteTip')}</p>`}<${Seg} label=${t('voteFor')} value=${!!q.who} set=${v => put(i, { who: v ? 1 : undefined })} items=${[[false, t('voteOwn')], [true, t('voteWho')]]} />
          ${q.who ? html`<p class="soft">${t('voteWhoTip')}</p>` : [0, 1, 2, 3].map(k => field(k, t(k > 1 ? 'voteMore' : 'voteA', k + 1), 70))}`
        : kind === 'tf' ? html`<${Seg} label=${t('rightIs')} value=${q.a === 1 ? 1 : 0} set=${v => put(i, { a: v })} items=${[[0, t('yes')], [1, t('no')]]} />`
        : html`<label class="field right"><span>${t('numA')}</span><input id="z-a" dir="ltr" inputmode="decimal" autocomplete="off" maxlength="13" value=${q.a ?? ''} onInput=${e => put(i, { a: e.target.value })} /><small>${t('numTip')}</small></label>`}
      ${q.p && flip('blur', t('mystery'))}${kind !== 'vote' && flip('x2', t('dbl'))}
      <label class="field"><span>${t('noteQ')}</span><input id="z-note" dir="auto" autocomplete="off" maxlength="200" value=${q.note ?? ''} onInput=${e => put(i, { note: e.target.value })} /></label>
      <div class="row two"><button class="ghost" disabled=${!i} onClick=${() => jump(i - 1)}>${t('prevQ')}</button><button class="go" disabled=${i >= z.list.length - 1} onClick=${() => jump(i + 1)}>${t('nextQ')}</button></div></section>
    <p class="big mid">${t('readyN', n, z.list.length)}</p>${half.length > 0 && html`<p class="note">${t('halfDone', half.join(prefs.L ? '، ' : ', '))}</p>`}
    <div class="stack">${use && html`<button class="go" disabled=${!ready} onClick=${() => use(cleanQuiz(z))}>${t(fun ? 'useVotes' : 'useQuiz')}</button>`}${tryIt && html`<button class="go alt" disabled=${!ready} onClick=${() => tryIt(cleanQuiz(z))}>${t('tryMine')}</button>`}
      ${withPics ? html`<button class=${'go' + (use ? ' alt' : '')} onClick=${share}>${t('sendFile')}</button>` : link ? html`<a class=${'go' + (use ? ' alt' : '')} target="_blank" rel="noopener" href=${wa(t(fun ? 'votesMsg' : 'quizMsg', n) + '\n' + link)}>${t('sendQuiz')}</a>` : html`<button class="go" disabled>${t('sendQuiz')}</button>`}<p class="soft mid">${t(withPics ? 'fileTip' : 'sendTip')}</p></div></main>`;
}
