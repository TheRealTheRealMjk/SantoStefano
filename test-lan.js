// PROTOTYPE - NOT FOR PRODUCTION
// Starts the real server and joins 16 players over real sockets.
'use strict';
const assert = require('node:assert'), { spawn } = require('node:child_process'), http = require('node:http');
const PORT = 3977, URL_ = `ws://localhost:${PORT}`;
const srv = spawn(process.execPath, [__dirname + '/server.js', PORT], { stdio: ['ignore', 'pipe', 'inherit'] });
const wait = ms => new Promise(r => setTimeout(r, ms));
const get = p => new Promise(r => http.get({ port: PORT, path: p }, q => { q.resume(); r(q.statusCode); }));
(async () => {
  await new Promise(r => srv.stdout.once('data', r));
  assert.equal(await get('/'), 200); assert.equal(await get('/server.js'), 404); assert.equal(await get('/../../CLAUDE.md'), 404);
  const evil = new WebSocket(URL_, { headers: { origin: 'http://altro.example' } });
  assert(await new Promise(r => { evil.onopen = () => r(false); evil.onerror = () => r(true); }), 'another site could join');
  const all = await Promise.all(Array.from({ length: 16 }, (_, i) => new Promise(r => {
    const ws = new WebSocket(URL_, { headers: { origin: `http://localhost:${PORT}` } }), c = { ws, n: 0, bytes: 0, snaps: 0, gaps: [], lag: [] };
    ws.onopen = () => ws.send(JSON.stringify({ join: 'g' + i }));
    ws.onmessage = e => {
      const m = JSON.parse(e.data), now = performance.now();
      if (m.id) { c.id = m.id; r(c); return; } if (!m.me) return;
      c.bytes += e.data.length; c.snaps++; if (c.last) c.gaps.push(now - c.last); c.last = now;
      if (!c.start && m.me.life) c.start = [m.me.x, m.me.z];
      c.me = m.me; c.s = m.s; if (m.s.l) c.l = m.s.l; if (c.sent && m.me.ack >= c.sent[0]) { c.lag.push(now - c.sent[1]); c.sent = null; }
    };
  })));
  const t = setInterval(() => all.forEach((c, i) => {
    const cmds = []; for (let k = 0; k < 2; k++) cmds.push([++c.n, 1, 0, 0, i + c.n / 60, 0, 1, -1, c.s ? c.s.t - 6 : 0]);
    if (!c.sent) c.sent = [c.n, performance.now()];
    c.ws.send(JSON.stringify({ c: cmds }));
  }), 1000 / 30);
  await wait(6000); clearInterval(t);
  const p99 = a => a.sort((x, y) => x - y)[Math.floor(a.length * 0.99)].toFixed(0);
  assert(all.every(c => c.s.p.length === 16 && c.l.length === 16), 'everyone sees everyone');
  assert(all.every(c => c.me.ack > 200), 'commands were taken');
  console.log(`lan: 16 players, ${(all[0].snaps / 6).toFixed(0)} snapshots/s, ${(all[0].bytes / 6 / 1024).toFixed(0)} KB/s each, longest usual gap ${p99(all.flatMap(c => c.gaps))} ms, command to answer ${p99(all.flatMap(c => c.lag))} ms (p99, one PC)`);
  all[0].ws.close(); await wait(300); assert.equal(all[1].s.p.length, 15, 'a player who leaves is gone');
  all[1].ws.send(JSON.stringify({ bots: [15, 0] })); await wait(300); assert.equal(all[1].s.p.length, 16, 'bots fill only the free seat');
  all[1].ws.send(JSON.stringify({ map: 'constructor' })); all[1].ws.send(JSON.stringify({ map: 'scuola' })); await wait(1500); assert.equal(all[2].s.a, 'scuola', 'the host changes the map for everyone');
  for (const f of ['kit', 'scuola']) assert.equal(await get(`/maps/${f}.js`), 200);
  // The control page: only from this PC, and only under its own name
  assert.equal(await get('/controllo'), 200);
  const answer = name => new Promise((r, no) => { const q = http.request({ port: PORT, host: '127.0.0.1', headers: { host: `${name}:${PORT}`, origin: `http://${name}:${PORT}`, upgrade: 'websocket', connection: 'Upgrade', 'sec-websocket-key': 'x' } });
    q.on('upgrade', (_, s, head) => { let t = head.toString(); s.on('data', d => { t += d; if (/denied|maps/.test(t)) { r(/denied/.test(t) ? 'denied' : 'open'); s.destroy(); } }); s.on('error', () => {}); for (const m of [{ start: { map: 'citta' } }, { control: 1 }]) { const b = Buffer.from(JSON.stringify(m)); s.write(Buffer.concat([Buffer.from([0x81, 0x80 | b.length, 0, 0, 0, 0]), b])); } }); q.on('error', no); q.end(); });
  assert.equal(await answer('altro.example'), 'denied', 'a foreign name that points here gives no control'); await wait(200); assert.equal(all[2].s.a, 'scuola'); assert.equal(all[2].s.m[0], 'wait');
  assert.equal(await answer('localhost'), 'open'); await wait(300); assert.equal(all[2].s.a, 'citta'); assert.equal(all[2].s.m[0], 'play');
  const ws = new WebSocket(URL_, { headers: { origin: `http://localhost:${PORT}` } }); let S; ws.onmessage = e => { S = JSON.parse(e.data); }; await new Promise(r => { ws.onopen = r; });
  const say = async m => { ws.send(JSON.stringify(m)); await wait(350); }; await say({ control: 1 }); assert.equal(S.players.length, 16);
  await say({ bots: [0, 0] }); await say({ start: { mode: 'bubu', map: '__proto__', bubu_limit: 5, time_limit: 300 } }); assert.deepEqual([S.goal.bubu_limit, S.map, S.phase], [5, 'citta', 'play']); assert.equal(all[2].s.g[3], 5);
  const who = all[4], at = () => S.players.find(p => p.id === who.id), was = at().team; const other = S.players.filter(p => p.team === 1 - was).length;
  await say({ move: who.id }); assert.equal(at().team, other < 8 ? 1 - was : was); let told = false; who.ws.addEventListener('message', e => { told ||= !!JSON.parse(e.data).kicked; });
  await say({ kick: who.id }); assert(told && !at() && S.players.length === 14, 'removed, and told so'); await say({ stop: 1 }); assert.equal(S.phase, 'wait');
  console.log('lan ok'); srv.kill(); process.exit(0);
})().catch(e => { console.error(e.message); srv.kill(); process.exit(1); });
