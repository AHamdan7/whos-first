// Screens for the newer games. g.mine is what only this player may see. session is only used for the live drawing.
import { pics } from './pics.js';
import { html, useState, useEffect, useRef, t, pickL, Bi, Food, Face, Progress, Count } from './ui.js';
import { linesOf, INKS, EDGE } from './games2.js';
import { fitsCard } from './cards.js';
import { seatOf } from './seats.js';
import { norm } from './util.js';
import { play, buzzPhone } from './sound.js';

const who = (S, id) => S.players.find(p => p.id === id) ?? { id, name: '…', av: 0 };
export const sideName = n => Array.isArray(n) ? pickL(n) : n;
const Side = ({ s }) => html`<bdi>${sideName(s.n)}</bdi>`;
// May I make the move for my side?
const mayI = (S, g, s, me) => s >= 0 && (!g.cap || g.seats[s].cap === me || who(S, g.seats[s].cap).on === false);
const Tips = ({ S, ids }) => ids.length > 0 && html`<span class="tips">${ids.slice(0, 4).map(id => html`<${Food} key=${id} i=${who(S, id).av} />`)}</span>`;

// Who is with whom, shown with the rules. Anyone can offer to give the clues or be captain.
export function Seats({ S, g, me, act, boss, capped }) {
  if (!g.seats || g.seats.every(s => s.who.length < 2)) return null;
  const mine = seatOf(g.seats, me), role = g.id === 'words' ? 'giver' : capped ? 'cap' : null;
  return html`<div class="sides">${g.seats.map((s, i) => html`<div key=${i} class=${`s${i} ${i === mine ? 'me' : ''}`}><b><${Side} s=${s} /></b><p>${s.who.map(id => html`<span key=${id}><${Food} i=${who(S, id).av} /><bdi>${who(S, id).name}</bdi>${role && s[role] === id ? html` <em>${t(role === 'giver' ? 'clueGiver' : 'captain')}</em>` : ''}</span>`)}</p></div>`)}</div>
    ${role && mine >= 0 && g.seats[mine][role] !== me && html`<button class="link" onClick=${() => act({ role })}>${t(role === 'giver' ? 'iGive' : 'iCap')}</button>`}${boss && html`<button class="link" onClick=${() => act({ mix: 2 })}>${t('mixUp')}</button>`}`;
}

