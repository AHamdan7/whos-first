// What each game looks like on a phone. Every component gets S (the evening), g (the game), me (id or null) and act().
import { pics } from './pics.js';
import { shown } from './results.js';
import { liveTeams } from './groups.js';
import { html, useState, useEffect, useRef, t, pickL, prefs, Bi, Food, Plate, Face, Progress, useClock, Count, Confetti } from './ui.js';
import { CATS } from './content.js';
import { startsWith, fits, digits } from './util.js';
import { oddGrid } from './games.js';
import { stamp, now } from './net.js';
import { play, buzzPhone } from './sound.js';
import { store } from './session.js';
import { Words, Cards, Sketch, Baby } from './play2.js';

const who = (S, id) => S.players.find(p => p.id === id) ?? { id, name: '…', av: 0 };
const Letter = ({ L, cls = '' }) => html`<span class=${'letter ' + cls}>${L.en && html`<b>${L.en}</b>`}${L.ar.length > 0 && html`<b lang="ar">${L.ar.join(' ')}</b>`}</span>`;
const People = ({ S, ids, empty }) => ids.length ? html`<div class="faces">${ids.map((id, i) => html`<${Face} key=${id} p=${who(S, id)} cls="hop" />`)}</div>` : html`<p class="soft">${empty ?? t('nobody')}</p>`;
const Wait = ({ S, text }) => html`<div class="wait"><p>${text ?? t('locked')}</p><${Progress} S=${S} /></div>`;

