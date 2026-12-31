// The app: home, joining, the table, choosing games, scores and records.
import { render } from '../vendor/preact.js';
import { html, useState, useEffect, t, pickL, prefs, reduced, Bi, Food, Plate, PicPick, Face, Table, Progress, Timer, Count, Confetti, Seg, Chips, Sure, Icon, useClock } from './ui.js';
import { GAME_TEXT } from './i18n.js';
import { GAMES, TIMES, cleanQuiz, onlyVotes } from './games.js';
import { PACKS, CATS } from './content.js';
import { FOOD_NAMES, AVATARS } from './art.js';
import { SCREENS, stepKey } from './play.js';
import { CardHelp, Seats, BabyAdd, sideName } from './play2.js';
import { teamList } from './teams.js';
import { Session, store } from './session.js';
import { digits, uid } from './util.js';
import { snd, unlock, play } from './sound.js';
import { cloud } from './cloud.js';
import { records, merge } from './results.js';
import { TeamSetup, TeamPick, TeamNight, lastTeamWin, nightTeams } from './groups.js';
import { unpack, fromFile } from './quizfile.js';
import { pics, sample } from './pics.js';
import { sampleVotes } from './votes.js';
import { Midnight, MidnightCard, wall } from './midnight.js';
import { Login, Rankings, Profile, Writer, myQuiz, wa, page as pageLink } from './pages.js';

const PREVIEW = !!window.LAMMA_PREVIEW, HOURS = 6 * 3600e3;
const FULL = ['letters', 'family', 'votes', 'sketch', 'cards', 'words', 'draw', 'forecast', 'quiz'], MINI = ['proverb', 'baby', 'count', 'odd', 'blink', 'buzz'];
Object.assign(prefs, { L: (navigator.language || '').startsWith('ar') ? 1 : 0 }, store.get('prefs', {}));
const me = store.get('me') ?? { id: uid() + uid(), name: '', av: Math.floor(Math.random() * AVATARS) };
const ui = { page: 'home', code: '', sheet: null, shelf: false };
const go = (page, more = {}) => { Object.assign(ui, { page, sheet: null, shelf: false, linked: false }, more); if (page !== 'home') guard(); paint(); };
// The phone's Back button steps back inside Lamma. At the table it opens the menu, where leaving is a deliberate choice.
const guard = () => { if (!PREVIEW && !history.state?.lamma) history.pushState({ lamma: 1 }, ''); };
addEventListener('popstate', () => {
  if (PREVIEW || history.state?.lamma) return;
  if (session.mode) {
    if (ui.sheet) ui.sheet = null; else if (ui.page !== 'room') return go('room'); else if (ui.shelf) ui.shelf = false; else ui.sheet = 'room';
    guard(); return paint();
  }
  if (ui.sheet) { ui.sheet = null; paint(); } else if (ui.page !== 'home') go('home');
});
const fmt = c => c ? c.slice(0, 3) + ' ' + c.slice(3) : '';
const link = code => location.origin + location.pathname + '#' + code;
const saveMe = () => store.set('me', me);

function applyPrefs() {
  const r = document.documentElement; r.lang = prefs.L ? 'ar' : 'en'; r.dir = prefs.L ? 'rtl' : 'ltr';
  r.classList.toggle('big', prefs.big); snd.on = prefs.sound; store.set('prefs', prefs);
}
const setPref = (k, v) => { prefs[k] = v; applyPrefs(); if (k === 'sound' && v) { unlock(); setTimeout(play.good, 60); } paint(); };

const session = new Session(() => paint()); session.onFam = f => cloud.heard(f).then(ok => ok && paint());
let queued = false, last = {};
function paint() { if (!queued) { queued = true; queueMicrotask(() => { queued = false; follow(); render(html`<${App} />`, document.getElementById('app')); }); } }

// Notices what changed between two copies of the evening: sounds, saved records, and keeping the screen on.
function follow() {
  const S = session.S, k = S ? `${S.phase}.${S.g?.tok ?? ''}` : '';
  if (k !== last.k) {
    if (S?.phase === 'game') play.swoosh();
    if (S?.phase === 'board' && last.phase === 'game' || S?.phase === 'final' && last.phase !== 'final') play.win();
    if (S?.phase === 'game') ui.shelf = false;
    const at = S?.phase + (S?.g ? S.g.id + stepKey(S.g) : ''); if (at !== last.at) scrollTo(0, 0);
    last = { ...last, k, at, phase: S?.phase, g: S?.g?.id, n: S?.players.length };
  } else if (S && S.players.length > last.n) { play.pop(); last.n = S.players.length; }
  if (S) shareFam(S);
  // Watched on its own, not with the screen: a phone that slept through a whole game still notes the result.
  const kept = S && `${S.nightId}.${S.night.length}.${S.fam && S.fam === cloud.fam}`; if (S && kept !== last.kept) { last.kept = kept; if (session.mode !== 'demo') keepScores(S); }
  if (session.mode && document.visibilityState === 'visible') awake();
}
let lock, asking = false;
async function awake() { if (lock && !lock.released || asking) return; asking = true; try { lock = await navigator.wakeLock?.request('screen'); } catch { /* not supported */ } asking = false; }
// Every phone keeps the results it saw.
const sent = new Set();
function keepScores(S) {
  if (!S.night.length) return;
  const list = records(S), old = store.get('games', []), neu = list.filter(g => !old.some(o => o.id === g.id));
  if (neu.length) store.set('games', merge(old, neu).slice(-600));
  // Any logged-in phone at the table can save them. Each game has one id, so it is only ever stored once.
  if (session.isHost || S.fam && S.fam === cloud.fam) list.forEach(g => { if (!sent.has(g.id)) { sent.add(g.id); cloud.queue(g); } });
}
// The family's key travels with the table: whoever has it passes it to the master, and the master to everyone.
let offered = -1e9;
setInterval(() => session.S && shareFam(session.S), 5000);      // in case a message got lost
function shareFam(S) {
  if (!cloud.on || session.mode === 'demo') return;
  if (session.isHost) { if (session.room.fam !== cloud.fam) { session.room.fam = cloud.fam; session.room.touch(); } return; }
  if (S.fam) cloud.heard(S.fam).then(ok => ok && paint());
  if (cloud.fam && S.fam !== cloud.fam && session.mode === 'guest' && performance.now() - offered > 4000) { offered = performance.now(); session.link?.send('h', { k: 'fam', id: session.me.id, f: cloud.fam }); }
}