// Secret Words
export function Words({ S, g, me, act }) {
  const [sel, setSel] = useState(-1), mine = seatOf(g.seats, me), turn = g.seats[g.turn], my = mine === g.turn, giver = me && turn.giver === me, end = g.step === 'end', key = g.key ?? g.mine?.key;
  useEffect(() => { setSel(-1); }, [g.tok]);
  useEffect(() => { if (g.last && g.step !== 'end') g.last.o === g.last.s ? play.good() : play.miss(); }, [g.last?.i]);
  const can = g.step === 'guess' && my && !giver, solo = turn.who.length < 3, lead = can && (mayI(S, g, mine, me) || turn.cap === turn.giver), pick = sel >= 0 && g.open[sel] === null ? sel : -1;
  const tap = i => { if (!can || g.open[i] !== null) return; const n = pick === i ? -1 : i; setSel(n); if (!solo) act({ tip: n }, 'tip'); play.tap(); };
  const spy = mine >= 0 ? g.seats[mine] : null, gone = spy && spy.giver !== me && who(S, spy.giver).on === false;
  return html`<div class="words"><div class="sideline">${g.seats.map((s, i) => html`<span key=${i} class=${`s${i} ${i === g.turn && !end ? 'now' : ''}`}><${Side} s=${s} /><b>${end ? g.found[i] : g.need[i]}</b></span>`)}</div>
    ${end ? html`<h2 class="q">${g.won !== null && g.seats.length > 1 ? t('winsGame', sideName(g.seats[g.won].n)) : t(g.won !== null ? 'allFound' : 'timeUp')}</h2>`
      : g.step === 'clue' ? giver ? html`<${ClueForm} g=${g} act=${act} />` : html`<p class="ask"><b>${t('thinking', who(S, turn.giver).name)}</b><small>${t(my ? 'yourSide' : 'theirSide')}</small></p>`
      : html`<p class=${`clue s${g.turn}`}><b><bdi>${g.clue.t}</bdi></b><strong>${g.clue.n}</strong><small>${t('tries', g.tries)}</small></p>`}
    <div class="tilesw">${g.grid.map((w, i) => { const o = g.open[i], k = o ?? key?.[i] ?? null, cls = k === null ? '' : k === -2 ? 'trap' : k === -1 ? 'free' : 's' + k, by = Object.keys(g.sug ?? {}).filter(id => g.sug[id] === i);
      return html`<button key=${i} class=${`${cls} ${o !== null ? 'open' : key ? 'key' : ''} ${pick === i ? 'on' : ''} ${Math.max(w[0].length, w[1].length) > 7 ? 'long' : ''} ${g.last?.i === i ? 'last' : ''}`} disabled=${!can || o !== null} aria-pressed=${pick === i} onClick=${() => tap(i)}><${Bi} t=${w} />${k === -2 && html`<i>✕</i>`}<${Tips} S=${S} ids=${by} /></button>`; })}</div>
    ${can && (lead ? html`<div class="row two dockw">${g.picks > 0 && html`<button class="go alt" onClick=${() => act({ stop: 1 })}>${t('enough')}</button>`}<button class="go" disabled=${pick < 0} onClick=${() => { act({ pick }); buzzPhone(30); }}>${pick < 0 ? t('tapWord') : t('chooseIt', pickL(g.grid[pick]))}</button></div>` : html`<p class="ask"><b>${t('capPicks', who(S, turn.cap).name)}</b><small>${t('tapSuggest')}</small></p>`)}
    ${giver && g.step === 'guess' && html`<p class="ask"><b>${t('noHints')}</b></p>`}${!end && g.step === 'guess' && !my && me && html`<p class="soft mid">${t('sideGuesses', sideName(turn.n))}</p>`}
    ${key && !end && html`<p class="soft mid">${t('keyTip')}</p>`}${gone && !end && html`<button class="link" onClick=${() => act({ lead: 1 })}>${t('takeClues', who(S, spy.giver).name)}</button>`}</div>`;
}
function ClueForm({ g, act }) {
  const [v, setV] = useState(''), [n, setN] = useState(1), c = v.trim(), bad = /\s/.test(c) ? 'oneWord' : c && g.grid.some((w, i) => g.open[i] === null && w.some(x => norm(x) === norm(c))) ? 'onTable' : '';
  return html`<form class="clueform" onSubmit=${e => { e.preventDefault(); if (c && !bad) act({ clue: c, n }); }}><label class="field"><span>${t('yourClue')}</span><input id="clue" dir="auto" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" value=${v} onInput=${e => setV(e.target.value)} />${bad ? html`<small role="alert"><b>${t(bad)}</b></small>` : html`<small>${t('clueTip')}</small>`}</label>
    <div class="row"><div class="seg grow" role="group" aria-label=${t('howManyW')}>${[1, 2, 3, 4, 5, 6].map(k => html`<button type="button" key=${k} aria-pressed=${n === k} onClick=${() => setN(k)}>${k}</button>`)}</div><button class="go" disabled=${!c || !!bad}>${t('send')}</button></div></form>`;
}

