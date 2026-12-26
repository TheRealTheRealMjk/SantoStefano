// PROTOTYPE - NOT FOR PRODUCTION
// The whole game's rules. The server runs a Host; solo play runs the same Host inside the page.
(function () {
  'use strict';
  const tune = new Proxy({}, { get: (_, k) => window.CONFIG[k].value });
  const STEP = 1 / 60, R = 0.4, H = 1.8, EYE = 1.6, STEP_H = 0.62, EPS = 0.001, MAX = 16, HIST = 32;
  const WEAPONS = ['grandine', 'maglio', 'ago'];
  const AMMO_CAP = [200, 30, 24];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const aim = (yaw, pitch) => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];

  // ---- Collision: axis-aligned boxes only ----
  const over = (b, x, z) => x + R > b.min[0] && x - R < b.max[0] && z + R > b.min[2] && z - R < b.max[2];
  const NONE = [], CELL = 2;
  function around(map, x, z) { // the boxes a body at x, z can touch: a map of rooms has hundreds
    if (!map.cells) {
      map.cells = new Map();
      for (const b of map.boxes) for (let i = Math.floor((b.min[0] - R) / CELL); i <= Math.floor((b.max[0] + R) / CELL); i++) for (let j = Math.floor((b.min[2] - R) / CELL); j <= Math.floor((b.max[2] + R) / CELL); j++) {
        const k = i * 1000 + j; if (!map.cells.has(k)) map.cells.set(k, []); map.cells.get(k).push(b);
      }
    }
    return map.cells.get(Math.floor(x / CELL) * 1000 + Math.floor(z / CELL)) || NONE;
  }
  function blocked(map, x, y, z) {
    for (const b of around(map, x, z)) if (over(b, x, z) && y + H > b.min[1] && y < b.max[1]) return b;
    return null;
  }
  function floorAt(map, x, y, z) { // highest top under the feet
    let top = -Infinity;
    for (const b of around(map, x, z)) if (b.max[1] <= y + EPS && b.max[1] > top && over(b, x, z)) top = b.max[1];
    return top;
  }
  function slide(map, p, k, d) { // k: 'x' or 'z'
    const i = k === 'x' ? 0 : 2;
    p[k] += d;
    for (let n = 0; n < 4; n++) {
      const b = blocked(map, p.x, p.y, p.z);
      if (!b) return;
      const top = b.max[1] + EPS;
      if (p.ground && top - p.y <= STEP_H && !blocked(map, p.x, top, p.z)) { p.y = top; return; }
      p[k] = d > 0 ? b.min[i] - R - EPS : b.max[i] + R + EPS;
      p['v' + k] = 0;
    }
  }
  function ray(map, o, d, max) { // distance to the first wall
    let best = max;
    for (const b of map.boxes) { const t = rayBox(o, d, b.min, b.max); if (t < best) best = t; }
    return best;
  }
  function rayBox(o, d, min, max) {
    let a = 0, b = Infinity;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-9) { if (o[i] < min[i] || o[i] > max[i]) return Infinity; continue; }
      let t0 = (min[i] - o[i]) / d[i], t1 = (max[i] - o[i]) / d[i];
      if (t0 > t1) { const t = t0; t0 = t1; t1 = t; }
      if (t0 > a) a = t0; if (t1 < b) b = t1;
      if (a > b) return Infinity;
    }
    return a;
  }
  function sees(map, a, b) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1;
    return ray(map, a, d.map(v => v / l), l) >= l;
  }

  // ---- Movement: shared by the server and the player's own prediction ----
  const padPhase = (pad, tick) => Math.floor(tick * STEP / tune.pad_flip) % pad.to.length;
  function launch(from, to, top) { // ballistic arc through the target; top: its highest point, under a ceiling
    const g = tune.gravity, apex = top || Math.max(from[1], to[1]) + 1.5 + Math.hypot(to[0] - from[0], to[2] - from[2]) * 0.13;
    const vy = Math.sqrt(2 * g * (apex - from[1])), t = vy / g + Math.sqrt(2 * (apex - to[1]) / g);
    return [(to[0] - from[0]) / t, vy, (to[2] - from[2]) / t];
  }
  function accelerate(p, wx, wz, speed, accel) {
    const add = speed - (p.vx * wx + p.vz * wz);
    if (add <= 0) return;
    const a = Math.min(accel * speed * STEP, add);
    p.vx += a * wx; p.vz += a * wz;
  }
  function move(map, p, c, tick) { // returns 'jump', 'pad' or ''
    let did = '';
    const sin = Math.sin(c.yaw), cos = Math.cos(c.yaw);
    let wx = -sin * c.f + cos * c.s, wz = -cos * c.f - sin * c.s;
    const l = Math.hypot(wx, wz), want = Math.min(1, l) * tune.run_speed * (p.carry ? tune.bubu_carry_speed : 1);
    if (l > 0) { wx /= l; wz /= l; }
    p.ground = p.vy <= 0 && p.y - floorAt(map, p.x, p.y, p.z) < 0.02;
    if (p.ground) for (const pad of map.pads) {
      if (Math.abs(p.x - pad.p[0]) < 1.2 && Math.abs(p.z - pad.p[2]) < 1.2 && Math.abs(p.y - pad.p[1]) < 0.3) {
        [p.vx, p.vy, p.vz] = launch([p.x, p.y, p.z], pad.to[padPhase(pad, tick)], pad.top);
        p.ground = false; did = 'pad';
      }
    }
    if (p.ground && c.j) { p.vy = tune.jump_speed; p.ground = false; did = 'jump'; }
    const walking = p.ground;
    if (p.ground) {
      const v = Math.hypot(p.vx, p.vz), k = v > 0 ? Math.max(0, v - Math.max(v, 3) * tune.friction * STEP) / v : 0;
      p.vx *= k; p.vz *= k;
      if (l > 0) accelerate(p, wx, wz, want, tune.ground_accel);
    } else if (l > 0) accelerate(p, wx, wz, want, tune.air_accel);
    let bx = 0;
    if (p.ground && p.y < 0.1) for (const b of map.belts)
      if (p.x > b.min[0] && p.x < b.max[0] && p.z > b.min[1] && p.z < b.max[1]) bx = b.dir * tune.belt_speed;
    slide(map, p, 'x', (p.vx + bx) * STEP);
    slide(map, p, 'z', p.vz * STEP);
    const f = floorAt(map, p.x, p.y, p.z);
    if (walking) {
      if (p.y - f <= STEP_H) { p.y = f + EPS; p.vy = 0; } else p.ground = false; // stairs down, or off an edge
    }
    if (!p.ground) {
      const ny = p.y + p.vy * STEP - 0.5 * tune.gravity * STEP * STEP;
      p.vy -= tune.gravity * STEP;
      if (ny <= f) { p.y = f + EPS; p.vy = 0; p.ground = true; }
      else if (ny > p.y) { const b = blocked(map, p.x, ny, p.z); if (b) { p.vy = 0; } else p.y = ny; }
      else p.y = ny;
    }
    return did;
  }
  function trigger(p, c) { // cooldown, switching, ammo; returns the weapon fired or -1
    p.cool = Math.max(0, p.cool - STEP);
    if (c.w >= 0 && c.w !== p.w && p.has[c.w]) { p.w = c.w; p.cool = Math.max(p.cool, 0.22); }
    if (!c.fire || p.cool > 0) return -1;
    if (p.ammo[p.w] <= 0) {
      const next = [1, 2, 0].find(i => p.has[i] && p.ammo[i] > 0);
      if (next !== undefined) { p.w = next; p.cool = 0.25; }
      return -1;
    }
    p.ammo[p.w]--; p.cool = tune[WEAPONS[p.w] + '_delay'];
    return p.w;
  }

  // ---- Bot navigation: a 1 m grid worked out from the map itself ----
  function nav(map) {
    if (map.nav) return map.nav;
    const nodes = [], cells = new Map(), key = (x, z) => x * 1000 + z;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const b of map.boxes) { x0 = Math.min(x0, b.min[0]); x1 = Math.max(x1, b.max[0]); z0 = Math.min(z0, b.min[2]); z1 = Math.max(z1, b.max[2]); }
    for (let i = Math.floor(x0); i < x1; i++) for (let j = Math.floor(z0); j < z1; j++) {
      const x = i + 0.5, z = j + 0.5, here = [];
      for (const top of new Set(around(map, x, z).filter(b => over(b, x, z)).map(b => b.max[1]))) {
        if (top < -0.5 || top > 8 || blocked(map, x, top + EPS, z)) continue;
        here.push(nodes.length); nodes.push({ i, j, x, y: top, z, e: [] });
      }
      cells.set(key(i, j), here);
    }
    const link = (n, di, dj) => (cells.get(key(n.i + di, n.j + dj)) || []).filter(m => {
      const dy = nodes[m].y - n.y;
      return dy <= STEP_H && (dy >= -STEP_H || (!blocked(map, nodes[m].x, n.y + EPS, nodes[m].z) && floorAt(map, nodes[m].x, n.y, nodes[m].z) <= nodes[m].y + EPS)); // no dropping through a floor
    });
    nodes.forEach(n => {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) n.e.push(...link(n, a, b));
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]])
        if (link(n, a, 0).length && link(n, 0, b).length) n.e.push(...link(n, a, b).filter(m => Math.abs(nodes[m].y - n.y) < 0.1));
    });
    const near = (x, y, z) => {
      let best = 0, bd = Infinity;
      const look = i => { const n = nodes[i]; if (n.off) return; const d = Math.hypot(n.x - x, (n.y - y) * 3, n.z - z); if (d < bd) { bd = d; best = i; } };
      for (let i = Math.floor(x) - 2; i <= Math.floor(x) + 2; i++) for (let j = Math.floor(z) - 2; j <= Math.floor(z) + 2; j++) (cells.get(key(i, j)) || []).forEach(look);
      if (bd > 2) nodes.forEach((_, i) => look(i));
      return best;
    };
    const seen = new Set([near(...map.bases[0])]); // tops of furniture nobody can walk to are no destination
    for (const i of seen) for (const m of nodes[i].e) seen.add(m);
    nodes.forEach((n, i) => { n.off = !seen.has(i); });
    for (const pad of map.pads) nodes.forEach(n => {
      if (Math.abs(n.x - pad.p[0]) < 1.2 && Math.abs(n.z - pad.p[2]) < 1.2 && Math.abs(n.y - pad.p[1]) < 0.3)
        { n.pad = pad; n.e = pad.to.map(t => near(...t)); } // a pad always throws: no walking across it
    });
    const path = (a, b, tick = 0) => { // pads count only towards where they will point in a second
      const from = new Int32Array(nodes.length).fill(-1), q = [a]; from[a] = a;
      for (let h = 0; h < q.length; h++) {
        if (q[h] === b) { const out = []; for (let n = b; n !== a; n = from[n]) out.push(n); return out.reverse(); }
        const n = nodes[q[h]];
        for (const m of n.pad ? [n.e[padPhase(n.pad, tick + 60)]] : n.e) if (from[m] < 0) { from[m] = q[h]; q.push(m); }
      }
      return null;
    };
    return (map.nav = { nodes, near, path });
  }

  const BOT_NAMES = ['Bullone', 'Ghisa', 'Nastro Adesivo', 'Reso 404', 'Pandoro', 'Rottame', 'Fiocco', 'Scontrino', 'Tombola', 'Carbone', 'Lamiera', 'Avanzo', 'Zampone', 'Cotechino', 'Muletto'];

  // ---- The match ----
  class Host {
    constructor(map, opt = {}) {
      this.map = map; this.players = new Map(); this.tick = 0; this.nextId = 1;
      this.seed = opt.seed || window.CONFIG.seed;
      this.botCount = opt.bots || 0; this.level = opt.level === undefined ? 1 : opt.level;
      this.mode = opt.mode === 'ffa' ? 'ffa' : 'bubu'; this.events = []; this.rosterDirty = true;
      this.goal = {}; this.auto = true; // limits chosen by the host; without them, those of config.js
      this.newMatch(opt.wait ? 'wait' : 'play'); this.fillBots();
    }
    rng() { // mulberry32
      this.seed = (this.seed + 0x6D2B79F5) | 0;
      let t = Math.imul(this.seed ^ (this.seed >>> 15), this.seed | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    limit(k) { return this.goal[k] ?? tune[k]; }
    newMatch(phase = this.phase === 'wait' ? 'wait' : 'play') { // wait: warming up, nothing counts and the clock stands still
      this.phase = phase; this.left = this.limit('time_limit'); this.shots = []; this.score = [0, 0];
      this.bubus = this.mode === 'bubu' ? [0, 1].map(team => ({ team, by: 0, home: true, back: 0, p: this.map.bases[team].slice() })) : []; // team 0 blue, 1 red
      this.items = this.map.items.map(i => ({ ...i, at: i.type === 'power' ? this.tick + 900 : 0 }));
      for (const p of this.players.values()) { p.kills = p.deaths = p.points = 0; p.carry = false; this.spawn(p); }
      this.rosterDirty = true;
    }
    humans() { return [...this.players.values()].filter(p => !p.bot).length; }
    setBots(n, level) { this.botCount = clamp(n | 0, 0, MAX - 1); this.level = clamp(level | 0, 0, 2); this.fillBots(); }
    setMode(mode) {
      if (!['ffa', 'bubu'].includes(mode) || mode === this.mode) return;
      this.mode = mode; this.sides([...this.players.values()]);
      this.newMatch(); this.events.push(['new']);
    }
    sides(list) { // give everyone a team again: people first, in this order
      for (const p of list) p.team = -1;
      for (const p of list.sort((a, b) => !!a.bot - !!b.bot)) p.team = this.freeTeam(p.bot);
    }
    shuffle() {
      if (this.mode === 'ffa' || this.phase === 'end') return;
      const list = [...this.players.values()]; for (const p of list) this.drop(p);
      for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
      this.sides(list); for (const p of list) this.spawn(p); this.rosterDirty = true;
    }
    start(o = {}) { // a fresh match; what is missing or wrong in o stays as it is
      for (const k of ['bubu_limit', 'score_limit', 'time_limit']) if (Number.isFinite(o[k])) this.goal[k] = clamp(Math.round(o[k]), window.CONFIG[k].min, window.CONFIG[k].max);
      if (typeof o.auto === 'boolean') this.auto = o.auto;
      this.setMode(o.mode); if (o.map) this.map = o.map;
      this.newMatch('play'); this.events.push(['new']);
    }
    stop() { this.newMatch('wait'); this.events.push(['new']); }
    setMap(map) { if (!map || map === this.map) return; this.map = map; this.newMatch(); this.events.push(['new']); }
    count(team, humans) { return [...this.players.values()].filter(p => p.team === team && !(humans && p.bot)).length; }
    freeTeam(bot) { // people are split evenly first, bots level the numbers
      if (this.mode === 'ffa') return -1;
      const d = (bot ? 0 : this.count(0, true) - this.count(1, true)) || this.count(0) - this.count(1);
      return d > 0 ? 1 : 0;
    }
    levelTeams() {
      if (this.mode === 'ffa') return;
      for (let d; Math.abs(d = this.count(0) - this.count(1)) > 1;) {
        const b = [...this.players.values()].find(p => p.bot && p.team === (d > 0 ? 0 : 1));
        if (!b) return;
        this.drop(b); b.team = 1 - b.team; this.spawn(b);
      }
    }
    swap(id) { // a player changes side; bots make room, people at most 8 a side
      const p = this.players.get(id);
      if (!p || this.mode === 'ffa' || this.phase === 'end' || this.count(1 - p.team, true) >= MAX / 2) return;
      this.drop(p); p.team = 1 - p.team; this.spawn(p); this.levelTeams(); this.rosterDirty = true;
    }
    fillBots() {
      const want = Math.min(this.botCount, MAX - this.humans()), bots = [...this.players.values()].filter(p => p.bot);
      while (bots.length > want) this.remove(bots.pop());
      for (let i = bots.length; i < want; i++) {
        const used = new Set([...this.players.values()].map(p => p.name));
        this.add(BOT_NAMES.find(n => !used.has(n)) || 'Droide', { path: [], plan: 0, target: 0, seen: 0, sees: false, err: [0, 0], side: 1, last: [0, 0, 0] });
      }
      this.levelTeams(); this.rosterDirty = true;
    }
    remove(p) { this.drop(p); this.players.delete(p.id); }
    join(name, look) { // returns the player, or null when the arena is full
      if (this.humans() >= MAX) return null;
      const bots = [...this.players.values()].filter(p => p.bot);
      if (this.players.size >= MAX) this.remove(bots.pop());
      name = String(name || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 16) || 'Operaio';
      const p = this.add(name, null); p.look = lookOf(look); this.fillBots();
      return p;
    }
    dress(id, look) { const p = this.players.get(id), l = lookOf(look); if (p && !p.bot && l) { p.look = l; this.rosterDirty = true; } }
    leave(id) { const p = this.players.get(id); if (p) this.remove(p); this.fillBots(); }
    add(name, bot) {
      const colors = new Set([...this.players.values()].map(p => p.color));
      let color = 0; while (colors.has(color)) color++;
      const p = { id: this.nextId++, name, bot, color, team: this.freeTeam(bot), kills: 0, deaths: 0, points: 0, carry: false, ack: 0, queue: [], tokens: 10, idle: 0, hist: [], yaw: 0, pitch: 0 };
      this.players.set(p.id, p); this.spawn(p); this.rosterDirty = true;
      return p;
    }
    spawn(p) {
      let best = this.map.spawns[0], bs = -Infinity;
      for (const s of this.map.spawns) {
        if (p.team >= 0 && s.p[0] * this.map.bases[p.team][0] < 0) continue; // your own half
        let near = 40;
        for (const q of this.players.values()) if (q !== p && !q.dead && q.x !== undefined) near = Math.min(near, Math.hypot(q.x - s.p[0], q.y - s.p[1], q.z - s.p[2]));
        const score = near + this.rng() * 8;
        if (score > bs) { bs = score; best = s; }
      }
      Object.assign(p, {
        x: best.p[0], y: best.p[1] + EPS, z: best.p[2], vx: 0, vy: 0, vz: 0, yaw: best.yaw, pitch: 0, ground: true,
        hp: 100, ar: 0, w: 0, has: [true, false, false], ammo: [tune.grandine_ammo, 0, 0], cool: 0.2,
        dead: false, power: 0, shield: this.tick + tune.spawn_shield * 60, hist: [], life: (p.life || 0) + 1,
      });
      if (p.bot) Object.assign(p.bot, { path: [], plan: 0, target: 0, sees: false });
      this.events.push(['r', p.id]);
    }
    input(id, cmds) { // cmds come from the network: check every number
      const p = this.players.get(id);
      if (!p || !Array.isArray(cmds)) return;
      for (const c of cmds.slice(0, 30)) {
        if (!Array.isArray(c) || c.length < 9 || !c.every(Number.isFinite)) continue;
        p.queue.push({ n: c[0], f: clamp(c[1], -1, 1), s: clamp(c[2], -1, 1), j: !!c[3], yaw: wrap(c[4]), pitch: clamp(c[5], -1.55, 1.55), fire: !!c[6], w: [0, 1, 2].includes(c[7]) ? c[7] : -1, vt: c[8] });
      }
      if (p.queue.length > 60) p.queue.splice(0, p.queue.length - 60);
    }
    step() {
      this.tick++; if (this.phase !== 'wait') this.left -= STEP;
      if (this.phase === 'end') {
        for (const p of this.players.values()) { if (p.queue.length) p.ack = p.queue[p.queue.length - 1].n; p.queue = []; }
        if (this.left <= 0) { this.newMatch(this.auto ? 'play' : 'wait'); this.events.push(['new']); }
        return;
      }
      for (const p of [...this.players.values()]) {
        if (p.bot) p.queue = [this.think(p)];
        p.tokens = Math.min(p.tokens + 1, 20); // one command a tick on average: sending faster gains nothing
        p.idle = p.queue.length ? 0 : p.idle + 1;
        if (p.idle > 15) this.run(p, { n: p.ack, f: 0, s: 0, j: false, yaw: p.yaw, pitch: p.pitch, fire: false, w: -1, vt: this.tick });
        while (p.queue.length && p.tokens > 0) { p.tokens--; this.run(p, p.queue.shift()); }
        p.hist[this.tick % HIST] = [p.x, p.y, p.z];
      }
      this.stepShots(); this.stepItems(); this.stepBubu();
      if (this.left <= 0) this.end();
    }
    // ---- Prendi Bubu ----
    drop(p) { // the carrier fell, left or changed side
      if (!p.carry) return;
      p.carry = false;
      const b = this.bubus.find(b => b.by === p.id), y = floorAt(this.map, p.x, p.y + 0.1, p.z);
      b.by = 0; b.back = this.tick + tune.bubu_return * 60; b.p = [p.x, y, p.z];
      if (y < -0.5) this.goHome(b, 0); else this.events.push(['b', 'drop', p.id, b.team]);
    }
    goHome(b, by) { b.by = 0; b.home = true; b.p = this.map.bases[b.team].slice(); this.events.push(['b', 'home', by, b.team]); }
    stepBubu() {
      for (const b of this.bubus) {
        if (b.by) {
          const p = this.players.get(b.by), h = this.map.bases[p.team]; b.p = [p.x, p.y, p.z];
          if (Math.hypot(p.x - h[0], p.z - h[2]) > 1.9 || Math.abs(p.y - h[1]) > 1.2) continue;
          p.carry = false; if (this.phase === 'wait') { this.goHome(b, 0); continue; }
          p.points++; this.score[p.team]++; this.rosterDirty = true;
          b.by = 0; b.home = true; b.p = this.map.bases[b.team].slice(); this.events.push(['b', 'point', p.id, b.team]);
          if (this.score[p.team] >= this.limit('bubu_limit')) return this.end();
          continue;
        }
        if (!b.home && this.tick >= b.back) this.goHome(b, 0);
        for (const p of this.players.values()) {
          if (p.dead || p.carry || (p.team === b.team && b.home) || Math.hypot(p.x - b.p[0], p.z - b.p[2]) > 1.3 || Math.abs(p.y - b.p[1]) > 1.5) continue;
          if (p.team === b.team) this.goHome(b, p.id); else { b.by = p.id; b.home = false; p.carry = true; this.events.push(['b', 'take', p.id, b.team]); }
          break;
        }
      }
    }
    end() { if (this.phase === 'end') return; this.phase = 'end'; this.left = tune.results_time; this.rosterDirty = true; this.events.push(['end']); }
    run(p, c) {
      p.ack = c.n;
      if (this.phase === 'end') return;
      if (p.dead) { if (this.tick >= p.back) this.spawn(p); return; }
      p.yaw = c.yaw; p.pitch = c.pitch;
      const did = move(this.map, p, c, this.tick);
      if (did) this.events.push([did === 'pad' ? 'p' : 'j', p.id]);
      if (p.y < -20 || this.map.hazards.some(h => p.y < h.max[1] && p.x > h.min[0] && p.x < h.max[0] && p.z > h.min[2] && p.z < h.max[2])) return this.die(p, null, -1);
      const w = trigger(p, c);
      if (w >= 0) this.fire(p, w, c.vt);
    }
    fire(p, w, vt) {
      p.shield = 0;
      const o = [p.x, p.y + EYE, p.z], s = w === 0 ? tune.grandine_spread : 0;
      const d = aim(p.yaw + (this.rng() - 0.5) * 2 * s, p.pitch + (this.rng() - 0.5) * 2 * s);
      if (w === 1) {
        const v = tune.maglio_speed;
        this.shots.push({ id: this.nextId++, by: p.id, x: o[0], y: o[1] - 0.1, z: o[2], vx: d[0] * v, vy: d[1] * v, vz: d[2] * v, life: 4 });
        this.events.push(['s', p.id, 1]);
        return;
      }
      // Lag compensation: test the targets where the shooter saw them, at most HIST-2 ticks back
      vt = clamp(Math.round(vt), this.tick - HIST + 2, this.tick);
      let t = ray(this.map, o, d, 120), hit = null;
      for (const q of this.players.values()) {
        if (q === p || q.dead) continue;
        const h = (vt < this.tick && q.hist[vt % HIST]) || [q.x, q.y, q.z];
        const k = rayBox(o, d, [h[0] - R - 0.05, h[1], h[2] - R - 0.05], [h[0] + R + 0.05, h[1] + H + 0.05, h[2] + R + 0.05]);
        if (k < t) { t = k; hit = q; }
      }
      this.events.push(['s', p.id, w, ...d.map((v, i) => +(o[i] + v * t).toFixed(2)), hit ? hit.id : 0]);
      if (hit) { const push = w === 2 ? 5 : 0.6; hit.vx += d[0] * push; hit.vz += d[2] * push; this.damage(hit, p, tune[WEAPONS[w] + '_damage'], w); }
    }
    damage(q, by, n, w) {
      if (q.dead || q.shield > this.tick || this.phase === 'end') return;
      if (by && by !== q && by.team >= 0 && by.team === q.team) return; // no friendly fire
      if (by === q) n *= tune.self_damage; else if (by && by.power > this.tick) n *= 2;
      const a = Math.min(q.ar, n * tune.armor_absorb);
      q.ar -= a; q.hp -= n - a;
      if (q.bot && by && by !== q) q.bot.hurt = by.id;
      this.events.push(['h', by ? by.id : 0, q.id, Math.round(n)]);
      if (q.hp <= 0) this.die(q, by, w);
    }
    die(q, by, w) {
      this.drop(q); q.dead = true; q.back = this.tick + (this.mode === 'bubu' ? tune.bubu_respawn : tune.respawn_delay) * 60; q.deaths++; q.hp = 0; q.power = 0;
      if (by && by !== q) by.kills++; else q.kills--;
      this.events.push(['k', by ? by.id : 0, q.id, w, +q.x.toFixed(1), +q.y.toFixed(1), +q.z.toFixed(1)]);
      this.rosterDirty = true;
      if (this.mode === 'ffa' && this.phase === 'play' && by && by.kills >= this.limit('score_limit')) this.end();
    }
    stepShots() {
      this.shots = this.shots.filter(s => {
        s.vy -= tune.maglio_drop * STEP; s.life -= STEP;
        const v = [s.vx, s.vy, s.vz], l = Math.hypot(...v), d = v.map(k => k / l), o = [s.x, s.y, s.z];
        let t = ray(this.map, o, d, l * STEP), hit = null;
        for (const q of this.players.values()) {
          if (q.dead || q.id === s.by) continue;
          const k = rayBox(o, d, [q.x - R - 0.15, q.y, q.z - R - 0.15], [q.x + R + 0.15, q.y + H, q.z + R + 0.15]);
          if (k < t) { t = k; hit = q; }
        }
        const wall = t < l * STEP;
        s.x += d[0] * t; s.y += d[1] * t; s.z += d[2] * t;
        if (!wall && s.life > 0) return true;
        this.explode(s, hit);
        return false;
      });
    }
    explode(s, direct) {
      const by = this.players.get(s.by), at = [s.x, s.y, s.z], l = Math.hypot(s.vx, s.vy, s.vz) || 1;
      const from = [s.x - s.vx / l * 0.1, s.y - s.vy / l * 0.1, s.z - s.vz / l * 0.1]; // just off the wall
      this.events.push(['x', ...at.map(v => +v.toFixed(2))]);
      for (const q of [...this.players.values()]) {
        if (q.dead) continue;
        const mid = [q.x, q.y + H / 2, q.z], d = mid.map((v, i) => v - from[i]);
        const gap = Math.hypot(Math.max(0, Math.abs(d[0]) - R), Math.max(0, Math.abs(d[1]) - H / 2), Math.max(0, Math.abs(d[2]) - R));
        const k = q === direct ? 1 : 1 - gap / tune.maglio_radius;
        if (k <= 0 || (q !== direct && !sees(this.map, from, mid))) continue;
        const m = Math.hypot(...d) || 1, push = tune.maglio_push * k;
        q.vx += d[0] / m * push; q.vz += d[2] / m * push; q.vy = Math.max(q.vy, 0) + Math.max(d[1] / m, 0.35) * push; q.ground = false;
        this.damage(q, by || null, tune.maglio_damage * k, 1);
      }
    }
    stepItems() {
      this.items.forEach((it, i) => {
        if (it.at > this.tick) return;
        for (const p of this.players.values()) {
          if (p.dead || Math.hypot(p.x - it.p[0], p.z - it.p[2]) > 1.1 || Math.abs(p.y - it.p[1]) > 1.5 || !this.take(p, it.type)) continue;
          const wait = { hp: tune.health_respawn, ar: tune.armor_respawn, power: tune.power_respawn }[it.type] || tune.weapon_respawn;
          it.at = this.tick + wait * 60; this.events.push(['i', p.id, i]);
          return;
        }
      });
    }
    take(p, type) {
      if (type === 'hp') { if (p.hp >= 100) return false; p.hp = Math.min(100, p.hp + 35); return true; }
      if (type === 'ar') { if (p.ar >= 100) return false; p.ar = Math.min(100, p.ar + 60); return true; }
      if (type === 'power') { p.power = this.tick + tune.power_time * 60; return true; }
      const add = (i, k) => { const n = Math.min(AMMO_CAP[i], p.ammo[i] + tune[WEAPONS[i] + '_ammo'] * k), up = n > p.ammo[i]; p.ammo[i] = Math.floor(n); return up; };
      if (type === 'ammo') return [0, 1, 2].filter(i => p.has[i]).map(i => add(i, 0.5)).some(Boolean);
      const w = WEAPONS.indexOf(type), had = p.has[w];
      p.has[w] = true;
      return add(w, 1) || !had;
    }

    // ---- Bots: they send the same commands a person does ----
    think(p) {
      const b = p.bot, map = this.map, g = nav(map), L = this.level;
      const c = { n: 0, f: 0, s: 0, j: false, yaw: p.yaw, pitch: p.pitch, fire: false, w: -1, vt: this.tick };
      if (p.dead) return c;
      const eye = [p.x, p.y + EYE, p.z];
      if ((this.tick + p.id * 3) % 8 === 0) { // look around
        let best = null, bd = 50;
        for (const q of this.players.values()) {
          if (q === p || q.dead || (p.team >= 0 && q.team === p.team)) continue;
          const d = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z);
          const front = Math.abs(wrap(Math.atan2(p.x - q.x, p.z - q.z) - p.yaw)) < 1.2;
          if (d < bd && (front || d < 6 || b.hurt === q.id || b.target === q.id) && sees(map, eye, [q.x, q.y + 1.2, q.z])) { best = q; bd = d; }
        }
        b.hurt = 0; b.sees = !!best;
        if (best && best.id !== b.target) { b.target = best.id; b.seen = this.tick; }
        if (!best && this.tick - b.seen > 120) b.target = 0;
        const e = tune.bot_error[L]; b.err = [(this.rng() - 0.5) * 2 * e, (this.rng() - 0.5) * 2 * e];
        if (this.rng() < 0.12) b.side = -b.side;
      }
      const foe = b.sees && this.players.get(b.target);
      const fighting = foe && !foe.dead;
      let wx = 0, wz = 0;
      if (this.tick >= (b.path.length ? b.plan : b.again || 0)) this.plan(p, g);
      while (b.path.length) { // follow the path
        const n = g.nodes[b.path[0]], dx = n.x - p.x, dz = n.z - p.z, d = Math.hypot(dx, dz);
        if (d < 0.6 && !n.pad && Math.abs(n.y - p.y) < 1) { b.path.shift(); continue; } // a pad is done when it throws
        if (d > 3 && p.ground) b.path = []; else if (p.ground) { wx = dx / (d || 1); wz = dz / (d || 1); }
        break;
      }
      let yaw = p.yaw, pitch = 0;
      if (fighting) {
        const d = Math.hypot(foe.x - p.x, foe.z - p.z) || 0.01;
        const best = d < 22 && d > 4 && p.has[1] && p.ammo[1] > 0 ? 1 : p.has[2] && p.ammo[2] > 0 && d > 12 ? 2 : p.ammo[0] > 0 ? 0 : -1;
        if (best >= 0 && best !== p.w) c.w = best;
        const lead = p.w === 1 ? d / tune.maglio_speed : 0;
        const tx = foe.x + foe.vx * lead - p.x, tz = foe.z + foe.vz * lead - p.z;
        const ty = foe.y + (p.w === 1 ? 0.3 : 1.1) + (p.w === 1 ? 0.5 * tune.maglio_drop * lead * lead : 0) - eye[1];
        yaw = Math.atan2(-tx, -tz) + b.err[0]; pitch = Math.atan2(ty, Math.hypot(tx, tz)) + b.err[1];
        c.fire = this.tick - b.seen > tune.bot_reaction[L] * 60 && Math.abs(wrap(yaw - p.yaw)) < 0.12;
        const go = p.carry ? 5 : b.duty ? 3 : 0.6; // on an errand it keeps running
        wx = wx * go + b.side * (foe.z - p.z) / d; wz = wz * go - b.side * (foe.x - p.x) / d;
        c.j = L > 0 && this.rng() < 0.012;
      } else if (wx || wz) yaw = Math.atan2(-wx, -wz);
      const turn = tune.bot_turn[L] * STEP;
      c.yaw = wrap(p.yaw + clamp(wrap(yaw - p.yaw), -turn, turn)); c.pitch = p.pitch + clamp(pitch - p.pitch, -turn, turn);
      const l = Math.hypot(wx, wz);
      if (l > 0.01) {
        wx /= l; wz /= l;
        if (p.ground && floorAt(map, p.x + wx * 1.1, p.y + 0.6, p.z + wz * 1.1) < -0.5) { wx = -wx; wz = -wz; b.side = -b.side; b.path = []; } // the pit
        c.f = -Math.sin(c.yaw) * wx - Math.cos(c.yaw) * wz; c.s = Math.cos(c.yaw) * wx - Math.sin(c.yaw) * wz;
      }
      if (this.tick % 45 === p.id % 45) { // stuck: hop and think again
        if (l > 0.01 && Math.hypot(p.x - b.last[0], p.z - b.last[2]) < 0.5) { c.j = true; b.path = []; b.side = -b.side; }
        b.last = [p.x, p.y, p.z];
      }
      return c;
    }
    plan(p, g) {
      const b = p.bot, want = [];
      this.items.forEach(it => {
        if (it.at > this.tick) return;
        const d = Math.hypot(it.p[0] - p.x, it.p[1] - p.y, it.p[2] - p.z), w = WEAPONS.indexOf(it.type);
        const v = it.type === 'hp' ? (100 - p.hp) / 1.6 : it.type === 'ar' ? (100 - p.ar) / 4 : it.type === 'power' ? 45 : it.type === 'ammo' ? 8 : p.has[w] ? 5 : 40;
        want.push([v - d * 0.6 + this.rng() * 12, it.p]);
      });
      for (const q of this.players.values()) if (q !== p && !q.dead && (p.team < 0 || q.team !== p.team)) want.push([18 - Math.hypot(q.x - p.x, q.z - p.z) * 0.4 + this.rng() * 12, [q.x, q.y, q.z]]);
      b.duty = false;
      if (this.mode === 'bubu') { // two in three go for the other Bubu, the rest look after their own
        const ours = this.bubus[p.team], theirs = this.bubus[1 - p.team], duty = (v, at) => { want.push([v, at]); b.duty = true; };
        if (p.carry) duty(999, this.map.bases[p.team]);
        else if (!ours.home && (p.id % 3 === 0 || Math.hypot(ours.p[0] - p.x, ours.p[2] - p.z) < 14)) duty(90, ours.p);
        else if (p.id % 3 && !theirs.by && p.hp > 30) duty(80, theirs.p);
        else if (p.id % 3 && theirs.by) duty(60, theirs.p); // escort the carrier
      }
      want.sort((a, c) => c[0] - a[0]);
      b.plan = this.tick + (b.duty ? 60 : 150) + Math.floor(this.rng() * 90);
      b.again = this.tick + 12;
      b.path = want.length ? g.path(g.near(p.x, p.y, p.z), g.near(...want[0][1]), this.tick) || [] : [];
    }

    // ---- What goes to the players ----
    roster() { return [...this.players.values()].map(p => [p.id, p.name, p.team < 0 ? p.color : 16 + p.team, p.bot ? 1 : 0, p.kills, p.deaths, p.team, p.points, p.look || 0]); }
    snapshot() { // shared by everyone; empties the events
      const f = v => +v.toFixed(3);
      const s = {
        t: this.tick, m: [this.phase, Math.ceil(this.left), this.auto ? 1 : 0], b: [this.botCount, this.level],
        p: [...this.players.values()].map(p => [p.id, f(p.x), f(p.y), f(p.z), f(p.yaw), f(p.pitch), p.w, (p.dead ? 1 : 0) | (p.power > this.tick ? 2 : 0) | (p.shield > this.tick ? 4 : 0) | (p.ground ? 8 : 0), p.life]),
        x: this.shots.map(q => [q.id, f(q.x), f(q.y), f(q.z), f(q.vx), f(q.vy), f(q.vz)]),
        i: this.items.map(i => (i.at > this.tick ? 0 : 1)).join(''), e: this.events,
        g: [this.mode, ...this.score, this.limit(this.mode === 'ffa' ? 'score_limit' : 'bubu_limit')], a: this.map.id, u: this.bubus.map(b => [...b.p.map(f), b.by, b.home ? 1 : 0]),
      };
      if (this.rosterDirty) { s.l = this.roster(); this.rosterDirty = false; }
      this.events = [];
      return s;
    }
    me(p) { // the player's own state, in full
      const { x, y, z, vx, vy, vz, ground, cool, w, has, ammo, hp, ar, dead, ack, life, carry } = p;
      return { x, y, z, vx, vy, vz, ground, cool, w, has: has.slice(), ammo: ammo.slice(), hp, ar, dead, ack, life, carry, power: Math.max(0, p.power - this.tick) * STEP, back: dead ? Math.max(0, p.back - this.tick) * STEP : 0 };
    }
  }
  const LOOKS = [4, 5, 4, 6], lookOf = l => Array.isArray(l) && l.length === LOOKS.length && l.every((v, i) => Number.isInteger(v) && v >= 0 && v < LOOKS[i]) ? l.slice() : null; // how many faces, hats, clothes, skins
  window.SIM = { lookOf, Host, move, trigger, aim, ray, padPhase, launch, nav, blocked, STEP, R, H, EYE, MAX, WEAPONS, tune, clamp, wrap };
})();