// Letter Rush
// What's being typed is kept on the phone, so a reload in the middle of a round loses nothing.
let draft = { key: '', d: {} };
function Letters({ S, g, me, act }) {
  if (g.step === 'spin') return html`<div class="spin"><div class="reel">${['L', 'K', 'R', 'F', 'T', 'H', 'D'].map(x => html`<b>${x}</b>`)}</div><${Letter} L=${g.L} cls=${`land ${g.L.ar.length > 1 ? 'wide' : ''}`} /></div>`;
  if (g.step === 'write' || g.step === 'hold') return html`<${LetterForm} S=${S} g=${g} me=${me} act=${act} />`;
  if (g.step === 'tally') {
    const top = Math.max(0, ...Object.values(g.gain)), best = Object.keys(g.gain).filter(id => g.gain[id] === top && top > 0);
    return html`<div class="center rise"><h2>${t('bestRound')}</h2><${People} S=${S} ids=${best} />${me && html`<p class="huge">${t('youGot', '')}<${Count} to=${g.gain[me] ?? 0} /></p>`}</div>`;
  }
  const host = S.host === me, mine = g.rows.find(r => r.id === me);
  return html`<div class="check"><div class="row"><h2><${Bi} t=${CATS[g.cat]} /></h2><${Letter} L=${g.L} cls="small" /></div>
    <ul>${g.rows.map((r, i) => { const p = who(S, r.id), on = r.d.includes(me);
      return html`<li key=${g.cat + r.id} class=${r.p ? '' : 'zero'} style=${`--i:${i}`}><${Food} i=${p.av} mood=${r.p === 10 ? 0 : r.p ? 2 : 3} />
        <button class=${`ans ${on ? 'doubt' : ''}`} disabled=${!me || r.id === me} aria-pressed=${on} onClick=${() => act({ doubt: r.id })}><b><bdi>${r.t}</bdi></b><small><bdi>${p.name}</bdi>${r.bad ? ` · ${t('notLetter', g.L.en || g.L.ar[0])}` : r.short ? ` · ${t('tooShort')}` : r.d.length ? ` · ${t('doubts', r.d.length)}` : ''}</small></button>
        ${host ? html`<button class="pt" onClick=${() => act({ fix: r.id, p: r.p === 10 ? 5 : r.p === 5 ? 0 : 10 })}>${r.p}</button>` : html`<span class="pt">${r.p}</span>`}</li>`; })}</ul>
    <p class="ask"><b>${t('talk', who(S, S.host).name)}</b></p><p class="soft">${t('checkTip', g.need)}${host ? ' ' + t('checkMaster') : ''}</p>
    ${host ? html`<${Progress} S=${S} /><button class="go" onClick=${() => act({ ok: 1 })}>${t('nextBox')}</button>` : me && (g.got.includes(me) ? html`<${Wait} S=${S} />` : html`<button class="go" onClick=${() => act({ ok: 1 })}>${t('looksRight')}</button>`)}</div>`;
}
function LetterForm({ S, g, me, act }) {
  const key = [S.nightId, g.tok.split('.')[1], g.round, g.L.en, g.L.ar[0]].join('.');
  if (draft.key !== key) { const old = store.get('draft'); draft = old?.key === key && old.me === me ? old : { key, me, d: {} }; }
  const [, bump] = useState(0), timer = useRef(0), box = useRef(), done = g.got.includes(me) || g.stop === me;
  const push = extra => { if (Object.values(draft.d).some(v => v.trim())) act({ d: { ...draft.d }, ...extra }, 'draft'); };
  useEffect(() => { if (g.step === 'hold' && me) { clearTimeout(timer.current); push(); } }, [g.step]);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!me) return html`<div class="center"><${Letter} L=${g.L} cls=${`giant ${g.L.ar.length > 1 ? 'wide' : ''}`} /><${Progress} S=${S} /></div>`;
  const ok = g.cats.filter(c => fits(draft.d[c], g.L)).length;
  const type = (c, v) => { draft.d[c] = v; draft.me = me; store.set('draft', draft); bump(n => n + 1); clearTimeout(timer.current); timer.current = setTimeout(push, 700); };
  return html`<div class="write"><div class="row"><${Letter} L=${g.L} /><p class="soft grow">${g.stop ? html`<strong>${g.stop === me ? t('youStopped') : t('stopped', who(S, g.stop).name)}</strong>` : t('filled', ok, g.cats.length)}</p></div>
    <div class="boxes" ref=${box}>${g.cats.map((c, i) => { const v = draft.d[c] ?? '', good = fits(v, g.L);
      return html`<label key=${c} class=${good ? 'good' : v.trim() ? 'bad' : ''}><${Bi} t=${CATS[c]} /><input id=${'w-' + c} dir="auto" value=${v} disabled=${done || g.step === 'hold'} maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint=${i < g.cats.length - 1 ? 'next' : 'done'}
        onInput=${e => type(c, e.target.value)} onKeyDown=${e => { if (e.key === 'Enter') { const n = box.current.querySelectorAll('input')[i + 1]; n ? n.focus() : e.target.blur(); } }} /></label>`; })}</div>
    ${done ? html`<${Progress} S=${S} />` : html`<button class="go stop" disabled=${ok < g.cats.length || g.step === 'hold'} onClick=${() => { clearTimeout(timer.current); push({ stop: 1 }); buzzPhone(60); }}>${g.stop ? t('done') : t('stop')}</button>`}</div>`;
}

// Big Quiz
function Quiz({ S, g, me, act }) {
  const [pick, set] = useState(null), [x2, dbl] = useState(false), rev = g.step === 'reveal', all = rev ? Math.max(1, ...g.n) : 1;
  const used = me && g.dbl.includes(me), sent = pick !== null || g.got.includes(me), right = rev && g.right.includes(me);
  useEffect(() => { if (rev && me) right ? play.good() : play.miss(); }, [rev]);
  return html`<div class="quiz"><h2 class="q"><${Bi} t=${g.q} /></h2>
    <div class="opts">${g.o.map((o, i) => html`<button key=${i} class=${`o${i} ${pick === i ? 'on' : ''} ${rev ? i === g.c ? 'yes' : 'no' : sent && pick !== i ? 'dim' : ''}`} disabled=${!me || sent || rev} onClick=${() => { set(i); act({ c: i, x2: x2 && !used }); play.tap(); buzzPhone(20); }}>
      ${rev && html`<i style=${`transform:scaleX(${g.n[i] / all})`} />`}<${Bi} t=${o} />${rev && html`<em>${g.n[i]}</em>`}</button>`)}</div>
    ${rev ? html`<div class="center rise">${me && html`<p class="big">${right ? t('gotIt') : pick === null && !g.got.includes(me) ? t('noAnswer') : t('missed')}</p>`}${g.note && html`<p class="story"><${Bi} t=${g.note} /></p>`}<h3>${t('knew')}</h3><${People} S=${S} ids=${g.right} /></div>`
      : sent || !me ? html`<${Wait} S=${S} text=${me ? null : ' '} />` : html`<button class=${`x2 ${x2 && !used ? 'on' : ''}`} aria-pressed=${x2} disabled=${used} onClick=${() => { dbl(!x2); play.tap(); }}><b>×2</b> ${used ? t('doubleUsed') : t('double')}</button>`}</div>`;
}

