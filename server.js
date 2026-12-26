// PROTOTYPE - NOT FOR PRODUCTION
// The LAN server: serves the game's files and runs the match. No packages needed.
// node server.js [port]
'use strict';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), os = require('node:os'), crypto = require('node:crypto'), { exec } = require('node:child_process');
globalThis.window = globalThis;
require('./config.js'); for (const f of ['kit', 'fabbrica', 'citta', 'centro', 'scuola', 'jesolo', 'cansiglio']) require(`./maps/${f}.js`); require('./sim.js');

const PORT = Number(process.argv[2] || process.env.PORT) || 2612;
const FILES = { // only these are served
  '/': 'index.html', '/index.html': 'index.html', '/config.js': 'config.js', '/sim.js': 'sim.js', '/view.js': 'view.js', '/guns.js': 'guns.js', '/droids.js': 'droids.js', '/bubu.js': 'bubu.js',
  '/controllo': 'controllo.html', '/look.js': 'look.js', '/vendor/three.js': 'vendor/three.js',
};
for (const f of ['kit', ...Object.keys(MAPS)]) FILES[`/maps/${f}.js`] = `maps/${f}.js`;
const own = () => Object.values(os.networkInterfaces()).flat();
const isHost = ip => { ip = ip.replace('::ffff:', ''); return own().some(i => i.address === ip); };
const ownName = h => h === 'localhost' || h === os.hostname().toLowerCase() || own().some(i => i.address === h); // no foreign site name that points here
const host = new SIM.Host(MAPS.fabbrica, { bots: 0, level: 1, mode: 'bubu', seed: Date.now() | 0, wait: true });
const clients = new Set();