// Home and joining
const guests = [0, 9, 4, 2, 8, 13].map((av, i) => ({ id: 'g' + i, av, on: true, mood: [0, 2, 0, 3, 0, 2][i] }));
const Lang = () => html`<button class="tool" onClick=${() => setPref('L', prefs.L ? 0 : 1)} lang=${prefs.L ? 'en' : 'ar'}>${prefs.L ? 'English' : 'العربية'}</button>`;
function Home() {
  const host = store.get('host'), prev = store.get('last'), fresh = x => x && Date.now() - x.t < HOURS;
  return html`<main class="home"><header class="bar"><${Lang} /><span class="grow" /><button class="tool sq" aria-label=${t('settings')} onClick=${() => { ui.sheet = 'settings'; paint(); }}><${Icon} n="gear" /></button></header>
    <${Table} people=${guests}><h1><span lang="ar">لمّة</span><span>Lamma</span></h1></${Table}>
    <p class="tag">${t('tagline')}</p>
    ${session.trouble && html`<p class="note" role="alert">${t({ full: 'tFull', locked: 'tLocked', out: 'tOut', twin: 'tTwin' }[session.trouble] ?? 'tOut')}</p>`}
    <div class="stack">${!PREVIEW && fresh(host) && html`<button class="go" onClick=${() => { unlock(); session.resume(me, store.get('host') ?? host); go('room'); }}>${t('carryHost', fmt(host.code))}</button>`}
      ${!PREVIEW && !fresh(host) && fresh(prev) && me.name && html`<button class="go" onClick=${() => { unlock(); session.join(me, prev.code); go('room'); }}>${t('carryJoin', fmt(prev.code))}</button>`}
      <button class="go" onClick=${() => go('who', { next: PREVIEW ? 'demo' : 'host' })}>${t('start')}</button>
      ${!PREVIEW && html`<button class="go alt" onClick=${() => go('who', { next: 'join' })}>${t('join')}</button><button class="link" onClick=${() => go('who', { next: 'demo' })}>${t('practise')}</button>`}
      <button class="link" onClick=${() => go('records')}>${t('rankings')}</button>${cloud.on && html`<button class="link" onClick=${() => go('me', { from: 'home' })}>${cloud.user ? html`${t('myProfile')} (<bdi>${cloud.user.name}</bdi>)` : t('login')}</button>`}</div>
    ${PREVIEW && html`<p class="soft">${t('preview')}</p>`}</main>`;
}
function Who() {
  const [name, setName] = useState(me.name), [av, setAv] = useState(me.av), [code, setCode] = useState(ui.code), join = ui.next === 'join';
  const c = digits(code).replace(/\D/g, '').slice(0, 6), ok = name.trim() && (!join || c.length === 6);
  const start = e => { e.preventDefault(); if (!ok) return; Object.assign(me, { name: name.trim(), av }); saveMe(); cloud.keepPic(me.name, av); unlock(); ui.next === 'host' ? session.create(me) : join ? session.join(me, c) : session.practise(me); history.replaceState(null, '', location.pathname + location.search); go('room'); };
  return html`<main class="whoami"><header class="bar"><button class="tool sq" aria-label=${t('back')} onClick=${() => go('home')}><${Icon} n="back" /></button><span class="grow" /><${Lang} /></header>
    <form onSubmit=${start}><div class="hero"><${Plate} i=${av} mood=${name.trim() ? 0 : 3} key=${av} cls="hop" /><b dir="auto">${name.trim() || pickL(FOOD_NAMES[av])}</b></div>
      ${join && ui.linked ? html`<p class="mid soft">${t('code')} <b dir="ltr">${fmt(c)}</b></p>` : join && html`<label class="field code"><span>${t('code')}</span><input id="code" inputmode="numeric" autocomplete="off" placeholder="000 000" value=${fmt(c)} onInput=${e => { setCode(e.target.value); }} /><small>${t('codeHint')}</small></label>`}
      <label class="field"><span>${t('yourName')}</span><input id="name" dir="auto" maxlength="16" autocomplete="off" value=${name} onInput=${e => setName(e.target.value)} /><small>${t('nameHint')}</small></label>
      <p class="lab">${t('pickFood')}</p><${PicPick} av=${av} set=${i => { setAv(i); play.tap(); }} />
      <div class="dockgo"><button class="go" disabled=${!ok}>${join ? t('sit') : t('open')}</button>${join && html`<button type="button" class="link tvonly" disabled=${c.length !== 6} onClick=${() => { session.join(me, c, true); go('room'); }}>${t('tv')}</button>`}</div></form></main>`;
}

