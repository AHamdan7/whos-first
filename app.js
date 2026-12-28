import * as G from './game.js';
import { Link, Clock, now, stamp } from './net.js';
import { SOUNDS, unlock, play, click, chime, nope, say } from './sound.js';

const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('wf.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('wf.' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const COL = ['#d81e2c', '#ffd200', '#008a47', '#e4007f', '#00a3c7', '#f07800', '#6b3fa0', '#7a4a21', '#ffffff', '#111111'];
const INK = [1, 8].map(i => COL[i]);
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const HOST_GONE = 12000, OFFLINE = 10000;

const me = store.get('me', null) ?? { id: G.uid(), name: '', snd: Math.floor(Math.random() * 10) };
store.set('me', me);
let s = null, code = '', hosting = false, solo = false, link = null, clock = new Clock(), announce = false;
let pending = null, lastState = 0, joinedAt = 0, settleAt = 0, undo = null, openSheet = null, armed = '', lock = null;
const peers = new Map();                       // host only: id -> { seen, rtt }
let soloNames = store.get('solo', ['Player 1', 'Player 2', 'Player 3']);

const hostNow = () => hosting ? now() : now() + clock.off;
const player = id => s?.players.find(p => p.id === id);
const nameOf = id => player(id)?.name ?? 'Player';

/* ---------- entering and leaving ---------- */
function show(id) { for (const p of ['home', 'solo', 'game']) $(p).hidden = p !== id; if (id !== 'game') document.body.dataset.m = 'home'; }
function notice(t) { $('notice').textContent = t; $('notice').hidden = !t; if (t) $('notice').scrollIntoView({ block: 'center' }); }

function readMe() {
  me.name = $('name').value.trim().slice(0, 14);
  if (!me.name) { notice('Add a name first, so the others know who buzzed.'); $('name').focus(); return false; }
  store.set('me', me); notice(''); return true;
}
function enter(c, asHost, state) {
  leaveNet();
  code = c; hosting = asHost; solo = false; s = state; pending = undo = null; settleAt = 0;
  clock = new Clock(); peers.clear(); announce = asHost; joinedAt = lastState = now();
  if (asHost) { s.clk = G.uid(); G.join(s, me); }
  history.replaceState(null, '', location.search + '#' + code);
  document.body.classList.remove('solo'); show('game'); render();
  link = new Link(code, me.id, onMessage, onStatus);
  link.host(asHost);
  keepAwake(); if (asHost) publish();
}
function leaveNet() { link?.close(); link = null; }
function goHome(msg = '') {
  leaveNet(); s = null; hosting = solo = false; pending = null; closeSheet();
  document.body.classList.remove('solo'); lock?.release?.().catch(() => {}); lock = null;
  store.set('session', null); show('home'); drawHome(); notice(msg);
}
async function keepAwake() { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* not supported */ } }

/* ---------- messages ---------- */
function onStatus(up) {
  if (up && !hosting) { hello(); burst(); }
  if (up && hosting) publish();
  render();
}
const hello = () => link?.send('h', { k: 'hi', id: me.id, name: me.name, snd: me.snd });
const ping = () => link?.send('h', { k: 'ping', id: me.id, t0: now(), rtt: clock.rtt });
function burst() { for (let i = 0; i < 5; i++) setTimeout(ping, i * 180); }
const sendBuzz = () => link?.send('h', { k: 'buzz', id: me.id, ...pending });

function publish() {                           // host only
  s.seq++; lastState = now();
  if (!solo) { link?.send('a', { k: 'st', s }); store.set('session', { code, host: true, s, at: Date.now() }); }
}
function changed(prev) { publish(); react(prev); render(); }
const copy = x => JSON.parse(JSON.stringify(x));