// Family Quiz
function Picture({ g, rev }) {
  const [url, set] = useState(pics.ready(g.p)), [big, setBig] = useState(false), style = useRef(null), have = !!pics.get(g.p), blur = g.blur && !rev;
  useEffect(() => { let live = true; if (have) pics.open(g.p, g.pk).then(u => live && set(u), () => {}); return () => { live = false; }; }, [g.p, have]);
  if (!url) return html`<div class="pic load"><p>${t('picLoad')}</p></div>`;
  const past = g.step === 'ask' ? Math.max(0, g.dur - (g.end - performance.now())) : 0;       // joining late still shows the right amount of blur
  style.current ??= g.step === 'ask' ? `animation:clearup ${g.dur}ms linear -${Math.round(past)}ms both` : 'filter:blur(26px)';
  return html`<button class=${`pic ${big && !blur ? 'huge' : ''}`} aria-label=${t('bigger')} disabled=${!!blur} onClick=${() => setBig(!big)}><img src=${url} alt="" style=${blur ? style.current : ''} /></button>`;
}
function FamilyQuiz({ S, g, me, act, skip }) {
  const t0 = useRef(null), [pick, set] = useState(null), [v, setV] = useState(''), rev = g.step === 'reveal', num = g.k === 'num', vote = g.k === 'vote', all = rev ? Math.max(1, ...g.n) : 1, won = rev && me ? g.won[me] : 0, sent = pick !== null || g.got.includes(me), writer = g.sit.length > 0 && !me;
  useEffect(() => { if (rev && me) won ? play.good() : vote ? play.pop() : play.miss(); }, [rev]);
  const top = rev && !vote ? Object.entries(g.pts).sort((a, b) => b[1] - a[1]).slice(0, shown(S.players.length - g.sit.length)) : [];
  const sides = rev && !vote && S.teams ? liveTeams(S, g) : [];
  const label = o => g.who ? html`<span class="voter"><${Food} i=${who(S, o).av} /><bdi>${who(S, o).name}</bdi></span>` : html`<span><bdi>${g.k === 'tf' ? t(o === '✗' ? 'no' : 'yes') : o}</bdi></span>`;
  const head = big => html`${vote && html`<p class="dblnow votenow">${t('voteNow')}</p>`}${g.x2 && html`<p class="dblnow">${t('dblNow')}</p>`}<h2 class=${'q' + (big ? ' bigq' : '')}><bdi>${g.q}</bdi></h2>${g.p && html`<${Picture} g=${g} rev=${rev} key=${g.p} />`}`;
  if (g.step === 'read') return html`<div class="center">${head(!g.p)}<p class="soft">${t('getSet')}</p>${skip && html`<button class="go" onClick=${skip}>${t('showA')}</button>`}</div>`;
  // How long this question has been showing on this phone. Fixed at the start, because the clock is cut short once everyone has answered.
  const ms = () => Math.round(performance.now() - t0.current); if (g.step === 'ask') t0.current ??= g.end - g.dur;
  const n = digits(v).replace('٫', '.').replace('،', ',').replace(/[^\d.,-]/g, ''), send = e => { e.preventDefault(); if (!/\d/.test(n) || pick === n) return; set(n); act({ v: n, ms: ms() }, 'pick'); play.tap(); };
  return html`<div class=${'quiz' + (g.p ? ' haspic' : '')}>${head()}
    ${num ? rev ? html`<p class="numis">${t('theNumber', '')}<b dir="ltr">${g.a}</b></p>${g.near.length > 0 && html`<h3>${t('nearest')}</h3><ol class="queue">${g.near.map(([id, x]) => html`<li key=${id}><${Food} i=${who(S, id).av} /><b><bdi>${who(S, id).name}</bdi></b><strong dir="ltr">${x}</strong></li>`)}</ol>`}`
        : me ? html`<form class="numask" onSubmit=${send}><label class="field"><span>${t('yourNum')}</span><input id="q-num" inputmode="decimal" autocomplete="off" dir="ltr" maxlength="13" value=${v} onInput=${e => setV(e.target.value)} /><small>${t('numTip')}</small></label><button class="go" disabled=${!/\d/.test(n) || pick === n}>${t(sent ? 'changeIt' : 'lockIn')}</button></form>` : null
      : vote ? html`<div class=${`opts ${g.who ? 'whom' : ''}`}>${g.o.map((o, i) => rev && g.who && !g.n[i] ? null : html`<button key=${i} class=${`o${i % 4} ${pick === i ? 'on' : ''} ${rev ? g.top.includes(i) ? 'yes' : 'no' : pick !== null && pick !== i ? 'faint' : ''}`} disabled=${!me || rev} aria-pressed=${pick === i} onClick=${() => { if (pick === i) return; set(i); act({ c: i, ms: ms() }, 'pick'); play.tap(); buzzPhone(20); }}>${rev && html`<i style=${`transform:scaleX(${g.n[i] / all})`} />`}${label(o)}${rev && html`<em>${g.n[i]}</em>`}</button>`)}</div>`
      : html`<div class="opts">${g.o.map((o, i) => html`<button key=${i} class=${`o${i} ${(rev ? g.right.includes(me) ? i === g.c : pick === i && i !== g.c : pick === i) ? 'on' : ''} ${rev ? i === g.c ? 'yes' : 'no' : pick !== null && pick !== i ? 'faint' : ''}`} disabled=${!me || rev} onClick=${() => { if (pick === i) return; set(i); act({ c: i, ms: ms() }, 'pick'); play.tap(); buzzPhone(20); }}>${rev && html`<i style=${`transform:scaleX(${g.n[i] / all})`} />`}${label(o)}${rev && html`<em>${g.n[i]}</em>`}</button>`)}</div>`}
    ${rev ? html`<div class="center rise">${vote ? html`<p class="big">${t(g.top.length ? 'votedFun' : 'nobody')}</p>` : me && html`<p class="big">${won ? `+${won}` : pick === null && !g.got.includes(me) ? t('noAnswer') : num ? '' : t('missed')}${won > 0 && g.run[me] > 1 && html` <small>${t('inRow', g.run[me])}</small>`}</p>`}${g.note && html`<p class="story"><bdi>${g.note}</bdi></p>`}
        ${sides.length > 0 && html`<h3>${t('r_team')}</h3><ol class="queue">${sides.slice(0, 3).map(x => html`<li key=${x.id}><b><bdi>${x.name}</bdi></b><strong>${x.pts.toLocaleString('en')}</strong></li>`)}</ol>`}
        ${top.length > 0 && html`<h3>${t('leaders')}</h3><ol class="queue">${top.map(([id, n]) => html`<li key=${id}><${Food} i=${who(S, id).av} /><b><bdi>${who(S, id).name}</bdi></b><strong>${n.toLocaleString('en')}</strong></li>`)}</ol>`}${me && !vote && !top.some(([id]) => id === me) && html`<p>${t('youHave', (g.pts[me] ?? 0).toLocaleString('en'))}</p>`}${!skip && !g.timed && html`<p class="soft">${t('talkQ', who(S, S.host).name)}</p>`}</div>${skip && html`<div class="dockgo"><button class="go" onClick=${skip}>${t(g.round < g.of ? 'nextQ' : 'next')}</button></div>`}`
      : writer && g.sit.includes(S.mine) ? html`<${Wait} S=${S} text=${t('youWrote')} />` : sent || !me ? html`<${Wait} S=${S} text=${me ? t('canChange') : ' '} />` : null}</div>`;
}