// Colour Clash
const SIGN = { nap: html`<svg class="nap5" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M6 18L18 6" /></svg>`, turn: '⇄', two: '+2', any: '✱', four: '+4' }, SHAPE = ['♥', '●', '▲', '■', ''];
const Card = ({ x, col, cls = '' }) => html`<span class=${`card5 c${x.c === 4 && col !== undefined && col < 4 ? col : x.c} ${x.c === 4 ? 'wild' : ''} ${cls}`} dir="ltr"><b>${SIGN[x.v] ?? x.v}</b><i>${SHAPE[x.c === 4 && col !== undefined ? col : x.c]}</i></span>`;
const cardName = x => `${x.c < 4 ? t('col' + x.c) + ' ' : ''}${SIGN[x.v] ? t('s_' + x.v) : x.v}`;
const Colours = ({ pick }) => html`<div class="cols">${[0, 1, 2, 3].map(c => html`<button key=${c} class=${'c' + c} onClick=${() => pick(c)}>${SHAPE[c]} ${t('col' + c)}</button>`)}</div>`;
export const CardHelp = () => html`<details class="help5"><summary>${t('cardHelp')}</summary>${['nap', 'turn', 'two', 'any', 'four'].map((v, i) => html`<p key=${v}><${Card} x=${{ c: i < 3 ? i : 4, v }} /><span>${t('h_' + v)}</span></p>`)}</details>`;
export function Cards({ S, g, me, act }) {
  const [sel, setSel] = useState(null), [ask, setAsk] = useState(false), m = seatOf(g.seats, me), over = g.step === 'over', my = m === g.turn && g.step === 'turn', hand = g.mine?.hand ?? [], drew = my ? g.mine?.drew ?? null : null, lead = my && mayI(S, g, m, me);
  const team = m >= 0 && g.seats[m].who.length > 1, x = hand.find(c => c.i === (drew ?? sel)), L = g.last, first = g.col === 4, ok = x && !first && fitsCard(g, x), dare = lead && g.pend > 0 ? g.dare : null, many = g.seats.length > 4;
  useEffect(() => { setAsk(false); if (my) { play.pop(); buzzPhone(40); } }, [g.tok]);
  useEffect(() => { if (L?.k === 'caught' || L?.k === 'bluff' || L?.k === 'honest') play.miss(); }, [L?.k, g.tok]);
  const tap = c => { const n = sel === c.i ? null : c.i; setSel(n); setAsk(false); if (team) act({ tip: n ?? -1 }, 'tip'); play.tap(); };
  const put = c => { act(c === undefined ? { play: x.i } : { play: x.i, c }); setSel(null); setAsk(false); };
  const nm = i => sideName(g.seats[i]?.n ?? '…');
  const say = !L ? '' : L.k === 'caught' ? t('caught', nm(L.s), L.n) : L.k === 'bluff' ? t('bluffYes', nm(L.s), L.n) : L.k === 'honest' ? t('bluffNo', nm(L.s), L.n) : L.hit ? t('tookN', nm(L.hit[0]), L.hit[1]) : L.skip !== undefined ? t('skipped', nm(L.skip)) : L.flip ? t('turned') : L.k === 'play' ? t('played1', nm(L.s)) : L.k === 'slow' ? t('slow1', nm(L.s)) : t('tookN', nm(L.s), L.n);
  if (g.step === 'deal') return html`<div class="center"><div class="fan">${[0, 1, 2, 3].map(c => html`<${Card} key=${c} x=${{ c, v: c + 5 }} />`)}</div><h2>${t('dealing')}</h2></div>`;
  const totals = over && (g.goal || g.of > 1) ? g.seats.map((s, i) => [i, g.score[i]]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3) : [];
  const shout = m >= 0 && !over && !g.called[m] && (g.open === m || lead && hand.length === 2);
  return html`<div class="cards"><div class=${`rivals ${many ? 'many' : ''}`}>${g.seats.map((s, i) => html`<div key=${i} class=${`${i === g.turn && !over ? 'now' : ''} ${i === m ? 'me' : ''}`}><span class="heads">${s.who.length ? s.who.slice(0, g.seats.length > 3 ? many ? 1 : 2 : 4).map(id => html`<${Food} key=${id} i=${who(S, id).av} />`) : html`<span class="pc5">🤖</span>`}</span><small><${Side} s=${s} /></small><b>${g.count[i]}</b>${g.count[i] === 1 && g.open !== i && html`<em>${t('lastCard')}</em>`}</div>`)}</div>
    <div class="middle5"><${Card} x=${g.top} col=${g.col} cls="big" key=${g.top.i} /><div>${!first && html`<p class="colnow"><i class=${'c' + g.col}>${SHAPE[g.col]}</i> <b>${t('col' + g.col)}</b></p>`}${g.pend > 0 && html`<p><b>${t('pending', g.pend)}</b></p>`}<p class="say5">${say}</p>${!over && g.seats.length > 2 && html`<p class="soft">${t('after5', nm(g.after))}</p>`}</div></div>
    ${over ? html`<div class="center rise"><h2>${t('winsGame', nm(g.won))}</h2>${g.plus > 0 && html`<p class="big">${t('cardsLeft', g.plus)}</p>`}${totals.length > 0 && html`<ol class="queue">${totals.map(([i, n]) => html`<li key=${i}><b><bdi>${nm(i)}</bdi></b><strong>${n}</strong></li>`)}</ol>`}</div>` : html`<p class="ask">${my ? html`<b>${dare ? t('dareQ', nm(dare.s), t('col' + dare.c)) : first && lead ? t('firstCol') : t(drew !== null ? 'drewIt' : lead ? 'yourTurn' : 'capPicks', who(S, g.seats[m].cap).name)}</b>${dare && html`<small>${t('dareTip', g.pend, g.pend + 2)}</small>`}${!lead && html`<small>${t('tapSuggestC')}</small>`}${lead && team && drew === null && !dare && html`<small>${t('anyOf')}</small>`}` : html`<b>${t('turnOf', nm(g.turn))}</b>`}</p>`}
    ${g.open !== null && g.open !== m && m >= 0 && !over && html`<button class="go bad catch5" key=${'c' + g.tok} onClick=${() => { act({ catch: 1 }, 'catch'); play.tap(); }}>${t('catchIt', nm(g.open))}</button>`}
    ${m >= 0 && !over && html`<div class=${`hand ${hand.length > 14 ? 'lots' : ''}`}>${hand.map(c => html`<button key=${c.i} class=${`${(drew ?? sel) === c.i ? 'on' : ''} ${my && !(!first && fitsCard(g, c) && (drew === null || drew === c.i)) ? 'cant' : ''}`} aria-label=${cardName(c)} aria-pressed=${sel === c.i} disabled=${drew !== null} onClick=${() => tap(c)}><${Card} x=${c} /><${Tips} S=${S} ids=${Object.keys(g.mine?.sug ?? {}).filter(id => id !== me && g.mine.sug[id] === c.i)} /></button>`)}</div>`}
    ${(lead || shout) && !over && html`<div class="dockw">${shout && html`<button class="go shout5" onClick=${() => { act({ call: 1 }, 'call'); play.good(); buzzPhone(30); }}>${t('sayLast')} <small>${t('sayTip')}</small></button>`}
      ${!lead ? null : first ? html`<${Colours} pick=${c => act({ col: c })} />` : ask && x ? html`<p class="ask"><b>${t('pickCol')}</b>${x.v === 'four' && hand.some(c => c.c === g.col) && html`<small>${t('bluffing', t('col' + g.col))}</small>`}</p><${Colours} pick=${put} />`
      : html`<div class="row two">${drew !== null ? html`<button class="go alt" onClick=${() => act({ pass: 1 })}>${t('keepIt')}</button>` : html`<button class="go alt" onClick=${() => { act({ draw: 1 }); setSel(null); }}>${g.pend ? t('takeN', g.pend) : t('take1')}</button>`}${dare && !ok ? html`<button class="go" onClick=${() => act({ dare: 1 })}>${t('dareIt')}</button>` : html`<button class="go" disabled=${!ok} onClick=${() => x.c === 4 ? setAsk(true) : put()}>${t('playIt')}</button>`}</div>`}</div>`}
    ${!over && html`<${CardHelp} />`}</div>`;
}