function onMessage(m, topic) {
  if (topic === 'a') {
    if (m.k === 'end' && !hosting && m.id === s?.hostId) return goHome('The game has ended.');
    if (m.k !== 'st') return;
    const x = G.cleanState(m.s);
    if (!x || (hosting && x.hostId === me.id) || !G.newer(x, s)) return;
    if (hosting) { hosting = false; announce = false; link.host(false); undo = null; }   // someone else took over
    const prev = s;
    if (prev?.clk !== x.clk) { clock.reset(); burst(); }
    s = x; lastState = now();
    if (pending && (pending.round !== s.round || pending.heat !== s.heat || s.phase === 'done' || s.queue.some(q => q.id === me.id))) pending = null;
    if (!player(me.id)) hello();
    store.set('session', { code, host: false, at: Date.now() });
    react(prev); render();
  } else if (topic === 'h' && hosting) {
    const id = String(m.id ?? '').slice(0, 12), t = now();
    if (!id || id === me.id) return;
    if (m.k === 'hi') {
      const had = player(id), before = had && had.name + had.snd + had.on;
      if (!G.join(s, G.cleanPlayer(m))) return link.send('p/' + id, { k: 'full' });
      peers.set(id, { ...peers.get(id), seen: t });
      const p = player(id);
      if (before !== p.name + p.snd + p.on) changed(copy(s)); else publish();
      if (openSheet === 'invite' || openSheet === 'menu') drawSheet();
    } else if (m.k === 'ping') {
      link.send('p/' + id, { k: 'pong', t0: m.t0, th: t });
      peers.set(id, { seen: t, rtt: Number(m.rtt) || 0 });
      const p = player(id); if (p && !p.on) { p.on = true; publish(); render(); }
    } else if (m.k === 'buzz' && Number.isFinite(m.t) && Number.isFinite(m.err)) take({ id, round: m.round, heat: m.heat, t: m.t, err: m.err });
  } else if (topic.startsWith('p/')) {
    if (m.k === 'pong') { const was = clock.ready; clock.add(m.t0, m.th); if (!was) render(); }
    if (m.k === 'full') goHome(`That game is full (${G.MAX} players).`);
    if (m.k === 'kick') goHome('You were removed from the game.');
  }
}

/* ---------- host actions ---------- */
function take(b) {
  const prev = copy(s);
  if (!G.buzz(s, b, now())) return;
  if (prev.phase === 'open') {
    // Wait for the slowest phone's tap to arrive before naming a winner.
    const slow = Math.max(0, ...[...peers].filter(([id]) => player(id)?.on).map(([, p]) => p.rtt || 0));
    settleAt = now() + (solo ? 60 : Math.min(1200, Math.max(350, slow)));
  }
  const all = s.players.filter(p => p.on && !s.out.includes(p.id) && (!s.only || s.only.includes(p.id)));
  if (s.phase === 'checking' && all.every(p => s.queue.some(q => q.id === p.id))) G.settle(s, now());
  changed(prev);
}
function act(fn, keep = true) { const prev = copy(s); if (keep) undo = prev; fn(); changed(prev); }

/* ---------- sound and speech when something happens ---------- */
function react(prev) {
  if (!prev || !s) return;
  const a = G.current(prev), b = G.current(s);
  if (b && (a?.id !== b.id || prev.round !== s.round || prev.heat !== s.heat)) {
    if (solo || b.id === me.id) { play(player(b.id)?.snd ?? 0); navigator.vibrate?.([120, 60, 250]); }
    if (announce) {
      const fix = a && prev.round === s.round && prev.heat === s.heat && prev.out.length === s.out.length;
      say(fix ? `Correction. ${nameOf(b.id)} was first.` : s.out.length ? `${nameOf(b.id)}'s turn.` : `${nameOf(b.id)} was first${G.tied(s).length ? ', but it is very close' : ''}.`, solo ? 750 : 500);
    }
  }
  if (s.phase === 'done' && prev.phase !== 'done' && (hosting || s.winner === me.id)) s.winner ? chime() : nope();
  if (s.out.length > prev.out.length && hosting && s.phase !== 'done') nope();
  if (s.heat > prev.heat && prev.round === s.round && announce) say(`Tie-break. ${s.only.map(nameOf).join(' and ')}. Wait for the button to turn yellow.`);
}

/* ---------- drawing ---------- */
const drawn = {};
function put(id, html) { if (drawn[id] !== html) { drawn[id] = html; $(id).innerHTML = html; } }   // never replace a button mid-tap
const dot = p => `<i class="dot" style="background:${COL[p.col]}"></i>`;
const secs = ms => (ms / 1000).toFixed(2);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