// The table
// Between games: log in to keep your scores, and hand over a quiz written on this phone.
// `Q` is what the table already has. Undefined means the master's phone is on an older page that can't take votes yet.
function Hand({ Q, my, fun }) {
  const [sent, setSent] = useState(false), z = my && Q !== undefined && session.mode !== 'demo' && myQuiz(fun), mine = Q?.by === my?.id && Q?.t === z?.t && Q?.n === z?.list.length, lack = Q ? pics.missing(Q.pics).length : 0;
  return html`${!session.isHost && !mine && lack > 0 && html`<p class="soft mid">${t('picsPart', Q.pics.length - lack, Q.pics.length)}</p>`}${z && (mine ? html`<p class="soft mid">${Q.have < Q.pics.length ? t('picsGo', Q.have, Q.pics.length) : t(fun ? 'gaveVotes' : 'gaveQuiz')}</p>` : html`<button class="go alt" onClick=${() => { setSent(true); session.giveQuiz(z, fun); }}>${t(sent ? 'sending' : fun ? 'giveVotes' : 'giveQuiz', z.list.length)}</button>`)}`;
}
function Extras({ S, my }) {
  return html`${S.test && html`<p class="note">${t('testOn')}</p>`}${session.mode !== 'demo' && html`<${MidnightCard} S=${S} set=${session.isHost ? v => { session.room.cities = v; session.room.touch(); store.set('cities', v); } : null} />`}${S.teams && (my || session.isHost) && (S.phase === 'lobby' || !my?.team || session.isHost && S.players.some(p => p.on && !p.team)) && html`<${TeamPick} S=${S} me=${my?.id} room=${session.room} act=${a => session.act(a)} />`}<${Hand} key="q" Q=${S.quiz} my=${my} /><${Hand} key="v" Q=${S.votes} my=${my} fun=${1} />
    ${my && session.mode !== 'demo' && html`<${BabyAdd} S=${S} saved=${babyMine()} set=${x => session.addBaby(x)} />`}${session.mode === 'host' && cloud.on && !cloud.fam && html`<p class="soft mid">${t('noFam')}</p>`}${my && cloud.on && !cloud.user && cloud.fam && session.mode !== 'demo' && html`<button class="link" onClick=${() => go('me', { from: 'room' })}>${t('saveScores')}</button>`}`;
}
const babyMine = () => { const x = store.get('baby'); return x?.code === session.code ? x : null; };
function Lobby({ S, my }) {
  const [qr, setQr] = useState(false), [done, setDone] = useState(false), host = session.isHost, code = session.code, demo = session.mode === 'demo', master = S.players.find(p => p.id === S.host)?.name ?? '';
  const url = link(code);
  return html`<main class="lobby"><${Table} people=${S.players} me=${my?.id} tall=${1}>${qr ? html`<${Qr} text=${url} />` : html`<small>${t('code')}</small><strong class="codebig" dir="ltr">${fmt(code)}</strong><small>${t('atTable', S.players.filter(p => p.on).length)}</small>`}</${Table}>
    ${demo && html`<p class="soft mid">${t('preview')}</p>`}
    ${host ? html`<div class="stack">${!demo && html`<div class="row two"><a class="go alt" target="_blank" rel="noopener" href=${'https://wa.me/?text=' + encodeURIComponent(t('inviteMsg', url, fmt(code)))}>${t('invite')}</a><button class="go alt" onClick=${() => setQr(!qr)}>${t(qr ? 'hideQr' : 'showQr')}</button></div>
        <button class="link" onClick=${() => navigator.clipboard?.writeText(url).then(() => { setDone(true); setTimeout(() => setDone(false), 2000); }, () => {})}>${t(done ? 'copied' : 'copy')}</button><p class="soft mid">${t('keepOpen')}</p><${Seg} label=${t('testRun')} value=${!!S.test} set=${v => { session.room.test = v; session.room.touch(); }} items=${[[false, t('off')], [true, t('on')]]} />`}<${Seg} label=${t('teams')} value=${session.room.teamsOn} set=${v => session.room.setTeams(v)} items=${[[false, t('off')], [true, t('on')]]} />${session.room.teamsOn && html`<${TeamSetup} room=${session.room} />`}<${Extras} S=${S} my=${my} /></div><button class="go pin" onClick=${() => { ui.shelf = true; paint(); }}>${t('pick')}</button>`
      : html`<div class="stack"><p class="ask"><b>${t('waitStart', master)}</b></p><${Extras} S=${S} my=${my} />${my && html`<button class="go alt" onClick=${() => { ui.shelf = true; paint(); }}>${t('suggest')}</button>`}</div>`}</main>`;
}
function Qr({ text }) {
  const [svg, set] = useState('');
  useEffect(() => { const make = () => { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); set(q.createSvgTag({ cellSize: 4, margin: 2, scalable: true })); }; if (window.qrcode) return make(); const s = document.createElement('script'); s.src = 'vendor/qrcode.js'; s.onload = make; document.head.append(s); }, [text]);
  return html`<div class="qr" dangerouslySetInnerHTML=${{ __html: svg }} />`;
}