// Sketch and Guess
const PENS = ['#2a1033', '#d9301b', '#ff8c1a', '#ffc400', '#12805c', '#2450d8', '#a0522d', '#ffffff'], WIDTH = [2.5, 6, 16];
const Lines = ({ ops, now }) => html`<svg class="live" viewBox=${`0 0 ${EDGE} ${EDGE}`}>${[...linesOf(ops), ...(now ? [now] : [])].map((l, i) => html`<polyline key=${i} fill="none" stroke=${PENS[l.c]} stroke-width=${WIDTH[l.w]} stroke-linecap="round" stroke-linejoin="round" points=${(l.p.length === 2 ? [...l.p, l.p[0] + .1, l.p[1]] : l.p).join(' ')} />`)}</svg>`;
const Blanks = ({ w, lang }) => html`<span class="blanks" lang=${lang} dir=${lang === 'ar' ? 'rtl' : 'ltr'}>${[...w].map((c, i) => html`<i key=${i} class=${c === ' ' ? 'gap' : ''}>${c === '_' || c === ' ' ? '' : c}</i>`)}</span>`;
const pen = { key: '', ops: [] };
export function Sketch({ S, g, me, act, ops = [] }) {
  const art = me && g.art === me, name = who(S, g.art).name, m = seatOf(g.seats, me), side = g.seats && seatOf(g.seats, g.art);
  if (g.step === 'choose') return art ? html`<div class="center"><h2>${t('youDraw')}</h2><p>${t('pickWord')}</p><div class="stack">${(g.mine?.opts ?? []).map((w, i) => html`<button key=${i} class="go alt" onClick=${() => { act({ w: i }); play.tap(); }}><${Bi} t=${w} /></button>`)}</div><button class="link" onClick=${() => act({ no: 1 })}>${t('notMe')}</button></div>`
    : html`<div class="center"><${Face} p=${who(S, g.art)} cls="giant hop" /><h2>${t('choosing', name)}</h2>${g.seats && html`<p>${t(side === m ? 'mateDraws' : 'foeDraws')}</p>`}</div>`;
  if (g.step === 'reveal') return html`<div class="center rise"><h2 class="q bigq"><${Bi} t=${g.w} /></h2><div class="canvas small"><${Lines} ops=${ops} /></div><h3>${t(g.right.length ? 'guessedIt' : 'nobody')}</h3><div class="faces">${g.right.slice(0, 8).map(id => html`<${Face} key=${id} p=${who(S, id)} cls="hop" />`)}</div>${me && g.plus[me] > 0 && html`<p class="big">${t('youGot', '')}+<${Count} to=${g.plus[me]} ms=${500} /></p>`}</div>`;
  const got = g.right.includes(me), mate = !got && g.seats && g.right.some(id => seatOf(g.seats, id) === m);
  return html`<div class="sketch">${art ? html`<${Easel} S=${S} g=${g} act=${act} ops=${ops} />` : html`<div class="hintw"><${Blanks} w=${g.len[document.documentElement.lang === 'ar' ? 1 : 0]} lang=${document.documentElement.lang} /><small><${Blanks} w=${g.len[document.documentElement.lang === 'ar' ? 0 : 1]} lang=${document.documentElement.lang === 'ar' ? 'en' : 'ar'} /></small></div><div class="canvas"><${Lines} ops=${ops} />${!ops.length && html`<p>${t('drawing', name)}</p>`}</div>`}
    ${me && !art && (got || mate ? html`<p class="big mid">${t(got ? 'gotIt' : 'mateGot')}</p>` : html`<${GuessForm} g=${g} act=${act} />`)}
    <div class="talk">${g.right.length > 0 && html`<p class="hit"><b>${t('whoGot', g.right.map(id => who(S, id).name).join(' + '))}</b></p>`}${[...g.chat].reverse().slice(0, 3).map((c, i) => html`<p key=${c.id + c.t + i}><${Food} i=${who(S, c.id).av} /><bdi>${c.t}</bdi></p>`)}</div></div>`;
}
function GuessForm({ g, act }) {
  const [v, setV] = useState('');
  const send = e => { e.preventDefault(); if (!v.trim()) return; act({ g: v.trim() }); setV(''); play.tap(); };
  return html`<form class="guessf" onSubmit=${send}><input id="guess" dir="auto" aria-label=${t('yourGuessW')} placeholder=${t('yourGuessW')} maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" value=${v} onInput=${e => setV(e.target.value)} /><button class="go" disabled=${!v.trim()}>${t('send')}</button></form>${g.mine?.close && html`<p class="close5" role="status"><b>${t('soClose', g.mine.close)}</b></p>`}`;
}
function Easel({ S, g, act, ops }) {
  const key = S.nightId + g.tok.split('.')[1] + '.' + g.round; if (pen.key !== key) Object.assign(pen, { key, ops: [] });
  if (ops.length > pen.ops.length) pen.ops = [...ops];                    // back from a reload
  const [ink, setInk] = useState(0), [w, setW] = useState(1), [, bump] = useState(0), el = useRef(), cur = useRef(null), timer = useRef(0);
  const put = op => { act({ op, i: pen.ops.length }); pen.ops.push(op); };
  const flush = () => { const c = cur.current; if (c?.wait.length) { put(['l', c.n, c.c, c.w, ...c.wait]); c.wait = []; } };
  useEffect(() => { timer.current = setInterval(flush, 260); return () => { clearInterval(timer.current); flush(); }; }, []);
  const at = e => { const r = el.current.getBoundingClientRect(), k = v => Math.round(Math.min(1, Math.max(0, v)) * EDGE); return [k((e.clientX - r.left) / r.width), k((e.clientY - r.top) / r.height)]; };
  const down = e => { if (cur.current) return; e.preventDefault(); try { el.current.setPointerCapture(e.pointerId); } catch { /* fine */ } const p = at(e); cur.current = { id: e.pointerId, n: pen.ops.length, c: ink, w, all: [...p], wait: [...p] }; bump(n => n + 1); };
  const move = e => { const c = cur.current; if (!c || c.id !== e.pointerId) return; const p = at(e); if (Math.hypot(p[0] - c.all.at(-2), p[1] - c.all.at(-1)) < 3) return; c.all.push(...p); c.wait.push(...p); if (c.wait.length > 150) flush(); bump(n => n + 1); };
  const up = e => { const c = cur.current; if (!c || c.id !== e.pointerId) return; flush(); cur.current = null; bump(n => n + 1); };
  const c = cur.current, some = linesOf(pen.ops).length > 0;
  return html`<p class="hintw"><b><${Bi} t=${g.mine?.w ?? ['', '']} /></b></p><div class="canvas mineart" ref=${el} onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up}><${Lines} ops=${c ? pen.ops.filter(o => o[1] !== c.n) : pen.ops} now=${c && { c: c.c, w: c.w, p: c.all }} />${!some && !c && html`<p>${t('drawHere')}</p>`}</div>
    <div class="pens" role="group" aria-label=${t('colours')}>${PENS.map((p, i) => html`<button key=${i} aria-label=${i === INKS - 1 ? t('rubber') : t('colourN', i + 1)} aria-pressed=${ink === i} style=${`--p:${p}`} onClick=${() => { setInk(i); if (i === INKS - 1) setW(2); else if (ink === INKS - 1) setW(1); }}>${i === INKS - 1 ? html`<small>${t('rubber')}</small>` : ''}</button>`)}</div>
    <div class="row tools5">${[0, 1, 2].map(k => html`<button key=${k} class="ghost" aria-label=${t('lineN', k + 1)} aria-pressed=${w === k} onClick=${() => setW(k)}><i style=${`width:${8 + k * 9}px`} /></button>`)}<button class="ghost grow" disabled=${!some} onClick=${() => { put(['u']); bump(n => n + 1); }}>${t('undo')}</button><button class="ghost grow" disabled=${!some} onClick=${() => { put(['c']); bump(n => n + 1); }}>${t('clear')}</button></div>`;
}