const server = http.createServer((req, res) => {
  const file = FILES[req.url.split('?')[0]];
  if (!file) { res.writeHead(404); return res.end(); }
  fs.readFile(path.join(__dirname, file), (err, data) => {
    if (err) { res.writeHead(500); return res.end(); }
    res.writeHead(200, { 'content-type': file.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-frame-options': 'DENY' });
    res.end(data);
  });
});

// ---- WebSocket, the small part of RFC 6455 this game uses ----
function frame(op, data) {
  const n = data.length, head = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : Buffer.alloc(10);
  if (n >= 65536) { head[0] = 0x80 | op; head[1] = 127; head.writeBigUInt64BE(BigInt(n), 2); }
  return Buffer.concat([head, data]);
}
server.on('upgrade', (req, sock) => {
  sock.on('error', () => sock.destroy());
  const key = req.headers['sec-websocket-key'];
  let origin = '', name = ''; try { ({ host: origin, hostname: name } = new URL(req.headers.origin)); } catch { /* refused below */ }
  if (!key || origin !== req.headers.host || clients.size >= 64) return sock.destroy(); // no other website may join
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '
    + crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  sock.setNoDelay(true); sock.setTimeout(15000, () => sock.destroy());
  const c = { sock, player: null, admin: isHost(sock.remoteAddress || '') && ownName(name), send: o => sock.write(frame(1, Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)))) };
  clients.add(c);
  let buf = Buffer.alloc(0);
  sock.on('data', d => {
    buf = Buffer.concat([buf, d]);
    for (;;) {
      if (buf.length < 2) return;
      let n = buf[1] & 127, at = 2;
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); at = 4; }
      if (!(buf[0] & 0x80) || !(buf[1] & 0x80) || n > 16384 || n === 127) return sock.destroy(); // game messages are short and whole
      if (buf.length < at + 4 + n) return;
      const mask = buf.subarray(at, at + 4), body = Buffer.from(buf.subarray(at + 4, at + 4 + n)), op = buf[0] & 15;
      for (let i = 0; i < n; i++) body[i] ^= mask[i & 3];
      buf = buf.subarray(at + 4 + n);
      if (op === 8) return sock.end(frame(8, Buffer.alloc(0)));
      if (op === 9) sock.write(frame(10, body));
      if (op === 1) { let m; try { m = JSON.parse(body); } catch { return sock.destroy(); } if (m && typeof m === 'object') message(c, m); }
    }
  });
  sock.on('close', () => { clients.delete(c); if (c.player) { console.log(`- ${c.player.name} esce`); host.leave(c.player.id); } });
});
function message(c, m) {
  if (m.c && c.player) host.input(c.player.id, m.c);
  if (typeof m.join === 'string' && !c.player) {
    c.player = host.join(m.join, m.look);
    if (!c.player) return c.send({ full: true });
    c.send({ id: c.player.id, map: host.map.id, admin: c.admin }); host.rosterDirty = true;
    console.log(`+ ${c.player.name} entra (${host.humans()} in gioco)`);
  }
  if (m.swap && c.player) host.swap(c.player.id);
  if (m.look && c.player) host.dress(c.player.id, m.look);
  if (m.control) { if (!c.admin) return c.send({ denied: true }); c.control = true; c.send({ maps: Object.values(MAPS).map(q => [q.id, q.name]), urls: urls(), range: Object.fromEntries(['bubu_limit', 'score_limit', 'time_limit'].map(k => [k, [CONFIG[k].min, CONFIG[k].max]])) }); }
  if (!c.admin) return; // from here on, only the hosting PC
  if (typeof m.mode === 'string') host.setMode(m.mode);
  if (typeof m.map === 'string') host.setMap(mapOf(m.map));
  if (Array.isArray(m.bots)) host.setBots(m.bots[0], m.bots[1]);
  if (m.start && typeof m.start === 'object') host.start({ ...m.start, map: mapOf(m.start.map) });
  if (m.stop) host.stop();
  if (m.shuffle) host.shuffle();
  if (Number.isInteger(m.move)) host.swap(m.move);
  if (Number.isInteger(m.kick)) for (const o of clients) if (o.player && o.player.id === m.kick) { console.log(`- ${o.player.name} tolto da chi ospita`); host.leave(m.kick); o.player = null; o.send({ kicked: true }); o.sock.end(); }
  if (c.control) c.send(control());
}
const mapOf = id => typeof id === 'string' && Object.hasOwn(MAPS, id) ? MAPS[id] : undefined;
const urls = () => own().filter(i => i.family === 'IPv4' && !i.internal).map(i => `http://${i.address}:${PORT}`);
function control() { // what the control page shows
  const here = new Set([...clients].filter(o => o.admin && o.player).map(o => o.player.id));
  return { phase: host.phase, left: Math.ceil(host.left), score: host.score, mode: host.mode, map: host.map.id, auto: host.auto, bots: host.botCount, level: host.level,
    goal: Object.fromEntries(['bubu_limit', 'score_limit', 'time_limit'].map(k => [k, host.limit(k)])),
    players: [...host.players.values()].map(p => ({ id: p.id, name: p.name, bot: !!p.bot, team: p.team, points: p.points, kills: p.kills, deaths: p.deaths, here: here.has(p.id) })) };
}

// ---- The clock: 60 steps a second, 30 snapshots a second ----
let last = performance.now(), acc = 0;
setInterval(() => {
  const now = performance.now(); acc = Math.min(acc + now - last, 250); last = now;
  while (acc >= 1000 / 60) {
    acc -= 1000 / 60; host.step();
    if (host.tick % 15 === 0) for (const c of clients) if (c.control) c.send(control());
    if (host.tick % 2) continue;
    const s = JSON.stringify(host.snapshot());
    for (const c of clients) {
      if (!c.player) continue;
      if (c.sock.writableLength > 1e6) { c.sock.destroy(); continue; } // hopelessly behind
      // shortcut: whole JSON snapshots, about 5 Mbit/s with 16 players; pack to binary if Wi-Fi struggles
      c.send(`{"me":${JSON.stringify(host.me(c.player))},"s":${s}}`);
    }
  }
}, 5);

server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `La porta ${PORT} è occupata. Prova: node server.js ${PORT + 1}` : e.message); process.exit(1); });
server.listen(PORT, () => {
  console.log('\n  SANTO STEFANO VIOLENTO: server acceso\n\n  Su questo PC:     http://localhost:' + PORT + '\n  Controllo:        http://localhost:' + PORT + '/controllo\n  Dagli altri PC:');
  for (const u of urls()) console.log('                    ' + u);
  console.log('\n  La partita parte quando premi Avvia nella pagina di controllo.\n  Per spegnere: chiudi questa finestra.\n');
  if (process.env.SSV_APRI) exec(`start "" http://localhost:${PORT}/controllo`, () => {}); // set by avvia.bat
});