// Choosing a game: one full-width band of colour each
const cfg = store.get('cfg', {});
function Shelf({ S, my }) {
  const lack = session.isHost ? pics.missing(S.baby?.pics) : []; useClock(1000, !!S.baby); const [open, setOpen] = useState(null), host = session.isHost, wish = Object.values(S.wish), mine = my && S.wish[my.id];
  const band = id => { const G = GAME_TEXT[id], n = wish.filter(w => w === id).length, c = cfg[id] ??= {}, set = (k, v) => { c[k] = v; store.set('cfg', cfg); paint(); }, on = open === id;
    return html`<section key=${id} class=${`band g-${id} ${on ? 'open' : ''}`}><button class="top" aria-expanded=${host ? on : null} aria-pressed=${host ? null : mine === id} onClick=${() => { play.tap(); host ? setOpen(on ? null : id) : session.act({ like: id }); }}>
        <span class="grow"><${Bi} t=${G.name} cls="name" /><span class="line">${G.fresh ? html`<b class="fresh">${t('fresh')}</b> ` : ''}${S.night.some(x => x.id === id) ? html`<b>✓ ${t('playedTonight')}</b> · ` : ''}${pickL(G.line)}</span></span><${Emblem} id=${id} />${(n > 0 || mine === id) && html`<span class="hearts"><${Icon} n="heart" />${n}</span>`}</button>
      ${on && html`<div class="more"><p class="soft">${G.mins ? t('mins', G.mins) : t('anyLength')}${G.need > S.players.length ? html` · <b>${t('bestWith', G.need)}</b>` : ''}</p><${Options} id=${id} c=${c} set=${set} /><button class="go" disabled=${id === 'family' && !S.quiz || id === 'votes' && !S.votes || id === 'baby' && (S.baby?.pics.length ?? 0) - lack.length < 2} onClick=${() => { play.swoosh(); session.room.start(id, { ...c, lack, own: id === 'quiz' && c.useOwn !== false ? store.get('own', []) : [], only: session.mode === 'demo' ? ['B', 'M', 'S'] : null, script: id === 'letters' && session.mode === 'demo' ? 'both' : c.script }); }}>${t('play')}</button></div>`}</section>`; };
  return html`<main class="shelf"><header class="bar"><button class="tool sq" aria-label=${t('back')} onClick=${() => { ui.shelf = false; paint(); }}><${Icon} n="back" /></button><h2>${t(host ? 'pick' : 'suggest')}</h2></header><h3>${t('full')}</h3>${FULL.map(band)}<h3>${t('mini')}</h3>${MINI.map(band)}</main>`;
}
const Emblem = ({ id }) => ({
  letters: html`<span class="emb tiles3"><b>B</b><b>ب</b></span>`, quiz: html`<span class="emb q4"><i /><i /><i /><i /></span>`, forecast: html`<span class="emb bars3"><i /><i /><i /></span>`,
  family: html`<span class="emb"><b>?!</b></span>`, votes: html`<span class="emb"><b>👆</b></span>`, words: html`<span class="emb w4"><i /><i /><i /><i /><i /><i /><i /><i /><i /></span>`, cards: html`<span class="emb fan3"><b class="c0">7</b><b class="c1">⇄</b><b class="c2">3</b></span>`,
  sketch: html`<span class="emb pen5"><svg viewBox="0 0 60 60"><path d="M8 50l6-16L40 8l12 12-26 26z" /><path d="M6 56h48" /></svg></span>`, proverb: html`<span class="emb"><b>“...”</b></span>`, baby: html`<span class="emb"><b>👶</b></span>`,
  draw: html`<span class="emb"><svg viewBox="0 0 60 60"><path d="M6 46c8-30 14-34 18-20s6 14 10-2 10-14 8 2 6 12 12 4" /></svg></span>`, count: html`<span class="emb"><b>1+9</b></span>`,
  odd: html`<span class="emb faces4"><${Food} i=${1} /><${Food} i=${1} /><${Food} i=${1} mood=${1} /><${Food} i=${1} /></span>`, blink: html`<span class="emb"><${Food} i=${13} mood=${2} /></span>`, buzz: html`<span class="emb"><i class="btn" /></span>`,
})[id];
function Options({ id, c, set }) {
  const n = (label, items, d) => html`<${Seg} label=${label} value=${c.rounds ?? d} set=${v => set('rounds', v)} items=${items.map(v => [v, v])} />`;
  if (id === 'family' || id === 'votes') return html`<${FamilyQuizSetup} fun=${id === 'votes'} />${session.S[id === 'votes' ? 'votes' : 'quiz'] && html`<${QuizTimes} get=${k => c[k] ?? TIMES[k][3]} set=${set} />`}`;
  if (id === 'letters') return html`${n(t('rounds'), [1, 2, 3, 4], 2)}<${Seg} label=${t('alphabet')} value=${c.script ?? 'both'} set=${v => set('script', v)} items=${[['both', t('both')], ['en', 'ABC'], ['ar', 'أبت']]} /><${Seg} label=${t('time')} value=${c.secs ?? 120} set=${v => set('secs', v)} items=${[[60, '1:00'], [90, '1:30'], [120, '2:00'], [180, '3:00']]} /><${Chips} label=${t('cats')} min=${3} value=${c.cats ?? Object.keys(CATS)} set=${v => set('cats', v)} items=${Object.entries(CATS).map(([k, v]) => [k, pickL(v)])} />`;
  if (id === 'quiz') return html`${n(t('questions'), [5, 8, 12], 8)}<${Chips} label=${t('topics')} value=${c.packs ?? Object.keys(PACKS)} set=${v => set('packs', v)} items=${Object.entries(PACKS).map(([k, v]) => [k, pickL(v)])} /><${Own} c=${c} set=${set} />`;
  const teams = session.room?.teamsOn && teamList(session.room.places).length > 1, seg = (k, label, items, d) => html`<${Seg} label=${t(label)} value=${c[k] ?? d} set=${v => set(k, v)} items=${items} />`;
  const sides = html`${teams && seg('mix', 'sidesFrom', [[false, t('ourTeams')], [true, t('mixAll')]], false)}${(!teams || c.mix) && seg('sides', 'sidesN', [[0, t('auto')], [2, 2], [3, 3], [4, 4]], 0)}`, cap = seg('who', 'whoPlays', [['any', t('anyone')], ['cap', t('captain')]], 'any');
  if (id === 'words') return html`${sides}${cap}`;
  if (id === 'cards') { const team = c.mode === 'teams', many = session.S.players.filter(p => p.on).length; return html`${seg('mode', 'howPlay', [['solo', t('solo')], ['teams', t('r_team')]], 'solo')}${team ? html`${sides}${cap}` : seg('bots', 'pcN', [['auto', t('auto')], [0, 0], [1, 1], [2, 2], [3, 3]], 'auto')}${many < 2 ? html`<p class="note">${t('pcAlone')}</p>` : !team && many > 10 && html`<p class="note">${t('pcMany')}</p>`}${seg('rounds', 'rounds', [[1, 1], [2, 2], [3, 3], ['goal', '500']], 1)}${seg('hand', 'handN', [[5, 5], [7, 7]], 7)}${seg('pile', 'stackUp', [[false, t('off')], [true, t('on')]], false)}<p class="soft">${t('stackTip')}</p><${CardHelp} />`; }
  if (id === 'sketch') return html`${seg('mode', 'howPlay', [['solo', t('solo')], ['teams', t('r_team')]], 'solo')}${c.mode === 'teams' && sides}${n(t('drawings'), [4, 6, 8, 12], 6)}${seg('secs', 'drawTime', [[60, '1:00'], [80, '1:20'], [120, '2:00']], 80)}`;
  if (id === 'proverb') return n(t('rounds'), [4, 6, 10], 6);
  if (id === 'baby') { const b = session.S.baby?.pics ?? [], lack = pics.missing(b).length; return html`<p class="big">${t('babyN', b.length)}</p>${lack > 0 && html`<p>${t('picsPart', b.length - lack, b.length)}</p>`}<p>${t('babyHow')}</p>`; }
  if (id === 'forecast') return n(t('rounds'), [2, 4, 6], 4);
  if (id === 'draw') return n(t('rounds'), [1, 2, 3], 2);
  if (id === 'count') return n(t('rounds'), [1, 3, 5], 3);
  if (id === 'blink') return n(t('rounds'), [2, 4, 6], 4);
  if (id === 'buzz') return n(t('questions'), [5, 10, 20], 5);
  return null;
}
// Works before the quiz and during it. A change takes effect from the next step.
const QuizTimes = ({ get, set }) => html`<div class="times">${['read', 'secs', 'gap'].map(k => { const [min, max, by] = TIMES[k], v = get(k), name = t({ read: 'tRead', secs: 'tSecs', gap: 'tGap' }[k]);
  return html`<div class="opt" key=${k}><span>${name}</span><div class="stepper" role="group" aria-label=${name}><button aria-label=${t('less')} disabled=${v <= min} onClick=${() => set(k, Math.max(min, v - by))}>−</button><b aria-live="polite">${v ? t('secN', v) : t('tWait')}</b><button aria-label=${t('moreS')} disabled=${v >= max} onClick=${() => set(k, Math.min(max, v + by))}>+</button></div></div>`; })}</div>`;