// Family Forecast
function Forecast({ S, g, me, act }) {
  const [mine, setMine] = useState(null), [them, setThem] = useState(null), rev = g.step === 'reveal', sum = rev ? Math.max(1, ...g.n) : 1;
  const sent = them !== null || g.got.includes(me), part = mine === null ? 0 : 1;
  if (rev) return html`<div class="fore"><h2 class="q"><${Bi} t=${g.q} /></h2><div class="bars">${g.o.map(([e, ...o], i) => html`<div key=${i} class=${g.top.includes(i) ? 'top' : ''} style=${`--v:${g.n[i] / sum};--i:${i}`}><span class="em">${e}</span><${Bi} t=${o} /><i /><b>${g.n[i]}</b></div>`)}</div>
    <div class="center late"><h3>${t('guessed')}</h3><${People} S=${S} ids=${g.right} /></div></div>`;
  return html`<div class="fore"><h2 class="q"><${Bi} t=${g.q} /></h2>${!me ? html`<div class="tiles still">${g.o.map(([e, ...o]) => html`<span><span class="em">${e}</span><${Bi} t=${o} /></span>`)}</div><${Progress} S=${S} />` : sent ? html`<${Wait} S=${S} />` : html`
    <p class="ask" key=${part}><b>${t(part ? 'theirs' : 'mine')}</b>${!part && html`<small>${t('mineTip')}</small>`}</p>
    <div class="tiles" key=${'t' + part}>${g.o.map(([e, ...o], i) => html`<button key=${i} style=${`--i:${i}`} onClick=${() => { play.tap(); part ? (setThem(i), act({ me: mine, them: i })) : setMine(i); }}><span class="em">${e}</span><${Bi} t=${o} /></button>`)}</div>
    ${part === 1 && html`<button class="link" onClick=${() => setMine(null)}>${t('back')}</button>`}`}</div>`;
}