function drawHome() {
  $('name').value = me.name;
  $('sounds').innerHTML = SOUNDS.map(([n], i) => `<button data-act="sound" data-i="${i}" aria-pressed="${i === me.snd}">${n}</button>`).join('');
  const h = location.hash.slice(1).toUpperCase(), ok = /^[A-Z]{5}$/.test(h);
  $('code').value = ok ? h : '';
  $('joinbtn').className = 'btn ' + (ok ? 'yellow' : 'white'); $('startbtn').className = 'btn ' + (ok ? 'line' : 'yellow');
  const ses = store.get('session', null), live = ses && Date.now() - ses.at < 6 * 3600e3;
  $('resume').hidden = !live; if (live) $('resume').textContent = `Carry on with game ${ses.code}`;
}
function drawSolo() {
  $('soloplayers').innerHTML = soloNames.map((n, i) => `<label><span class="swatch" style="background:${COL[i]}"></span><input id="solo${i}" data-solo="${i}" maxlength="14" value="${esc(n)}" aria-label="Player ${i + 1} name"></label>`).join('');
}

function render() {
  if ($('game').hidden) return;
  $('codebtn').textContent = solo ? 'One phone' : code;
  if (!s) {
    put('scores', ''); put('order', ''); put('controls', '');
    const slow = now() - joinedAt > 9000;
    put('verdict', slow ? `<h2>Can't find game ${esc(code)}</h2><p>${link?.up ? 'Check the code, and that the phone running the game is unlocked with the app open.' : "This phone can't reach the internet."}</p>` : `<h2>Joining…</h2>`);
    if (slow) put('controls', '<button class="btn white" data-act="leave">Back</button>');
    $('buzz').hidden = true; $('conn').textContent = ''; return;
  }
  const cur = G.current(s), tie = G.tied(s), mine = cur?.id === me.id, t = hostNow();
  const gone = !hosting && now() - lastState > HOST_GONE;
  $('conn').textContent = solo ? '' : link && !link.up ? 'Reconnecting…' : gone ? 'Lost the host' : '';
  put('scores', [...s.players].sort((a, b) => b.pts - a.pts).map(p => `<span class="${p.on ? '' : 'off'}">${dot(p)}${esc(p.name)} <b>${p.pts}</b></span>`).join(''));

  let big = '', sub = '';
  if (gone) { big = `${esc(nameOf(s.hostId))}'s phone has dropped out`; sub = 'It may be locked or out of signal.'; }
  else if (s.phase === 'done') { big = s.winner ? `Point to ${esc(nameOf(s.winner))}` : 'Nobody got it'; sub = 'Waiting for the next card'; }
  else if (cur) {
    big = mine && !solo ? 'You! Answer now' : `${esc(nameOf(cur.id))}${s.out.length ? "'s turn" : ' was first'}`;
    if (tie.length) sub = `Too close to call: ${esc(list(tie.map(nameOf)))}`;
  } else if (s.phase === 'checking') big = 'Checking…';
  else if (s.only) { big = 'Tie-break'; sub = esc(s.only.map(nameOf).join(' v ')) + (s.openAt > t ? '. Wait for yellow!' : ''); }
  else if (s.out.length) { big = 'Still open'; sub = `${esc(list(s.out.map(nameOf)))} got it wrong`; }
  else if (solo) big = 'Tap your colour';
  put('verdict', big ? `<h2>${big}</h2>${sub ? `<p>${sub}</p>` : ''}` : '');

  document.body.dataset.m = s.phase === 'done' ? (s.winner === me.id ? 'mine' : 'other') : cur ? (mine ? 'mine' : 'other') : s.phase === 'open' && s.openAt > t && (solo || s.only?.includes(me.id)) ? 'wait' : 'ready';

  const settled = s.phase === 'answer' || s.phase === 'done';
  const first = s.queue[0];
  put('order', settled ? s.queue.slice(0, 5).map((q, i) => `<li class="${s.out.includes(q.id) ? 'gone' : ''}"><b>${esc(nameOf(q.id))}</b><i>${i === 0 ? '1st' : q.heat === first.heat ? '+' + secs(q.t - first.t) + 's' : 'next'}</i></li>`).join('') : '');

  if (solo) drawZones(cur, t); else drawButton(cur, gone, t);
  drawControls(cur, tie, gone);
}
function canBuzz(id, t) {
  return s.phase !== 'done' && !s.out.includes(id) && !s.queue.some(q => q.id === id) && (!s.only || s.only.includes(id)) && s.openAt <= t;
}
function drawButton(cur, gone, t) {
  const b = $('buzz'), q = s.queue.filter(q => !s.out.includes(q.id)), pos = q.findIndex(q => q.id === me.id);
  let text = 'BUZZ', on = canBuzz(me.id, t) && !pending && !gone;
  if (!player(me.id)) { on = false; text = 'Joining…'; }
  else if (!hosting && !clock.ready) { on = false; text = 'Syncing clocks…'; }
  else if (pending || (pos >= 0 && s.phase === 'checking')) text = 'Tapped!';
  else if (s.out.includes(me.id)) text = "You've had your go";
  else if (pos > 0) text = `You're ${['', '2nd', '3rd'][pos] ?? pos + 1 + 'th'} in line`;
  else if (s.only && !s.only.includes(me.id)) text = 'Sit this one out';
  else if (s.openAt > t) text = 'Wait…';
  else if (cur) text = 'Buzz to go next';
  b.hidden = gone || s.phase === 'done' || cur?.id === me.id;
  b.disabled = !on; b.textContent = text; b.classList.toggle('small', !!cur); b.classList.toggle('go', text === 'BUZZ');
}
function drawZones(cur, t) {
  put('zones', s.players.map(p => {
    const q = s.queue.find(q => q.id === p.id), first = s.queue[0], ok = canBuzz(p.id, t), settled = cur || s.phase === 'done';
    const note = s.out.includes(p.id) ? 'Wrong' : q && settled ? (q === first ? '1st' : q.heat === first.heat ? '+' + secs(q.t - first.t) + 's' : 'next') : q ? 'Tapped' : '';
    return `<button data-zone="${p.id}" class="${cur?.id === p.id || s.winner === p.id ? 'hit' : ok || (q && !settled) ? '' : 'dim'}" style="background:${COL[p.col]};color:${INK.includes(COL[p.col]) ? '#0b1a2b' : '#fff'}">${esc(p.name)}<small>${note}</small></button>`;
  }).join(''));
}
function drawControls(cur, tie, gone) {
  let h = '';
  if (gone) h = '<button class="btn yellow" data-act="takeover">Run the game from this phone</button>';
  else if (hosting) {
    const small = [];
    if (cur) {
      h = '<div class="row"><button class="btn bad" data-act="wrong">Wrong</button><button class="btn good" data-act="right">Right</button></div>';
      if (tie.length) h = '<button class="btn yellow" data-act="tiebreak">Run a tie-break</button>' + h;
      small.push('<button class="link" data-act="clear">Accidental tap, start again</button>');
    } else if (s.phase === 'done') h = '<button class="btn yellow" data-act="next">Next card</button>';
    else if (s.out.length || s.only) small.push('<button class="link" data-act="next">Skip to next card</button>');
    else if (!solo && s.players.length < 2) h = '<button class="btn white" data-act="invite">Invite players</button>';
    if (undo) small.push('<button class="link" data-act="undo">Undo</button>');
    if (small.length) h += `<div class="minor">${small.join('')}</div>`;
  }
  put('controls', h);
}