function FamilyQuizSetup({ fun }) {
  const S = session.S, q = fun ? S.votes : S.quiz, w = q && !fun ? session.room.writer().map(id => S.players.find(p => p.id === id)?.name).join(' + ') : '';
  const [err, setErr] = useState(false); useClock(1000, !!q?.pics.length);
  const file = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const got = await fromFile(f).catch(() => null); setErr(!got); if (got) { store.set(got.fun ? 'fvotes' : 'fquiz', got.z); session.room.setQuiz(got.z, null, got.fun); } };
  return html`${q?.pics.length > 0 && html`<p class="note">${q.have < q.pics.length ? t('picsHost', q.have, q.pics.length) : performance.now() - session.waiting < 3500 && session.waiting ? t('picsWait') : t('picsOk', q.pics.length)}</p>`}${err && html`<p class="note" role="alert">${t('badQuiz')}</p>`}${q ? html`<p class="big">${t('quizFrom', q.name, q.n)}</p><p>${fun ? t('allVote') : w ? t('sitsOut', w) : t('notHere')}</p>` : html`<p>${t(fun ? 'noVotes' : 'noQuiz')}</p>`}
    ${session.mode !== 'demo' && html`<a class="go alt" target="_blank" rel="noopener" href=${wa(t(fun ? 'askVMsg' : 'askMsg') + '\n' + pageLink(fun ? 'votes' : 'write'))}>${t(fun ? 'askVotes' : 'askQuiz')}</a><button class="link" onClick=${() => go(fun ? 'votes' : 'write', { from: 'room' })}>${t('writeSelf')}</button><label class="link filepick">${t('openFile')}<input id=${fun ? 'v-file' : 'q-file'} type="file" accept=".txt,text/plain" onChange=${file} /></label><button class="link" onClick=${() => fun ? session.room.setQuiz(sampleVotes(), null, 1) : sample().then(z => session.room.setQuiz(z, null))}>${t(fun ? 'sampleV' : 'sampleQ')}</button>`}`;
}
function Own({ c, set }) {
  const [list, setList] = useState(store.get('own', [])), [f, setF] = useState(null), keep = l => { setList(l); store.set('own', l); };
  return html`<div class="own"><div class="opt"><span>${t('own')} (${list.length})</span>${list.length > 0 && html`<div class="seg"><button aria-pressed=${c.useOwn !== false} onClick=${() => set('useOwn', true)}>${t('ownUse')}</button><button aria-pressed=${c.useOwn === false} onClick=${() => set('useOwn', false)}>${t('off')}</button></div>`}</div>
    ${list.map((q, i) => html`<p key=${i} class="ownq"><span dir="auto">${q.q}</span><button class="link" onClick=${() => keep(list.filter((_, k) => k !== i))}>${t('remove')}</button></p>`)}
    ${f ? html`<div class="ownf">${[['ownQ', 'q'], ['ownRight', 0], ['ownWrong', 1], ['ownWrong', 2], ['ownWrong', 3]].map(([l, k]) => html`<label class="field" key=${k}><span>${t(l)}</span><input id=${'own-' + k} dir="auto" maxlength=${k === 'q' ? 140 : 60} value=${k === 'q' ? f.q : f.o[k]} onInput=${e => { const v = e.target.value; setF(k === 'q' ? { ...f, q: v } : { ...f, o: f.o.map((x, i) => i === k ? v : x) }); }} /></label>`)}
      <button class="go alt" disabled=${!f.q.trim() || f.o.some(x => !x.trim())} onClick=${() => { keep([...list, { q: f.q.trim(), o: f.o.map(x => x.trim()) }].slice(-30)); setF(null); }}>${t('save')}</button></div>`
      : html`<button class="link" onClick=${() => setF({ q: '', o: ['', '', '', ''] })}>${t('ownAdd')}</button>`}</div>`;
}