// Count Us In
function CountUs({ S, g, me, act }) {
  const [n, setN] = useState(''), [skip, setSkip] = useState(false), [guess, setG] = useState(''), num = s => digits(s).replace(/\D/g, '').slice(0, 5);
  if (g.step === 'reveal') { const hi = Math.max(0, ...g.nums);
    return html`<div class="count center"><h2 class="q"><${Bi} t=${g.q} /></h2><div class="nums">${g.nums.map((x, i) => html`<b key=${i} style=${`--i:${i}`}>${x}</b>`)}</div>
      <p class="huge"><small>${t('total')}</small><${Count} to=${g.total} ms=${500 + g.nums.length * 190} /></p>
      <div class="late">${hi > 0 && html`<p class="big">${t('biggest', hi)}</p>`}<h3>${t('closest')}</h3>${g.best.length ? html`<div class="faces">${g.best.map(b => html`<${Face} key=${b.id} p=${who(S, b.id)} cls="hop" sub=${t('guess', b.g)} />`)}</div>` : html`<p class="soft">${t('nobody')}</p>`}</div></div>`; }
  if (!me || g.got.includes(me)) return html`<div class="count center"><h2 class="q"><${Bi} t=${g.q} /></h2><${Wait} S=${S} text=${me ? null : ' '} /></div>`;
  return html`<div class="count"><h2 class="q"><${Bi} t=${g.q} /></h2>
    <label class="nbox"><span>${t('yourNumber')}</span><input id="c-n" inputmode="numeric" autocomplete="off" placeholder=${skip ? '–' : '0'} disabled=${skip} value=${skip ? '' : n} onInput=${e => setN(e.target.value = num(e.target.value))} /></label>
    <button class="link" aria-pressed=${skip} onClick=${() => setSkip(!skip)}>${skip ? t('yourNumber') : t('skip')}</button>
    <label class="nbox main"><span>${t('yourGuess')}</span><input id="c-g" inputmode="numeric" autocomplete="off" placeholder="?" value=${guess} onInput=${e => setG(e.target.value = num(e.target.value))} /></label>
    <button class="go" disabled=${guess === '' || (!skip && n === '')} onClick=${() => { act({ n: skip ? null : +n, g: +guess }); play.tap(); }}>${t('send')}</button></div>`;
}

