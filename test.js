// PROTOTYPE - NOT FOR PRODUCTION
// Rules check: node test.js. The LAN check: node test.js lan (starts the server, joins 16 players).
'use strict';
const assert = require('node:assert');
globalThis.window = globalThis;
require('./config.js'); for (const f of ['kit', 'fabbrica', 'citta', 'centro', 'scuola', 'jesolo', 'cansiglio']) require(`./maps/${f}.js`); require('./sim.js');
const { Host, move, launch, nav, blocked, ray, STEP, tune } = SIM, map = MAPS.fabbrica;
const idle = { f: 0, s: 0, j: false, yaw: 0, pitch: 0, fire: false, w: -1, vt: 0 };

function layout(map) {
  for (const s of map.spawns) assert(!blocked(map, s.p[0], s.p[1] + 0.001, s.p[2]), 'spawn in a wall ' + s.p);
  for (const pad of map.pads) pad.to.forEach((to, k) => { // every pad lands on its target
    const p = { x: pad.p[0], y: pad.p[1] + 0.001, z: pad.p[2], vx: 0, vy: 0, vz: 0, ground: true };
    let t = k * tune.pad_flip * 60; move(map, p, idle, t);
    assert(p.vy > 0, 'pad did not launch');
    for (let i = 0; i < 300 && !p.ground; i++) move(map, p, idle, t);
    assert(Math.hypot(p.x - to[0], p.y - to[1], p.z - to[2]) < 1.5, `pad ${pad.p} lands at ${[p.x, p.y, p.z].map(v => v.toFixed(1))}, wanted ${to}`);
  });
  const g = nav(map); // from each base bots can reach every item, spawn and the other base
  for (const b of map.bases) for (const p of [...map.items, ...map.spawns].map(i => i.p).concat(map.bases)) {
    const to = g.near(...p), n = g.nodes[to]; assert(Math.hypot(n.x - p[0], n.y - p[1], n.z - p[2]) < 1.3, 'nothing to stand on at ' + p);
    assert(g.near(...b) === to || g.path(g.near(...b), to), 'no way to ' + p);
  }
  for (const kind of ['boxes', 'spawns', 'items']) for (const o of map[kind]) { // fair: everything has its twin on the other side
    const c = o.p || o.min.map((v, i) => (v + o.max[i]) / 2); assert(map[kind].some(q => { const d = q.p || q.min.map((v, i) => (v + q.max[i]) / 2); return Math.hypot(d[0] + c[0], d[1] - c[1], d[2] + c[2]) < 0.01; }), `${kind} without a twin at ${c}`);
  }
}
function rules() {
  for (const m of Object.values(MAPS)) { try { layout(m); } catch (e) { e.message = m.id + ': ' + e.message; throw e; } }

  const h = new Host(map, { mode: 'ffa' }); // bad input from the network changes nothing
  const p = h.join('  <b>Prova</b>  ');
  h.input(p.id, 'x'); h.input(p.id, [[1, NaN, 0, 0, 0, 0, 0, 0, 0], [1], null]);
  assert.equal(p.queue.length, 0);
  for (let i = 0; i < 20; i++) h.input(p.id, Array.from({ length: 30 }, (_, n) => [n, 1, 0, 0, 0, 0, 0, -1, 0])); // flooding is no faster
  const z = p.z, x = p.x; h.step(); assert(Math.hypot(p.x - x, p.z - z) < 21 * tune.run_speed * STEP);
  for (let i = 0; i < 20; i++) h.join('g' + i);
  assert.equal(h.players.size, 16); assert.equal(h.join('troppi'), null);

  const d = new Host(map, { mode: 'ffa' }); // a precise shot, then lag compensation
  const s = d.join('a'), q = d.join('b');
  const put = (o, X, Z) => Object.assign(o, { x: X, y: 0.001, z: Z, vx: 0, vy: 0, vz: 0, shield: 0 });
  put(s, 24, 18); put(q, 24, 12); d.step(); const seen = d.tick;
  for (let i = 0; i < 6; i++) { put(q, 24 + i * 0.5, 12); d.step(); }
  s.yaw = 0; s.pitch = -0.05; d.fire(s, 2, d.tick); assert.equal(q.hp, 100, 'target has moved away');
  d.fire(s, 2, seen); assert.equal(q.hp, 25, 'shot at what the shooter saw');
  d.fire(s, 2, seen); assert(q.dead); assert.equal(s.kills, 1);

  const m = new Host(map, { mode: 'ffa', bots: 15, level: 1 }); // a whole match of bots, fast
  const t0 = performance.now(); let kills = 0, pit = 0, first = 0, pads = 0, ends = 0, n = 0; const guns = [0, 0, 0];
  while (n < 60 * 600 && !ends) { m.step(); n++; for (const e of m.snapshot().e) { if (e[0] === 'k') { kills++; first = first || n / 60; if (e[3] < 0) pit++; else guns[e[3]]++; } if (e[0] === 'p') pads++; if (e[0] === 'end') ends++; } }
  for (const b of m.players.values()) assert(Number.isFinite(b.x + b.y + b.z) && b.y > -5 && b.y < 15);
  console.log(`bots: ${kills} kills (first at ${first.toFixed(0)} s, guns ${guns}, pit ${pit}), ${pads} pad launches, match ${(n / 60).toFixed(0)} s, ${((performance.now() - t0) / n).toFixed(2)} ms a tick`);
  assert(ends && kills > 30 && pads > 5 && pit < kills / 5);
  for (let i = 0; i < 60 * 13; i++) m.step();
  assert.equal(m.phase, 'play'); console.log('rules ok');
}
function bubu() {
  const h = new Host(map), a = h.join('a'), b = h.join('b'), c = h.join('c'), [blue, red] = map.bases; // a, c blue; b red
  const put = (o, p) => Object.assign(o, { x: p[0], y: p[1] + 0.001, z: p[2], vx: 0, vy: 0, vz: 0, shield: 0 });
  assert.deepEqual([a.team, b.team, c.team], [0, 1, 0]); assert(a.x > 0 && b.x < 0, 'everyone starts in their own half');
  const [mine, theirs] = h.bubus, far = [24, 0, -13];
  put(a, red); put(b, far); put(c, [24, 0, 17]); h.step(); assert(a.carry && theirs.by === a.id && mine.home, 'the other Bubu is taken');
  h.damage(a, c, 500, 0); assert(!a.dead, 'no friendly fire');
  h.damage(a, b, 500, 0); assert(a.dead && !a.carry && !theirs.home && !theirs.by, 'a fallen carrier drops Bubu');
  put(b, theirs.p); h.step(); assert(theirs.home && !b.carry, 'a teammate sends Bubu home');
  put(b, far); put(c, red); h.step(); put(c, [0, 0, 21]); h.damage(c, b, 500, 0); assert(!theirs.home); // dropped, then nobody comes
  for (let i = 0; i <= tune.bubu_return * 60; i++) h.step(); assert(theirs.home, 'Bubu walks home alone');
  for (let i = 1; i <= tune.bubu_limit; i++) { assert(!a.dead || h.spawn(a) === undefined); put(a, red); h.step(); assert(a.carry); put(a, blue); h.step(); assert.equal(h.score[0], i); assert(theirs.home && !a.carry); }
  assert.equal(h.phase, 'end'); assert.equal(a.points, tune.bubu_limit);
  const l = new Host(map), p = l.join('p'); l.join('q'); put(p, red); l.step(); assert(p.carry); l.leave(p.id); l.step(); assert(!l.bubus[1].by, 'leaving drops Bubu');
  const s = new Host(map, { bots: 7 }), f = s.join('f'), g = s.join('g'); s.swap(g.id); assert.equal(f.team, g.team, 'friends on one side'); assert(Math.abs(s.count(0) - s.count(1)) <= 1);
  s.setMode('ffa'); assert(f.team < 0 && !s.bubus.length); s.step(); s.setMode('x'); assert.equal(s.mode, 'ffa');

  const n = { take: 0, drop: 0, home: 0, point: 0 }, wins = []; let kills = 0, t = 0; // bots alone, several matches
  for (const seed of [1, 2, 3, 4]) { const m = new Host(map, { bots: 12, level: 0, seed }); while (m.phase === 'play') { m.step(); t++; for (const e of m.snapshot().e) { if (e[0] === 'b') n[e[1]]++; if (e[0] === 'k') kills++; } } wins.push(m.score.join('-') + ' in ' + Math.round((tune.time_limit - Math.max(0, m.phase === 'end' ? tune.time_limit - m.tick / 60 : 0))) + ' s'); }
  for (const m2 of Object.values(MAPS)) { // every map can be played, and changed in the middle of a match
    const m = new Host(map, { bots: 11, level: 0, seed: 5 }), p = m.join('p'); m.step(); m.setMap(m2); m.setMap(undefined); assert.equal(m.map, m2); assert(!m.shots.length && !blocked(m2, p.x, p.y, p.z));
    let c = 0, ms = 0; for (let i = 0; i < 60 * 240 && m.phase === 'play'; i++) { const a = performance.now(); m.step(); ms = Math.max(ms, performance.now() - a); c += m.snapshot().e.filter(e => e[0] === 'b' && (e[1] === 'take' || e[1] === 'point')).length; }
    assert(c > 2, 'nobody plays Bubu in ' + m2.id); console.log(`${m2.id}: ${m.score.join('-')}, ${c} takes and points, slowest tick ${ms.toFixed(0)} ms`);
  }
  console.log('bubu, blue-red:', wins.join(', '), JSON.stringify(n), kills, 'kills');
  assert(n.point >= 4 && n.take > n.point); console.log('bubu ok');
}
function looks() { // what a player wears reaches everybody, and nonsense does not
  const h = new Host(map, { bots: 1 }), p = h.join('p', [3, 4, 3, 5]), row = () => h.roster().find(r => r[0] === p.id).at(-1);
  assert.deepEqual(row(), [3, 4, 3, 5]); h.dress(p.id, [0, 1, 2, 3]); assert.deepEqual(row(), [0, 1, 2, 3]);
  for (const bad of [[4, 0, 0, 0], [0, 0, 0, -1], [0, 0, 0], [0, 0, 0, 1.5], ['0', 0, 0, 0], 'x', { length: 4 }]) { h.dress(p.id, bad); assert.deepEqual(row(), [0, 1, 2, 3]); }
  const q = h.join('q', [9, 9, 9, 9]); assert.equal(h.roster().find(r => r[0] === q.id).at(-1), 0); h.dress(999, [0, 0, 0, 0]);
  console.log('looks ok');
}
function hosting() { // warm-up, chosen limits, start, stop, sides
  const h = new Host(map, { wait: true }), a = h.join('a'), b = h.join('b'), [blue, red] = map.bases;
  const put = (o, p) => Object.assign(o, { x: p[0], y: p[1] + 0.001, z: p[2], vx: 0, vy: 0, vz: 0, shield: 0 });
  const score = () => { put(b, [24, 0, -13]); put(a, red); h.step(); assert(a.carry); put(a, blue); h.step(); };
  const left = h.left; score(); assert.deepEqual([h.phase, ...h.score, a.points, h.left], ['wait', 0, 0, 0, left], 'warming up counts nothing');
  h.setMap(MAPS.citta); assert.equal(h.phase, 'wait'); h.setMap(map);
  h.start({ bubu_limit: 2, time_limit: 120, auto: false, mode: 'nope', score_limit: NaN }); assert.deepEqual([h.phase, h.mode, h.left], ['play', 'bubu', 120]);
  assert.equal(h.snapshot().g[3], 2); score(); assert.equal(h.phase, 'play'); score(); assert.equal(h.phase, 'end', 'the chosen limit ends the match');
  for (let i = 0; i <= tune.results_time * 60; i++) h.step(); assert.equal(h.phase, 'wait', 'without auto the host starts the next one');
  h.start({ mode: 'ffa', score_limit: 3, time_limit: 1e9, map: MAPS.scuola }); assert.deepEqual([h.mode, h.map.id, h.left], ['ffa', 'scuola', CONFIG.time_limit.max]);
  for (let i = 1; i <= 3; i++) { b.dead = false; b.hp = 1; b.shield = 0; h.damage(b, a, 500, 0); assert.equal(h.phase, i < 3 ? 'play' : 'end'); }
  h.stop(); assert.equal(h.phase, 'wait'); assert.equal(a.kills, 0);
  const s = new Host(map, { bots: 4 }), people = Array.from({ length: 6 }, (_, i) => s.join('g' + i)), splits = new Set(); put(people[0], map.bases[1 - people[0].team]); s.step(); assert(people[0].carry);
  for (let i = 0; i < 12; i++) { s.shuffle(); assert(s.count(0, true) === 3 && s.count(0) === 5); splits.add(people.map(p => p.team).join('')); } assert(splits.size > 4); assert(!s.bubus.some(q => q.by), 'a shuffle drops Bubu'); console.log('hosting ok');
}
module.exports = { idle };
if (process.argv[2] !== 'lan') { looks(); hosting(); rules(); bubu(); } else require('./test-lan.js');