// Playing
// Who is still thinking. Only the master sees it, so nobody is put on the spot.
function Slow({ S }) {
  const g = S.g, left = S.players.filter(p => p.on && p.id !== S.mine && !g.got.includes(p.id) && !g.sit.includes(p.id));
  return g.id !== 'sketch' && g.got.length > 0 && left.length > 0 && html`<p class="slow">${left.length > 4 ? t('waitMany', left.length) : t('waitFor', left.map(p => p.name).join(prefs.L ? '، ' : ', '))} <small>${t('onlyYou')}</small></p>`;
}
function Game({ S, my }) {
  const g = S.g, look = g.fun ? 'votes' : g.id, G = GAME_TEXT[look], View = SCREENS[g.id], out = my && g.sit?.includes(my.id), id = out ? null : my?.id ?? null; S.mine = my?.id;
  return html`<main class="game"><div class="strip"><b>${g.goal ? t('toGoal', g.round) : g.of > 1 && g.step !== 'intro' ? t(g.id === 'quiz' || g.id === 'proverb' || g.id === 'family' || g.id === 'buzz' ? 'qOf' : 'round', g.round, g.of) : pickL(G.name)}</b><${Timer} g=${g} key=${g.tok + g.tv} /></div>${session.isHost && session.mode !== 'demo' && html`<${Slow} S=${S} />`}
    ${g.step === 'intro' ? html`<div class="intro" key="intro"><${Emblem} id=${look} /><h1><${Bi} t=${G.name} /></h1><${Seats} S=${S} g=${g} me=${id} act=${a => session.act(a)} boss=${session.isHost} capped=${g.capped} /><ol>${G.how.map((h, i) => html`<li key=${i} style=${`--i:${i}`}><${Bi} t=${h} /></li>`)}</ol>${id && !g.got.includes(id) ? html`<button class="go" onClick=${() => { session.act({ ok: 1 }); play.tap(); }}>${t('ready')}</button>` : html`<div class="wait"><p>${t('getReady')}</p><${Progress} S=${S} /></div>`}</div>`
      : html`<div class="step" key=${stepKey(g)}><${View} S=${S} g=${g} me=${id} act=${(a, slot) => session.act(a, slot)} ops=${g.id === 'sketch' ? session.ops : null} skip=${session.isHost ? () => { if (['reveal', 'read'].includes(session.room.G?.step)) session.room.skip(); } : null} clock=${session.isHost ? null : session.clock} /></div>`}
    ${g.paused && html`<div class="veil"><h2>${t('paused')}</h2>${session.isHost && html`<button class="go" onClick=${() => session.room.pause()}>${t('resume')}</button>`}</div>`}</main>`;
}

// Scores: the top three and your own line. Never a bottom of the table.
const ranks = S => [...S.players].sort((a, b) => b.pts - a.pts);
const Podium = ({ S }) => { const r = ranks(S).filter(p => p.pts > 0), top = r.slice(0, 3); return html`<div class="podium">${[1, 0, 2].map(i => top[i] ? html`<div key=${top[i].id} class=${'p' + (r.findIndex(x => x.pts === top[i].pts) + 1)}><${Face} p=${top[i]} mood=${i ? 0 : 2} /><i><${Count} to=${top[i].pts} wait=${400} /></i></div>` : html`<div key=${'e' + i} />`)}</div>`; };
function Board({ S, my }) {
  const host = session.isHost, L = S.last, G = L && GAME_TEXT[L.id], names = L?.win.map(id => S.players.find(p => p.id === id)?.name).filter(Boolean).join(' + '), side = L?.side?.map(sideName).join(' + '), team = side || names && lastTeamWin(S);
  return html`<main class=${`board g-${L?.id ?? 'home'}`}>${names && html`<${Confetti} />`}<p class="soft">${G && pickL(G.name)}</p><h2 class="q">${names ? t('winsGame', team || names) : t(L?.pc ? 'pcWins' : L?.id === 'votes' ? 'funEnd' : 'noWin')}</h2>${side ? html`<p class="big mid">${names}</p>` : team && html`<p class="big mid">${t('bestPlayer', names)}</p>`}<${TeamNight} S=${S} my=${my} />
    ${S.players.some(p => p.pts) && html`<h3>${t('tonight')}</h3><${Podium} S=${S} />`}
    ${my && html`<p class="mine"><${Food} i=${my.av} /><span>${L?.gain[my.id] ? t('plus', L.gain[my.id]) : t('you')}</span><b>${t('points', my.pts)}</b></p>`}
    <div class="stack">${session.tryout && html`<button class="go" onClick=${() => { const back = session.tryout; session.leave(); go(back, { from: 'home' }); }}>${t('backWrite')}</button>`}<${Extras} S=${S} my=${my} />${session.tryout ? null : host ? html`<${Sure} cls="go alt" go=${() => session.room.finish()}>${t('endNight')}</${Sure}>`
      : html`<p class="ask"><b>${t('waitMaster', S.players.find(p => p.id === S.host)?.name ?? '')}</b></p>${my && html`<button class="go alt" onClick=${() => { ui.shelf = true; paint(); }}>${t('suggest')}</button>`}`}</div>${host && !session.tryout && html`<button class="go pin" onClick=${() => { ui.shelf = true; paint(); }}>${t('pickNext')}</button>`}</main>`;
}
function Final({ S, my }) {
  const r = ranks(S), top = r.filter(p => p.pts && p.pts === r[0].pts), T = nightTeams(S), order = [...top, ...S.players.filter(p => !top.includes(p)).sort((a, b) => a.name.localeCompare(b.name))];
  return html`<main class="final"><${Confetti} n=${60} />${T.teams.length > 0 && html`<h3>${t('teamStar')}</h3><h2 class="q bigq">${T.teams.map(x => x.n).join(' + ')}</h2><p class="big mid">${T.teams.flatMap(x => x.who).map(p => p.n).join(' + ')}</p>${T.places.length > 0 && html`<p class="mid"><b>${t('placeStar', T.places.map(x => x.n).join(' + '))}</b></p>`}`}${top.length > 0 && html`<h3>${t('nightWinner')}</h3><div class="faces stars">${top.map(p => html`<${Face} key=${p.id} p=${p} cls="giant hop" mood=${2} sub=${t('points', p.pts)} />`)}</div>`}
    <h2>${t('titles')}</h2><ul class="titles">${order.map((p, i) => html`<li key=${p.id} class=${p.id === my?.id ? 'me' : ''} style=${`--i:${i}`}><${Plate} i=${p.av} /><span><small dir="auto">${p.name}</small><${Bi} t=${S.titles?.[p.id] ?? ['', '']} /></span></li>`)}</ul>
    <div class="stack">${session.isHost && html`<button class="go" onClick=${() => session.room.again()}>${t('newNight')}</button>`}<button class="go alt" onClick=${() => { session.leave(); go('records'); }}>${t('rankings')}</button></div></main>`;
}
const home = () => go('home'), was = () => go(ui.from === 'room' && session.mode ? 'room' : 'home');
const Records = () => html`<${Rankings} me=${me} back=${was} open=${() => go('me', { from: 'home' })} />`;
function Me() {
  const wear = (name, av) => { Object.assign(me, { name, av }); saveMe(); if (session.mode && session.me) { Object.assign(session.me, { name, av }); session.room ? session.room.join(session.me) : session.link && session.hello(); } }, done = (name, av) => { wear(name, av); was(); };
  return cloud.user ? html`<${Profile} me=${me} back=${was} pic=${av => { wear(cloud.user.name, av); cloud.keepPic(me.name, av); }} out=${() => { cloud.logOut(); was(); }} />` : html`<${Login} me=${me} done=${done} back=${was} />`;
}
const Write = ({ fun }) => html`<${Writer} key=${fun ? 'v' : 'q'} fun=${fun} me=${me} back=${was} use=${session.isHost ? z => { session.giveQuiz(z, fun); go('room', { shelf: true }); } : null} tryIt=${session.mode ? null : z => { unlock(); session.tryQuiz({ ...me, name: me.name || z.name }, z, fun); go('room'); }} />`;
const Votes = () => html`<${Write} fun=${1} />`;
const Loaded = () => html`<main class="finding">${ui.quiz ? html`<div class="target"><${Food} i=${0} /></div><h2>${t(ui.fun ? 'votesIn' : 'loaded')}</h2><p class="big">${t('quizFrom', ui.quiz.name, ui.quiz.list.length)}</p><p>${t(ui.fun ? 'votesInTip' : 'loadedTip')}</p>` : html`<div class="target"><${Food} i=${8} mood=${3} /></div><p class="big">${t('badQuiz')}</p>`}<button class="go" onClick=${home}>${t('great')}</button></main>`;