/* ---------- pop-up sheet ---------- */
function closeSheet() { openSheet = null; armed = ''; if ($('sheet').open) $('sheet').close(); }
function sheet(which) { openSheet = which; armed = ''; drawSheet(); if (!$('sheet').open) $('sheet').showModal(); }
const shareUrl = () => location.origin + location.pathname + '#' + code;
function drawSheet() {
  if (!s) return;
  if (openSheet === 'invite') {
    const qr = window.qrcode(0, 'M'); qr.addData(shareUrl()); qr.make();
    $('sheetbody').innerHTML = `<h2>Scan to join</h2><div class="qr">${qr.createSvgTag({ scalable: true, margin: 0 })}</div><p>Or open the app and type this code:</p><div class="big">${esc(code)}</div>
      <p>${s.players.length === 1 ? 'Waiting for players…' : `In the game: ${esc(list(s.players.map(p => p.name)))}`}</p><button class="btn yellow" data-act="share">Send the link</button>`;
  } else if (openSheet === 'menu') {
    $('sheetbody').innerHTML = `<h2>Scores</h2><div>${[...s.players].sort((a, b) => b.pts - a.pts).map(p => `<div class="prow">${dot(p)}<b>${esc(p.name)}</b>${hosting
      ? `<div class="step"><button data-act="pts" data-id="${esc(p.id)}" data-d="-1" aria-label="Take a point from ${esc(p.name)}">−</button><span>${p.pts}</span><button data-act="pts" data-id="${esc(p.id)}" data-d="1" aria-label="Give a point to ${esc(p.name)}">+</button></div>${p.id === me.id || solo ? '' : `<button class="link" data-act="kick" data-id="${esc(p.id)}">${armed === p.id ? 'Sure?' : 'Remove'}</button>`}`
      : `<span>${p.pts}</span>`}</div>`).join('')}</div>
      ${hosting ? `<fieldset><legend>Time to answer</legend><div class="chips">${[0, 5, 10, 20].map(n => `<button data-act="secs" data-n="${n}" aria-pressed="${s.secs === n}">${n ? n + ' seconds' : 'No limit'}</button>`).join('')}</div></fieldset>` : ''}
      <label class="toggle"><input type="checkbox" id="announce" ${announce ? 'checked' : ''}>Say who was first out loud on this phone</label>
      ${solo ? '' : `<fieldset><legend>Your buzzer sound</legend><div class="chips">${SOUNDS.map(([n], i) => `<button data-act="sound" data-i="${i}" aria-pressed="${i === me.snd}">${n}</button>`).join('')}</div></fieldset><button class="btn yellow" data-act="invite">Invite players</button>`}
      ${hosting ? `<button class="btn line" data-act="zero">${armed === 'zero' ? 'Tap again to clear all scores' : 'Set scores back to zero'}</button>` : ''}
      <button class="btn line" data-act="leave">${armed === 'leave' ? 'Tap again to confirm' : hosting ? 'End the game for everyone' : 'Leave the game'}</button>`;
  }
}