// Guess the Baby
export function Baby({ S, g, me, act, Picture }) {
  const [pick, set] = useState(null), rev = g.step === 'reveal', sent = pick !== null || g.got.includes(me), all = rev ? Math.max(1, ...g.n) : 1, own = rev ? g.own === me : g.mine?.own;
  useEffect(() => { if (rev && me && !own) g.right.includes(me) ? play.good() : play.miss(); }, [rev]);
  if (!g.o.length) return null;
  return html`<div class="quiz baby"><h2 class="q">${rev ? t('itsName', who(S, g.own).name) : t('whoBaby')}</h2><${Picture} g=${g} rev=${rev} key=${g.p} />${own && html`<p class="ask"><b>${t(rev ? 'fooled' : 'itsYou')}</b></p>`}
    <div class="opts whom">${g.o.map((id, i) => html`<button key=${i} class=${`o${i} ${pick === i ? 'on' : ''} ${rev ? i === g.c ? 'yes' : 'no' : sent && pick !== i ? 'dim' : ''}`} disabled=${!me || sent || rev} onClick=${() => { set(i); act({ c: i }); play.tap(); buzzPhone(20); }}>${rev && html`<i style=${`transform:scaleX(${g.n[i] / all})`} />`}<span class="voter"><${Food} i=${who(S, id).av} /><bdi>${who(S, id).name}</bdi></span>${rev && html`<em>${g.n[i]}</em>`}</button>`)}</div>
    ${rev ? me && !own && html`<p class="big mid">${t(g.right.includes(me) ? 'gotIt' : 'missed')}</p>` : sent || !me ? html`<div class="wait"><p>${me ? t('locked') : ''}</p><${Progress} S=${S} /></div>` : null}</div>`;
}
// Adding your own photo, before the game. It goes only to the phones in this room.
export function BabyAdd({ S, saved, set }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), inn = saved && S.baby?.pics.includes(saved.p), n = S.baby?.pics.length ?? 0;
  const file = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; setBusy(true); setErr(''); try { set(await pics.make(f)); } catch (x) { setErr(x.message === 'space' ? 'fullPic' : 'badPic'); } setBusy(false); };
  return html`<div class="babyadd">${saved ? html`<p><b>${t(inn ? 'babyIn' : 'sending')}</b> ${n > 1 ? t('babyN', n) : ''}</p><button class="link" onClick=${() => set(null)}>${t('dropPic')}</button>` : html`<label class="link filepick">${busy ? t('picBusy') : t('babyAdd')}<input id="baby-file" type="file" accept="image/*" disabled=${busy} onChange=${file} /></label><small>${t('babyTip')}</small>`}${err && html`<p class="note" role="alert">${t(err)}</p>`}</div>`;
}