// Blind Draw
const Art = ({ s, cls = '', slow }) => html`<svg class=${'art ' + cls} viewBox="-4 -4 108 108">${s.length ? s.map((a, i) => html`<polyline key=${i} pathLength="1" style=${`--i:${i};--n:${s.length};--t:${slow ? 2.4 : 1.2}s`} points=${(a.length === 2 ? [...a, a[0] + .1, a[1]] : a).join(' ')} />`) : html`<text x="50" y="54" text-anchor="middle">${t('modernArt')}</text>`}</svg>`;
const ink = { key: '', s: [] };
function Draw({ S, g, me, act }) {
  const [vote, setVote] = useState(null);
  if (g.step === 'draw' || g.step === 'hold') return html`<${Pad} S=${S} g=${g} me=${me} act=${act} />`;
  const own = JSON.stringify(ink.s), cls = g.pics.length > 6 ? 'many' : '';
  if (g.step === 'vote') return html`<div class="gallery"><h2 class="q"><${Bi} t=${g.q} /></h2><p class="ask"><b>${t('voteArt')}</b></p><div class=${'wall ' + cls}>${g.pics.map((p, i) => { const mine = me && ink.key === artKey(S, g) && JSON.stringify(p.s) === own;
    return html`<button key=${i} disabled=${mine || !me} aria-pressed=${vote === i} style=${`--i:${i}`} onClick=${() => { setVote(i); act({ v: i }, 'vote'); play.tap(); }}><${Art} s=${p.s} />${mine && html`<small>${t('yours')}</small>`}</button>`; })}</div><${Progress} S=${S} /></div>`;
  const list = [...g.pics].sort((a, b) => b.n - a.n), top = list[0]?.n ? list.filter(p => p.n === list[0].n) : [], rest = list.filter(p => !top.includes(p));
  return html`<div class="gallery center"><h2>${t('winnerArt')}</h2><div class=${`wall ${top.length > 1 ? "tie" : "champs"}`}>${top.map(p => html`<div key=${p.id} class="won"><${Art} s=${p.s} slow=${1} /><${Face} p=${who(S, p.id)} sub=${t('votes', p.n)} /></div>`)}</div><div class="wall many">${rest.map((p, i) => html`<div key=${p.id} style=${`--i:${i + 4}`}><${Art} s=${p.s} /><small dir="auto">${who(S, p.id).name}</small></div>`)}</div></div>`;
}
const artKey = (S, g) => S.nightId + g.tok.split('.')[1] + '.' + g.round;
function Pad({ S, g, me, act }) {
  const key = artKey(S, g); if (ink.key !== key) { ink.key = key; ink.s = []; }
  const [dot, setDot] = useState(null), [, bump] = useState(0), line = useRef(null), el = useRef(), done = g.got.includes(me);
  useEffect(() => { if (g.step === 'hold' && me && ink.s.length) act({ s: ink.s }, 'ink'); }, [g.step]);
  if (!me) return html`<div class="center"><h2 class="q"><${Bi} t=${g.q} /></h2><${Progress} S=${S} /></div>`;
  const at = e => { const r = el.current.getBoundingClientRect(), c = v => Math.round(Math.min(100, Math.max(0, v))); return [c((e.clientX - r.left) / r.width * 100), c((e.clientY - r.top) / r.height * 100)]; };
  const down = e => { if (done || g.step !== 'draw') return; e.preventDefault(); try { el.current.setPointerCapture(e.pointerId); } catch { /* fine */ } const p = at(e); line.current = [...p]; setDot(p); };
  const move = e => { const l = line.current; if (!l) return; const p = at(e); setDot(p); if (Math.hypot(p[0] - l.at(-2), p[1] - l.at(-1)) >= 2.5 && l.length < 160) l.push(...p); };
  const up = () => { if (!line.current) return; ink.s.push(line.current); line.current = null; setDot(null); bump(n => n + 1); act({ s: ink.s }, 'ink'); };
  if (done) return html`<div class="center"><h2 class="q"><${Bi} t=${g.q} /></h2><${Wait} S=${S} text=${t('sentArt')} /></div>`;
  return html`<div class="pad"><h2 class="q"><${Bi} t=${g.q} /></h2><div class="paper" ref=${el} onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up}>${dot ? html`<i style=${`left:${dot[0]}%;top:${dot[1]}%`} />` : !ink.s.length && html`<p>${t('drawTip')}</p>`}<span>${ink.s.length || ''}</span></div>
    <div class="row two"><button class="ghost" disabled=${!ink.s.length} onClick=${() => { ink.s = []; bump(n => n + 1); }}>${t('clear')}</button>${ink.s.length ? html`<button class="go" onClick=${() => { act({ s: ink.s, fin: 1 }, 'ink'); play.tap(); }}>${t('done')}</button>` : html`<button class="ghost" onClick=${() => act({ s: [], pass: 1, fin: 1 }, 'ink')}>${t('modern')}</button>`}</div></div>`;
}