/* ---------- taps ---------- */
const actions = {
  sound(d) { me.snd = +d.i; store.set('me', me); play(me.snd); if (!s) { me.name = $('name').value; drawHome(); return; }
    if (hosting) { player(me.id).snd = me.snd; publish(); } else hello(); drawSheet(); },
  start() { if (readMe()) { enter(Array.from({ length: 5 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join(''), true, G.newGame(me.id)); sheet('invite'); } },
  join() {
    const c = $('code').value.trim().toUpperCase();
    if (!readMe()) return;
    if (!/^[A-Z]{5}$/.test(c)) return notice('The game code is 5 letters. The person running the game can see it at the top left.');
    const ses = store.get('session', null);
    ses?.host && ses.code === c ? actions.resume() : enter(c, false, null);
  },
  resume() {
    const ses = store.get('session', null); if (!ses || !readMe()) return;
    const st = ses.host && G.cleanState(ses.s);
    enter(ses.code, !!st, st || null);
  },
  'solo-setup'() { show('solo'); drawSolo(); },
  home() { show('home'); },
  'solo-more'() { if (soloNames.length < 6) soloNames.push(`Player ${soloNames.length + 1}`); drawSolo(); },
  'solo-less'() { if (soloNames.length > 2) soloNames.pop(); drawSolo(); },
  'solo-start'() {
    store.set('solo', soloNames);
    s = G.newGame(me.id); solo = hosting = announce = true; undo = null; settleAt = 0;
    soloNames.forEach((n, i) => G.join(s, { id: 'z' + i, name: n.trim() || `Player ${i + 1}`, snd: i }));
    document.body.classList.add('solo'); show('game'); $('buzz').hidden = true; $('zones').hidden = false; keepAwake(); render();
  },
  invite() { if (!solo && s) sheet('invite'); },
  menu() { if (s) sheet('menu'); },
  close: closeSheet,
  async share() {
    const url = shareUrl();
    try { if (navigator.share) return await navigator.share({ title: "Who's First?", text: `Join my game: ${code}`, url }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); document.querySelector('[data-act=share]').textContent = 'Link copied'; } catch { /* the code is on screen */ }
  },
  right() { act(() => G.judge(s, true, now())); },
  wrong() { act(() => G.judge(s, false, now())); },
  next() { act(() => G.next(s, now())); },
  clear() { act(() => G.next(s, now())); },
  tiebreak() { act(() => G.tiebreak(s, now() + 4500 + Math.random() * 3000)); },
  undo() {
    const old = undo; undo = null;
    // A fresh heat number would lose the restored queue, so keep it; only the copy number moves on.
    act(() => { old.players = s.players.map(p => ({ ...p, pts: old.players.find(o => o.id === p.id)?.pts ?? p.pts })); s = { ...old, seq: s.seq, secs: s.secs, ansAt: now() }; if (s.phase === 'checking') settleAt = now(); }, false);
  },
  pts(d) { act(() => { const p = player(d.id); if (p) p.pts += +d.d; }, false); drawSheet(); },
  secs(d) { act(() => { s.secs = +d.n; s.ansAt = now(); }, false); drawSheet(); },
  kick(d) { if (armed !== d.id) { armed = d.id; return drawSheet(); } armed = ''; undo = null; link.send('p/' + d.id, { k: 'kick' }); peers.delete(d.id); act(() => G.removePlayer(s, d.id, now()), false); drawSheet(); },
  zero() { if (armed !== 'zero') { armed = 'zero'; return drawSheet(); } armed = ''; undo = null; act(() => { s.players.forEach(p => p.pts = 0); G.next(s, now()); }, false); drawSheet(); },
  leave() {
    if (s && armed !== 'leave') { armed = 'leave'; return drawSheet(); }
    if (hosting && !solo) link?.send('a', { k: 'end', id: me.id });
    $('zones').hidden = true; history.replaceState(null, '', location.pathname + location.search); goHome();
  },
  takeover() {
    const off = clock.off;                      // move times from the old host's clock to ours
    s.queue.forEach(q => q.t -= off); s.openAt -= off; s.ansAt = now();
    s.epoch++; s.hostId = me.id; s.clk = G.uid(); hosting = announce = true; undo = null; pending = null; peers.clear();
    if (s.phase === 'checking') settleAt = now();
    link.host(true); publish(); render();
  },
};
addEventListener('click', e => { const b = e.target.closest?.('[data-act]'); if (b) actions[b.dataset.act]?.(b.dataset); });
addEventListener('change', e => { if (e.target.id === 'announce') announce = e.target.checked; });
addEventListener('input', e => { if (e.target.dataset.solo) soloNames[+e.target.dataset.solo] = e.target.value; });
$('sheet').addEventListener('close', () => { openSheet = null; });

let spoke = false;
addEventListener('pointerdown', e => {
  const t = stamp(e);                           // read the time before doing anything else
  if (s && !solo && e.target.closest?.('#buzz')) hit(t);
  else if (s && solo) { const z = e.target.closest?.('[data-zone]')?.dataset.zone; if (z && canBuzz(z, t)) take({ id: z, round: s.round, heat: s.heat, t, err: 8 }); }
  unlock();
}, { capture: true });
addEventListener('pointerup', () => { unlock(); if (!spoke) { spoke = true; say(' '); } $('buzz').classList.remove('down'); }, { capture: true });
addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat && s && !solo && !openSheet && (e.target === document.body || e.target.id === 'buzz')) { e.preventDefault(); hit(stamp(e)); } });
addEventListener('contextmenu', e => { if (s) e.preventDefault(); });