// Opened from the family link
const Joined = () => html`<main class="finding"><div class="target"><${Food} i=${0} mood=${ui.ok ? 0 : 3} /></div>${ui.ok ? html`<h2>${t('famOk')}</h2><p class="big">${t(cloud.user ? 'famIn' : 'famLogin')}</p>` : html`<p class="big">${t('famBad')}</p>`}
  ${ui.ok && !cloud.user && html`<button class="go" onClick=${() => go('me', { from: 'home' })}>${t('login')}</button>`}<button class=${ui.ok && !cloud.user ? 'link' : 'go'} onClick=${home}>${t(ui.ok && !cloud.user ? 'later' : 'great')}</button></main>`;

// The master's controls, and settings for everyone
function Sheet({ S, my }) {
  const r = session.room, live = S?.phase === 'game', shut = () => { ui.sheet = null; paint(); };
  useEffect(() => { const k = e => e.key === 'Escape' && shut(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const yes = (k, l) => html`<${Seg} label=${t(l)} value=${prefs[k]} set=${v => setPref(k, v)} items=${[[true, t('on')], [false, t('off')]]} />`;
  return html`<div class="shade" onClick=${e => e.target === e.currentTarget && shut()}><div class="sheet" role="dialog" aria-modal="true" aria-label=${t(r ? 'master' : 'settings')}><header class="bar"><h2>${t(r ? 'master' : 'settings')}</h2><span class="grow" /><button class="tool sq" aria-label=${t('close')} onClick=${shut}><${Icon} n="x" /></button></header>
    ${r && live && html`<div class="ctl"><button onClick=${() => { r.pause(); shut(); }}>${t(S.g.paused ? 'resume' : 'pause')}</button><button disabled=${!S.g.timed} onClick=${() => { r.more(); shut(); }}>${t('more')}</button><button onClick=${() => { r.skip(); shut(); }}>${t('next')}</button><${Sure} go=${() => { r.finishGame(); shut(); }}>${t('endGame')}</${Sure}></div>`}
    ${r && r.G?.id === 'family' && html`<${QuizTimes} get=${k => r.G[k] ?? TIMES[k][3]} set=${(k, v) => { r.G[k] = v; (cfg[r.G.fun ? 'votes' : 'family'] ??= {})[k] = v; store.set('cfg', cfg); r.touch(); }} />`}
    ${r && html`<${Seg} label=${t('pace')} value=${S.pace} set=${v => { r.pace = v; r.touch(); }} items=${[['calm', t('calm')], ['normal', t('normal')], ['quick', t('quick')]]} />
      <div class="opt"><span>${t('people')}</span><button class="link" onClick=${() => { r.lock = !r.lock; r.touch(); }}>${t(S.lock ? 'unlock' : 'lock')}</button></div><ul class="roster">${S.players.map(p => html`<li key=${p.id}><${Food} i=${p.av} mood=${p.on ? 0 : 1} /><b dir="auto">${p.name}</b>${p.id !== S.host && html`<${Sure} cls="link" go=${() => session.kick(p.id)}>${t('remove')}</${Sure}>`}</li>`)}</ul>`}
    <${Seg} label="Language · اللغة" value=${prefs.L} set=${v => setPref('L', v)} items=${[[0, 'English'], [1, 'العربية']]} />${yes('both', 'showBoth')}${yes('big', 'big')}${yes('sound', 'sound')}
    ${session.link && html`<p class="soft">${t('relays', ...session.link.count)}</p>`}${S && html`<${Sure} cls="go bad" go=${() => { session.leave(); go('home'); }}>${t(r && session.mode === 'host' ? 'leaveHost' : 'leave')}</${Sure}>`}</div></div>`;
}
function RoomView() {
  const S = session.S, my = S?.players.find(p => p.id === session.me?.id);
  useClock(1000, !S);
  if (!session.mode) { if (ui.page === 'room') queueMicrotask(() => go('home')); return null; }
  if (!S || session.mode === 'guest' && !my) { const slow = performance.now() - session.t0 > 9000; return html`<main class="finding"><div class="target spinny"><${Food} i=${me.av} mood=${slow ? 3 : 0} /></div><p class="big">${slow ? t('notFound', fmt(session.code)) : t('finding')}</p><button class="link" onClick=${() => { session.leave(); go('who', { next: 'join', code: session.code }); }}>${t('back')}</button></main>`; }
  const page = ui.shelf && S.phase !== 'game' && S.phase !== 'final' ? 'shelf' : S.phase, skin = S.phase === 'game' ? S.g.fun ? 'votes' : S.g.id : page === 'board' ? S.last?.id ?? 'home' : 'home';
  return html`<div class=${`scr g-${skin} ${session.mode === 'tv' ? 'tv' : ''}`} key=${page + skin}>
    <header class="bar room"><span class="tool plain" dir="ltr">${fmt(session.code)}</span><span class="grow" />${html`<button class=${`tool ${session.isHost ? 'boss' : 'sq'}`} aria-label=${t(session.isHost ? 'master' : 'settings')} onClick=${() => { ui.sheet = 'room'; paint(); }}>${session.isHost ? html`<${Icon} n="crown" /> ${t('master')}` : html`<${Icon} n="gear" />`}</button>`}</header>
    ${session.mode !== 'demo' && (!session.up || session.cut) && html`<p class="note" role="status">${t('offline')}</p>`}
    ${session.quiet > 0 && session.up && html`<div class="note" role="alert"><b>${t('hostGone', S.players.find(p => p.id === S.host)?.name ?? '')}</b> ${t(session.quiet > 1 ? 'hostGoneTip' : 'hostGoneWait')} ${session.quiet > 1 && html`<${Sure} cls="go" go=${() => session.takeOver()}>${t('takeOver')}</${Sure}>`}</div>`}
    ${session.mode !== 'demo' && html`<${Midnight} S=${S} />`}
    ${page === 'shelf' ? html`<${Shelf} S=${S} my=${my} />` : page === 'lobby' ? html`<${Lobby} S=${S} my=${my} />` : page === 'game' ? html`<${Game} S=${S} my=${my} />` : page === 'board' ? html`<${Board} S=${S} my=${my} />` : html`<${Final} S=${S} my=${my} />`}</div>`;
}
function App() {
  const Page = { home: Home, family: Joined, who: Who, records: Records, me: Me, write: Write, votes: Votes, loaded: Loaded, room: RoomView }[ui.page];
  return html`${ui.page === 'room' ? html`<${RoomView} key="room" />` : html`<div class="scr g-home" key=${ui.page}><${Page} /></div>`}${ui.sheet && html`<${Sheet} S=${session.S} />`}`;
}

document.getElementById('app').textContent = '';      // clears the loading panel
applyPrefs();
const invited = () => { const h = location.hash.slice(1); if (/^(write|quiz-|votes|family)/.test(h)) return null; let c = ''; try { c = digits(decodeURIComponent(h)).replace(/\D/g, ''); } catch { /* damaged link */ } return c.length === 6 && !PREVIEW ? c : null; };
const openInvite = () => {
  const h = location.hash.slice(1), clean = () => history.replaceState(null, '', location.pathname + location.search);
  if (!PREVIEW && (h === 'write' || h === 'votes')) return go(h, { from: 'home' });
  if (!PREVIEW && /^(quiz|votes)-/.test(h)) { const fun = h[0] === 'v'; clean(); return void unpack(h.slice(fun ? 6 : 5)).then(z => cleanQuiz(fun ? onlyVotes(z) : z)).catch(() => null).then(z => { if (z) { store.set(fun ? 'fvotes' : 'fquiz', z); session.fetchQuiz(); } go('loaded', { quiz: z, fun }); }); }
  if (!PREVIEW && h.startsWith('family')) { clean(); return void cloud.adopt(h.slice(7).toLowerCase()).catch(() => false).then(ok => go('family', { ok })); }
  const c = invited(); if (c && !session.mode) go('who', { next: 'join', code: c, linked: true }); };
addEventListener('hashchange', openInvite);
addEventListener('storage', e => { if (e.key === 'lamma-fquiz' || e.key === 'lamma-fvotes') session.fetchQuiz(); if (e.key === 'lamma-hostTab') session.ousted(); });
addEventListener('online', () => { cloud.flush(); cloud.carry(); }); cloud.flush(); cloud.carry();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { session.link?.wake(); if (session.room) session.dirty = true; else if (session.mode) session.hello(); paint(); } });
addEventListener('pagehide', () => session.save());
try { pics.tidy(['myquiz', 'fquiz', 'myvotes', 'fvotes', 'host', 'baby'].map(k => localStorage.getItem('lamma-' + k))); } catch { /* private mode */ }
document.addEventListener('pointerdown', unlock, { passive: true });
// The preview page reloads itself when a new version is published: pick the practice game up where it was.
const hot = PREVIEW && window.claude?.hot, back = d => { if (d?.dump) { session.rejoinPractice(d); ui.page = 'room'; } openInvite(); paint(); };
if (!PREVIEW && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
hot?.snapshot?.(() => session.room ? { dump: session.room.dump(), me, bots: session.bots } : {});
hot?.ready ? hot.ready(back) : back(hot?.data);
window.lamma = { session, cloud, ui, go, prefs, setPref, pics, wall };      // handy when testing