// Odd Face Out
function Odd({ S, g, me, act }) {
  const st = useRef({ i: 0, hits: 0, until: 0 }).current, [, bump] = useState(0), [bad, setBad] = useState(-1);
  useClock(100, g.step === 'play');
  useEffect(() => { if (g.step === 'hold' && me) act({ n: st.hits }, 'n'); }, [g.step]);
  if (g.step === 'reveal') { const top = Math.max(0, ...Object.values(g.hits)), best = Object.keys(g.hits).filter(id => top && g.hits[id] === top); return html`<div class="center rise"><h2>${t('found')}</h2><p class="huge"><${Count} to=${me ? g.hits[me] ?? 0 : top} /></p><h3>${t('mostFound')}</h3><div class="faces">${best.map(id => html`<${Face} key=${id} p=${who(S, id)} cls="hop" sub=${String(top)} />`)}</div></div>`; }
  const left = g.paused ? g.left : g.end - performance.now(), lead = left - 25000;
  if (lead > 0) return html`<div class="center"><p class="three" key=${Math.ceil(lead / 1000)}>${Math.ceil(lead / 1000)}</p></div>`;
  if (g.step === 'hold' || left <= 0) return html`<div class="center"><p class="huge">${t('timeUp')}</p></div>`;
  const q = oddGrid(g.seed, st.i);
  const tap = k => { if (!me || g.paused || performance.now() < st.until) return; if (k === q.at) { st.i++; st.hits++; play.pop(); act({ n: st.hits }, 'n'); bump(n => n + 1); } else { st.until = performance.now() + 700; setBad(k); buzzPhone(80); setTimeout(() => setBad(-1), 600); } };
  return html`<div class="odd"><div class="row"><p class="ask grow"><b>${t('oddTip')}</b></p><p class="score">${st.hits}</p></div><div class="grid" key=${st.i} style=${`--n:${q.side}`}>${[...Array(q.side ** 2)].map((_, k) => html`<button key=${k} class=${bad === k ? 'shake' : ''} aria-label=${`${k + 1}`} onPointerDown=${() => tap(k)}><${Food} i=${q.food} mood=${k === q.at ? q.diff : q.base} /></button>`)}</div></div>`;
}

// Blink
const Scene = ({ scene, f, hot }) => html`<div class=${`scene ${hot ? 'hot' : ''}`}>${scene.map(([k, x, y, r], i) => html`<${Food} key=${i} i=${k} mood=${hot && k === f ? 3 : 0} cls=${hot && k !== f ? 'off' : ''} style=${`left:${x}%;top:${y}%;rotate:${r}deg;--i:${i}`} />`)}</div>`;
function Blink({ S, g, me, act }) {
  const [pick, set] = useState(null);
  if (g.step === 'look') return html`<div class="blink"><p class="ask"><b>${t('look')}</b></p><${Scene} scene=${g.scene} /></div>`;
  const rev = g.step === 'reveal', sent = pick !== null || g.got.includes(me);
  return html`<div class="blink">${rev ? html`<${Scene} scene=${g.scene} f=${g.f} hot=${1} />` : html`<div class="target"><${Food} i=${g.f} /></div><h2 class="q">${t('howMany')}</h2>`}
    <div class="opts four">${g.o.map((o, i) => html`<button key=${i} class=${`${pick === i ? 'on' : ''} ${rev ? i === g.c ? 'yes' : 'no' : sent && pick !== i ? 'dim' : ''}`} disabled=${!me || sent || rev} onClick=${() => { set(i); act({ c: i }); play.tap(); }}><b>${o}</b></button>`)}</div>
    ${rev ? html`<${People} S=${S} ids=${g.right} />` : html`<${Progress} S=${S} />`}</div>`;
}