function hit(t) {
  const th = hosting ? t : t + clock.off;
  if ($('buzz').disabled || $('buzz').hidden || pending || !canBuzz(me.id, th)) return;
  navigator.vibrate?.(40); click(); $('buzz').classList.add('down');
  const b = { round: s.round, heat: s.heat, t: th, err: hosting ? 0 : clock.err };
  if (hosting) take({ id: me.id, ...b });
  else { pending = b; sendBuzz(); render(); }
}

/* ---------- things that happen on a timer ---------- */
let lastBuzz = 0, lastPing = 0, wasWaiting = false;
setInterval(() => {
  if ($('game').hidden) return;
  const t = now();
  if (hosting) {
    if (s.phase === 'checking' && t >= settleAt) { const prev = copy(s); G.settle(s, t); changed(prev); }
    if (!solo && t - lastState > 3000) {
      for (const p of s.players) p.on = p.id === me.id || t - (peers.get(p.id)?.seen ?? 0) < OFFLINE;
      publish(); render();
    }
  } else {
    if (pending && t - lastBuzz > 350) { lastBuzz = t; sendBuzz(); }
    if (t - lastPing > 3000) { lastPing = t; if (!s) hello(); ping(); render(); }
  }
  const waitingNow = !!s && s.openAt > hostNow();
  if (waitingNow !== wasWaiting) { wasWaiting = waitingNow; render(); }
  let left = '';
  if (s?.secs && G.current(s)) left = Math.max(0, Math.ceil(s.secs - (hostNow() - s.ansAt) / 1000)) || "Time's up";
  if ($('timer').textContent !== String(left)) { $('timer').textContent = left; if (left === "Time's up" && hosting) nope(); }
}, 40);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || $('game').hidden) return;
  // A locked phone's clock can pause, so measure again from scratch.
  keepAwake(); link?.wake(); lastState = now();
  if (hosting && !solo) { s.clk = G.uid(); publish(); } else if (!solo) { clock.reset(); hello(); burst(); }
});
addEventListener('hashchange', () => { if (!s && !link) drawHome(); });

drawHome();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
