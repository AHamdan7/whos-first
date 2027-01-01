// A stand-in for the family's Firebase, on this machine: sign-up, sign-in, and the database with the same rules as lamma/firestore.rules.
// Tests never touch the real one. `old` keeps the first rules, which knew only 15 pictures.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
export const KEY = 'feed'.repeat(8), PRINT = createHash('sha256').update(KEY).digest('hex');       // a made-up family
export async function firebase({ old = false } = {}) {
  const users = new Map(), docs = new Map(), log = [], F = { users, docs, log, old, down: false, wrong: 0, short: false }; let n = 0;
  const pass = (r, code, j) => { r.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }); r.end(JSON.stringify(j)); }, no = (r, code, message) => pass(r, code, { error: { code, message } });
  const only = (o, keys) => Object.keys(o ?? {}).every(k => keys.includes(k)), str = v => typeof v?.stringValue === 'string' ? v.stringValue : null, int = v => /^-?\d+$/.test(v?.integerValue ?? '') ? +v.integerValue : null;
  const srv = createServer((q, r) => { let body = ''; q.on('data', d => { body += d; }); q.on('end', () => {
    if (q.method === 'OPTIONS') return pass(r, 200, {}); log.push({ method: q.method, url: q.url, body, auth: q.headers.authorization }); if (F.down) return q.socket.destroy();
    const u = new URL(q.url, 'http://x'), b = body ? JSON.parse(body) : {}, who = [...users.values()].find(x => q.headers.authorization === 'Bearer ' + x.token);
    if (u.pathname.startsWith('/auth/')) {
      const kind = u.pathname.split(':')[1], had = users.get(b.email); if (F.wrong > 5) return no(r, 400, 'TOO_MANY_ATTEMPTS_TRY_LATER : later');
      if (kind === 'signUp') { if (had) return no(r, 400, 'EMAIL_EXISTS'); users.set(b.email, { uid: 'u' + ++n, pass: b.password, email: b.email }); } else if (!had || had.pass !== b.password) { F.wrong++; return no(r, 400, 'INVALID_LOGIN_CREDENTIALS'); }
      const me = users.get(b.email); me.token = `t${++n}-${me.uid}`; me.refresh = 'r-' + me.uid; return pass(r, 200, { localId: me.uid, idToken: me.token, refreshToken: me.refresh, expiresIn: F.short ? '60' : '3600' });
    }
    if (u.pathname === '/token/token') { const me = [...users.values()].find(x => x.refresh === b.refresh_token); if (!me) return no(r, 400, 'INVALID_REFRESH_TOKEN'); me.token = `t${++n}-${me.uid}`; return pass(r, 200, { id_token: me.token, refresh_token: me.refresh, expires_in: '3600' }); }
    const m = /^\/db\/families\/([^/]+)\/(players|games)(?:\/([^/]+))?$/.exec(u.pathname); if (!m || !/^[0-9a-f]{32}$/.test(m[1])) return no(r, 403, 'PERMISSION_DENIED');
    const at = `${m[1]}/${m[2]}/`, f = b.fields ?? {};
    if (q.method === 'GET') { const all = [...docs].filter(([k]) => k.startsWith(at)).map(([k, fields]) => ({ name: k, fields })), from = +(u.searchParams.get('pageToken') || 0), size = F.page ?? 300; return pass(r, 200, { documents: all.slice(from, from + size), ...(all.length > from + size ? { nextPageToken: String(from + size) } : {}) }); }
    if (m[2] === 'players') { const name = str(f.name), av = int(f.av); if (q.method !== 'PATCH' || who?.uid !== m[3] || !only(f, ['name', 'av']) || !name || name.length > 20 || av === null || av < 0 || av >= (F.old ? 15 : 1000)) return no(r, 403, 'PERMISSION_DENIED'); docs.set(at + m[3], f); return pass(r, 200, {}); }
    const id = u.searchParams.get('documentId'); if (docs.has(at + id)) return no(r, 409, 'ALREADY_EXISTS');
    if (q.method !== 'POST' || !who || !docs.has(`${m[1]}/players/${who.uid}`) || !only(f, ['t', 'j']) || int(f.t) === null || str(f.j) === null || str(f.j).length >= 5000) return no(r, 403, 'PERMISSION_DENIED');
    docs.set(at + id, f); pass(r, 200, {});
  }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); F.url = `http://127.0.0.1:${srv.address().port}`; F.close = () => { srv.closeAllConnections(); srv.close(); };
  F.where = { auth: F.url + '/auth', token: F.url + '/token', db: F.url + '/db', apiKey: 'demo', family: PRINT };
  F.games = (key = KEY) => [...docs].filter(([k]) => k.startsWith(key + '/games/')).map(([, f]) => JSON.parse(f.j.stringValue));
  return F;
}