// Who's First?
function Buzz({ S, g, me, act, clock }) {
  const [hit, setHit] = useState(false), host = S.host === me, out = g.out.includes(me), shut = g.only && !g.only.includes(me);
  useEffect(() => { if (g.step === 'open') setHit(false); }, [g.tok, g.step]);
  useEffect(() => { if (g.step === 'answer') play.buzz(); if (g.step === 'won' && g.won) play.good(); }, [g.tok]);
  if (g.step === 'won') return html`<div class="center rise">${g.won ? html`<${Plate} i=${who(S, g.won).av} cls="solo hop" /><h2>${t('gets', who(S, g.won).name)}</h2>` : html`<h2>${t('nobody')}</h2>`}</div>`;
  if (g.step === 'answer') { const [a, ...rest] = g.q, tie = g.tied.length > 1;
    return html`<div class="center rise">${tie ? html`<h2>${t('tooClose')}</h2><${People} S=${S} ids=${g.tied} />` : a && html`<h3>${t('first')}</h3><${Face} p=${who(S, a.id)} cls="giant hop" mood=${3} />`}
      ${!tie && rest.length > 0 && html`<ol class="queue">${rest.slice(0, 4).map(r => html`<li key=${r.id}><${Food} i=${who(S, r.id).av} /><b dir="auto">${who(S, r.id).name}</b><small>${t('after', (r.ms / 1000).toFixed(2))}</small></li>`)}</ol>`}
      ${host && html`<div class="row two">${tie ? html`<button class="go" onClick=${() => act({ again: 1 })}>${t('again')}</button>` : html`<button class="go bad" onClick=${() => act({ wrong: 1 })}>${t('wrong')}</button><button class="go yes" onClick=${() => act({ right: 1 })}>${t('right')}</button>`}</div>`}</div>`; }
  const press = e => { if (hit || out || shut || !me) return; e.preventDefault(); setHit(true); act({ t: stamp(e) + (clock?.off ?? 0), e: clock?.best ? clock.err : 0 }); play.buzz(); buzzPhone(120); };
  return html`<div class="buzz center"><p class="ask"><b>${g.only ? t('onlyTied', g.only.map(id => who(S, id).name).join(' + ')) : t(host ? 'buzzAsk' : 'buzzListen')}</b></p>
    <button class=${`buzzer ${hit ? 'hit' : ''}`} disabled=${out || shut || !me} onPointerDown=${press} onKeyDown=${e => (e.key === 'Enter' || e.key === ' ') && press(e)}><span>${out ? t('buzzOut') : hit ? t('buzzed') : t('buzz')}</span></button>${host && g.step === 'open' && html`<button class="link" onClick=${() => act({ none: 1 })}>${t('nobodyKnows')}</button>`}</div>`;
}

export const SCREENS = { letters: Letters, family: FamilyQuiz, quiz: Quiz, forecast: Forecast, count: CountUs, draw: Draw, odd: Odd, blink: Blink, buzz: Buzz, words: Words, cards: Cards, sketch: Sketch, proverb: Quiz, baby: p => html`<${Baby} ...${p} Picture=${Picture} />` };
// Steps that share one key keep what was typed or drawn while the clock runs out.
export const stepKey = g => g.id === 'letters' && (g.step === 'write' || g.step === 'hold') || g.id === 'draw' && (g.step === 'draw' || g.step === 'hold') || g.id === 'odd' && g.step !== 'reveal' || g.id === 'quiz' || g.id === 'proverb' || g.id === 'baby' || g.id === 'words' || g.id === 'cards' && g.step !== 'deal' || g.id === 'family' && g.step !== 'read' || g.id === 'forecast' || g.id === 'blink' && g.step !== 'look' || g.id === 'buzz' && (g.step === 'open' || g.step === 'settle') ? `${g.tok.split('.')[1]}.${g.round}.a` : g.tok;
