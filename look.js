// PROTOTYPE - NOT FOR PRODUCTION
// How the maps with rooms look: surfaces, furniture, and light worked out once per map.
// The light is kept in a 1 m grid the graphics card reads, so eighty lamps cost no more than one.
(function () {
  'use strict';
  const T = window.THREE, U = { uVol: { value: null }, uVolMin: { value: new T.Vector3() }, uVolSize: { value: new T.Vector3(1, 1, 1) }, uVolOn: { value: 0 } };

  // ---- Every lit material reads the grid, droids and weapons too ----
  function lit(s) {
    Object.assign(s.uniforms, U);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler3D uVol; uniform vec3 uVolMin, uVolSize; uniform float uVolOn;')
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
      vec3 gridN = (vec4(normal, 0.) * viewMatrix).xyz, gridP = cameraPosition + (vec4(-vViewPosition, 0.) * viewMatrix).xyz + gridN * .8;
      vec4 grid = texture(uVol, (gridP - uVolMin) / uVolSize);
      irradiance += grid.rgb * uVolOn * (.84 + .16 * dot(gridN, vec3(.35, .8, .48)));`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      float seenEnv = mix(1., grid.a, uVolOn); iblIrradiance *= seenEnv;
      #if defined( RE_IndirectSpecular )
        radiance *= seenEnv;
      #endif`);
  }
  T.MeshStandardMaterial.prototype.onBeforeCompile = T.MeshLambertMaterial.prototype.onBeforeCompile = lit;
  function grid(data, nx, ny, nz) { if (U.uVol.value) U.uVol.value.dispose(); const t = U.uVol.value = new T.Data3DTexture(data, nx, ny, nz); t.format = T.RGBAFormat; t.type = T.HalfFloatType; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; }
  const none = () => { grid(new Uint16Array(4), 1, 1, 1); U.uVolOn.value = 0; };
  none();

  const rgb = c => { const k = new T.Color(c); return [k.r, k.g, k.b]; };
  function hits(b, o, e) { // does the straight line from o to e cross the box?
    let a = 0, z = 1;
    for (let i = 0; i < 3; i++) {
      const d = e[i] - o[i];
      if (Math.abs(d) < 1e-9) { if (o[i] < b.min[i] || o[i] > b.max[i]) return false; continue; }
      let p = (b.min[i] - o[i]) / d, q = (b.max[i] - o[i]) / d; if (p > q) { const t = p; p = q; q = t; }
      if (p > a) a = p; if (q < z) z = q; if (a > z) return false;
    }
    return true;
  }
  function bake(map, sunToo) { // cell centres sit on half metres: the walls fill whole cells and light cannot leak through
    if (map.light && map.light.sunToo === sunToo) return map.light;
    const [hx, hz] = map.half, nx = hx * 2, nz = hz * 2, ny = 18, Y = -4.2, n = nx * ny * nz, at = (i, j, k) => i + nx * (j + ny * k), L = map.look;
    const solid = new Uint8Array(n), col = new Float32Array(n * 3), sky = new Float32Array(n);
    const cells = (a, b, f) => { for (let k = Math.max(0, Math.ceil(a[2] + hz - .5)); k <= Math.min(nz - 1, Math.floor(b[2] + hz - .5)); k++) for (let j = Math.max(0, Math.ceil(a[1] - Y)); j <= Math.min(ny - 1, Math.floor(b[1] - Y)); j++) for (let i = Math.max(0, Math.ceil(a[0] + hx - .5)); i <= Math.min(nx - 1, Math.floor(b[0] + hx - .5)); i++) f(i, j, k); };
    for (const b of map.boxes) cells(b.min, b.max, (i, j, k) => { solid[at(i, j, k)] = 1; });
    for (let l = 0; l < map.lamps.length; l += 2) { // lamps come in turned pairs: work out one, write both
      const { p, c, k: power, r } = map.lamps[l], lo = p.map(v => v - r), hi = p.map(v => v + r), color = rgb(c).map(v => .5 + .5 * v); // lamps tint, they do not dye
      const near = map.boxes.filter(b => b.min.every((v, i) => v < hi[i] && b.max[i] > lo[i]) && !b.min.every((v, i) => v <= p[i] && b.max[i] >= p[i]));
      cells(lo, hi, (i, j, k) => {
        const o = at(i, j, k); if (solid[o]) return;
        const c0 = [i - hx + .5, j + Y, k - hz + .5], d2 = (c0[0] - p[0]) ** 2 + (c0[1] - p[1]) ** 2 + (c0[2] - p[2]) ** 2, f = 1 - d2 / (r * r);
        if (f <= 0 || near.some(b => hits(b, c0, p))) return;
        const v = power * f * f / (1 + d2 * .16) * 1.5, m = at(nx - 1 - i, j, nz - 1 - k);
        for (let q = 0; q < 3; q++) { col[o * 3 + q] += color[q] * v; col[m * 3 + q] += color[q] * v; }
      });
    }
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) for (let j = ny - 1; j >= 0 && !solid[at(i, j, k)]; j--) sky[at(i, j, k)] = 1;
    const by = [1, -1, nx, -nx, nx * ny, -nx * ny], inner = f => { for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) f(at(i, j, k)); };
    for (let t = 0; t < 7; t++) inner(o => { if (!solid[o]) for (const d of by) if (sky[o + d] * .74 > sky[o]) sky[o] = sky[o + d] * .74; }); // daylight finds its way in
    let soft = col.slice(); // one bounce, spread out
    for (let t = 0; t < 4; t++) { const next = soft.slice(); inner(o => { if (solid[o]) return; for (let q = 0; q < 3; q++) { let s = soft[o * 3 + q], w = 1; for (const d of by) if (!solid[o + d]) { s += soft[(o + d) * 3 + q]; w++; } next[o * 3 + q] = s / w; } }); soft = next; }
    const S = L.skyLight, sun = rgb(L.sun[0]).map(v => sunToo ? v * L.sun[1] * .45 : 0), out = new Float32Array(n * 4);
    for (let o = 0; o < n; o++) { let sum = 0; for (let q = 0; q < 3; q++) { const v = col[o * 3 + q] * .6 + soft[o * 3 + q] * .58 + S[q] * S[3] * sky[o] + (sky[o] === 1 ? sun[q] : 0); out[o * 4 + q] = v; sum += v; } out[o * 4 + 3] = Math.min(1, .06 + sum * .16); }
    for (let t = 0; t < 2; t++) { const from = solid.slice(); inner(o => { if (!from[o]) return; let w = 0; const s = [0, 0, 0, 0]; for (const d of by) if (!from[o + d]) { w++; for (let q = 0; q < 4; q++) s[q] += out[(o + d) * 4 + q]; } if (w) { for (let q = 0; q < 4; q++) out[o * 4 + q] = s[q] / w; solid[o] = 0; } }); } // inside furniture
    return (map.light = { sunToo, nx, ny, nz, data: Uint16Array.from(out, T.DataUtils.toHalfFloat), min: [-hx, Y - .5, -hz] });
  }

  // ---- Surfaces ----
  const PLAIN = { iron: 1, bars: 1, tread: 1 }, SHINE = { sea: .38, ice: .12, checker: .32, bigtile: .28, lino: .34, court: .25, parquet: .45, iron: .45, tread: .4 }, BUMP = { powder: 1, sand: 1, sea: 2, cobble: 3, stone: 2, brick: 2, tiles: 3, planks: 1.2, climb: 4, stucco: 1, snow: 2 };
  function surface(paint, rnd, kind, base) {
    return paint(512, 512, (g, w) => {
      const dot = (n, a, lo, hi) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,248,235'},${rnd() * a})`; const s = lo + rnd() * (hi - lo); g.beginPath(); g.ellipse(rnd() * w, rnd() * w, s, s * (.4 + rnd() * .6), rnd() * 3, 0, 7); g.fill(); } };
      const tone = a => { const k = (rnd() - .5) * a; g.fillStyle = k < 0 ? `rgba(0,0,0,${-k})` : `rgba(255,245,225,${k})`; }, rows = (n, m, shift, gap, a, line = 'rgba(0,0,0,.45)') => { g.fillStyle = line; g.fillRect(0, 0, w, w); const h = w / n, l = w / m; for (let y = 0; y < n; y++) for (let x = -1; x < m; x++) { const X = x * l + (y % 2) * shift * l; g.fillStyle = base; g.fillRect(X + gap, y * h + gap, l - gap * 2, h - gap * 2); tone(a); g.fillRect(X + gap, y * h + gap, l - gap * 2, h - gap * 2); } };
      g.fillStyle = base; g.fillRect(0, 0, w, w);
      if (kind === 'cobble') { g.fillStyle = 'rgba(8,10,16,.42)'; g.fillRect(0, 0, w, w); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = (x + (y % 2) * .5) * 32 + 16, r = 14.5 + rnd() * 2; for (const o of [0, -w]) { g.fillStyle = base; g.beginPath(); g.ellipse(X + o, y * 32 + 16, r, r * .9, 0, 0, 7); g.fill(); } tone(.3); g.beginPath(); g.ellipse(X, y * 32 + 16, r, r * .9, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(230,240,255,.12)'; g.beginPath(); g.ellipse(X - 3, y * 32 + 12, 6, 4, 0, 0, 7); g.fill(); } for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(225,235,250,${rnd() * .22})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * w, 20 + rnd() * 50, 10 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); } }
      if (kind === 'stone') { rows(6, 4, .5, 2, .22, 'rgba(0,0,0,.4)'); dot(500, .06, 1, 6); }
      if (kind === 'brick') { rows(20, 6, .5, 2, .34, '#6d6258'); dot(300, .06, 1, 5); }
      if (kind === 'tiles') { rows(12, 10, .5, 2, .4, 'rgba(0,0,0,.6)'); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(230,238,250,.35)'; g.fillRect(rnd() * w, Math.floor(rnd() * 12) * w / 12, 20 + rnd() * 70, 12); } }
      if (kind === 'stucco') { dot(2600, .028, 1, 9); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(40,25,15,.07)'; g.fillRect(rnd() * w, 0, 4 + rnd() * 16, w * (.3 + rnd() * .7)); } g.fillStyle = 'rgba(120,70,45,.35)'; for (let i = 0; i < 5; i++) { const x = rnd() * w, y = rnd() * w; for (let j = 0; j < 7; j++) g.fillRect(x + (j % 3) * 22 + (j % 2) * 9, y + Math.floor(j / 3) * 11, 19, 8); } }
      if (kind === 'plaster') { dot(700, .03, 3, 30); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, w - 14, w, 14); }
      if (kind === 'dado') { dot(300, .035, 3, 26); const y = w * .68; g.fillStyle = 'rgba(238,232,215,.72)'; g.fillRect(0, 0, w, y); dot(160, .03, 3, 20); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, w, 5); g.fillStyle = 'rgba(20,16,12,.5)'; g.fillRect(0, w - 16, w, 16); }
      if (kind === 'planks') { for (let y = 0; y < 8; y++) { const h = w / 8; tone(.36); g.fillRect(0, y * h, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(20,8,0,${rnd() * .16})`; g.fillRect(rnd() * w - 60, y * h + rnd() * h, 60 + rnd() * 220, 1.5); } g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, y * h, w, 2); g.fillRect(rnd() * w, y * h, 2, h); } }
      if (kind === 'parquet') { for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) { const h = w / 16, X = (x + (y % 2) * .5) * 128; for (const o of [0, -w]) { g.fillStyle = base; g.fillRect(X + o, y * h, 127, h - 1); } tone(.28); g.fillRect(X, y * h, 127, h - 1); g.fillRect(X - w, y * h, 127, h - 1); g.fillStyle = 'rgba(20,8,0,.35)'; g.fillRect(X % w, y * h, 1.5, h); g.fillRect(0, y * h, w, 1.5); } }
      if (kind === 'bigtile') { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { tone(.12); g.fillRect(x * 128, y * 128, 128, 128); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x * 128, y * 128, 128, 2); g.fillRect(x * 128, y * 128, 2, 128); } dot(260, .04, 1, 8); }
      if (kind === 'checker') { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) { g.fillStyle = 'rgba(60,20,16,.72)'; g.fillRect(x * 128, y * 128, 128, 128); } g.strokeStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 24; i++) { g.beginPath(); g.moveTo(rnd() * w, rnd() * w); g.quadraticCurveTo(rnd() * w, rnd() * w, rnd() * w, rnd() * w); g.stroke(); } }
      if (kind === 'lino') { for (let i = 0; i < 5000; i++) { tone(.3); g.fillRect(rnd() * w, rnd() * w, 2 + rnd() * 3, 1 + rnd() * 2); } g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 2; i++) { g.fillRect(i * 256, 0, 2, w); g.fillRect(0, i * 256, w, 2); } for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 2; g.beginPath(); g.arc(rnd() * w, rnd() * w, 20 + rnd() * 60, 0, 1); g.stroke(); } }
      if (kind === 'ceiling') { for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { tone(.1); const s = w / 5; g.fillRect(x * s, y * s, s, s); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.strokeRect(x * s, y * s, s, s); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 24; i++) g.fillRect(x * s + 8 + rnd() * (s - 16), y * s + 8 + rnd() * (s - 16), 2, 2); } }
      if (kind === 'climb') { for (let i = 0; i < 26; i++) { tone(.36); g.beginPath(); const x = rnd() * w, y = rnd() * w; for (let j = 0; j < 3; j++) g.lineTo(x + (rnd() - .5) * 300, y + (rnd() - .5) * 300); g.fill(); } dot(700, .1, 1, 4); g.fillStyle = 'rgba(0,0,0,.4)'; for (let y = 32; y < w; y += 64) for (let x = 32; x < w; x += 64) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }
      if (kind === 'court') { for (let y = 0; y < 32; y++) { tone(.16); g.fillRect(0, y * 16, w, 16); g.fillStyle = 'rgba(30,12,0,.25)'; g.fillRect(0, y * 16, w, 1); } g.strokeStyle = 'rgba(240,240,235,.7)'; g.lineWidth = 4; g.strokeRect(60, 60, w - 120, w - 120); g.strokeStyle = 'rgba(40,90,170,.7)'; g.beginPath(); g.arc(w / 2, w / 2, 110, 0, 7); g.stroke(); }
      if (kind === 'curtain') for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(0,0,0,${.3 + .3 * Math.sin(x / 512 * Math.PI * 16)})`; g.fillRect(x, 0, 4, w); }
      if (kind === 'cloth') { for (let y = 0; y < w; y += 4) { g.fillStyle = `rgba(0,0,0,${(y / 4 % 2) * .12})`; g.fillRect(0, y, w, 4); } dot(200, .05, 2, 12); }
      if (kind === 'ice') { dot(120, .1, 10, 70); g.strokeStyle = 'rgba(240,250,255,.5)'; for (let i = 0; i < 22; i++) { g.lineWidth = .5 + rnd() * 2; g.beginPath(); let x = rnd() * w, y = rnd() * w; g.moveTo(x, y); for (let j = 0; j < 5; j++) g.lineTo(x += (rnd() - .5) * 120, y += (rnd() - .5) * 120); g.stroke(); } }
      if (kind === 'snow') dot(260, .07, 6, 46);
      if (kind === 'powder') { for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(${rnd() < .6 ? '70,100,150' : '255,255,255'},${rnd() * .035})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * w, 20 + rnd() * 70, 10 + rnd() * 26, rnd() * .6, 0, 7); g.fill(); } for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < .5 ? 'rgba(60,90,140,.12)' : 'rgba(255,255,255,.5)'; g.fillRect(rnd() * w, rnd() * w, 1.5, 1.5); } }
      if (kind === 'sand') { dot(240, .045, 10, 60); for (let i = 0; i < 230; i++) { const x = rnd() * w, y = rnd() * w, l = 14 + rnd() * 40; g.strokeStyle = rnd() < .5 ? 'rgba(80,55,25,.1)' : 'rgba(255,245,215,.14)'; g.lineWidth = 2 + rnd() * 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 5 - rnd() * 6, x + l, y + rnd() * 4); g.stroke(); } for (let i = 0; i < 5200; i++) { tone(.34); g.fillRect(rnd() * w, rnd() * w, 1.5, 1.5); } }
      if (kind === 'sea') { dot(90, .08, 20, 80); for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * w, l = 20 + rnd() * 60; g.strokeStyle = rnd() < .45 ? 'rgba(225,240,240,.16)' : 'rgba(0,15,30,.16)'; g.lineWidth = 1 + rnd() * 3; for (const o of [0, -w]) { g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + l / 2, y - 4 - rnd() * 8, x + o + l, y); g.stroke(); } } }
      if (kind === 'stripes') { for (let x = 0; x < 8; x += 2) { g.fillStyle = '#ece6d8'; g.fillRect(x * 64, 0, 64, w); } g.fillStyle = 'rgba(0,0,0,.22)'; for (let x = 0; x < 16; x++) g.fillRect(x * 32, 0, 1.5, w); dot(160, .04, 2, 14); }
      if (kind === 'bars') { g.clearRect(0, 0, w, w); for (let x = 0; x < 8; x++) g.fillRect(x * 64 + 24, 0, 15, w); g.fillRect(0, w - 70, w, 26); g.fillRect(0, 26, w, 26); }
      if (kind === 'iron') { dot(500, .05, 1, 12); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, w, 2); }
      if (kind === 'tread') for (let y = 0; y < w; y += 16) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, y, w, 7); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, y + 7, w, 2); }
      if (kind === 'glass') { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(80, 0); g.lineTo(200, 0); g.lineTo(60, w); g.lineTo(-60, w); g.fill(); }
    });
  }

  // ---- Furniture. Before turning it faces -z, its back is at +z. Finish: 0 dull, 1 shiny, 2 lit ----
  const B = (w, h, d) => new T.BoxGeometry(w, h, d);
  const b = (x, y, z, w, h, d, c, f = 0, r) => [B(w, h, d), [x, y, z], r, c, f], cy = (x, y, z, a, e, h, c, f = 0, r, n = 12) => [new T.CylinderGeometry(a, e, h, n), [x, y, z], r, c, f], ba = (x, y, z, s, c, f = 0, k = 1) => [new T.SphereGeometry(s, 10, 7).scale(1, k, 1), [x, y, z], 0, c, f];
  const X9 = [Math.PI / 2, 0, 0], Z9 = [0, 0, Math.PI / 2], WOOD = 0x8a5c36, DW = 0x55361f, IRON = 0x3a3f47, STEEL = 0x9aa3ad, WHITE = 0xe6e2d8, CLOTH = [0xc23b30, 0x3569a8, 0x2d8a6b, 0xd8a33a, 0x8a4fa0, 0xe6e2d8];
  const legs = (w, d, h, c, t = .05, f = 0) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, k]) => b(i * w, h / 2, k * d, t, h, t, c, f)), many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flatMap(v => !v.length || Array.isArray(v[0]) ? v : [v]); // f gives one part or a list
  const wheel = (x, y, z, r, w = .2) => [cy(x, y, z, r, r, w, 0x17181b, 0, X9, 16), cy(x, y, z, r * .55, r * .55, w + .02, STEEL, 1, X9, 10)];
  const bike = c => [...[-.52, .52].flatMap(x => [[new T.TorusGeometry(.33, .03, 6, 20), [x, .36, 0], 0, 0x1b1c20, 0], cy(x, .36, 0, .05, .05, .09, STEEL, 1, X9, 8), ...many(4, i => b(x, .36, 0, .012, .62, .012, STEEL, 1, [0, 0, i * Math.PI / 4]))]), b(-.02, .72, 0, .6, .045, .045, c, 1, [0, 0, .12]), b(.12, .52, 0, .62, .05, .05, c, 1, [0, 0, .72]), b(-.2, .56, 0, .05, .5, .05, c, 1, [0, 0, .2]), b(-.32, .4, 0, .44, .035, .035, c, 1, [0, 0, .06]), b(-.38, .56, 0, .46, .03, .03, c, 1, [0, 0, -.9]), b(.42, .62, 0, .05, .62, .05, c, 1, [0, 0, .28]), b(-.26, .86, 0, .26, .05, .13, 0x17181b), cy(.34, .94, 0, .018, .018, .5, 0x17181b, 1, X9, 6), cy(-.12, .33, .04, .09, .09, .02, STEEL, 1, X9)];
  const sheet = (rnd, n) => many(n, i => b((i + .5) / n * 1.7 - .85, .95 + rnd() * .06, 0, 1.4 / n, .75, .5, 0));
  const beech = (h, rnd, n, seg) => { // bare in winter: a smooth grey trunk, branches, twigs
    const G = 0x8f8a80, UP = new T.Vector3(0, 1, 0), stick = (d, l, x, y, z, a, e, c) => { const r = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP, d)); return [new T.CylinderGeometry(a, e, l, seg, 1, true), [x + d.x * l / 2, y + d.y * l / 2, z + d.z * l / 2], [r.x, r.y, r.z], c, 0]; };
    const out = [cy(0, h * .24, 0, .2, .3, h * .5, G, 0, 0, seg + 4), cy(.05, h * .7, 0, .05, .2, h * .46, G, 0, [0, 0, -.03], seg + 3), cy(0, .08, 0, .34, .55, .2, 0xe4ebf2, 0, 0, seg + 4)];
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + h, y = h * (.4 + i * .5 / n), l = h * (.29 - i * .13 / n), up = .5 + rnd() * .35, d = new T.Vector3(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)); out.push(stick(d, l, 0, y, 0, .015, .065, i % 3 ? G : 0x7a746a));
      for (const s of [-1, 1]) out.push(stick(new T.Vector3(d.x - s * d.z * .8, d.y + .35, d.z + s * d.x * .8).normalize(), l * .5, d.x * l * .55, y + d.y * l * .55, d.z * l * .55, .006, .03, 0x7a746a));
    }
    return out;
  };
  const PROPS = {
    car: (c, r) => [b(0, .55, 0, 4.1, .5, 1.7, c, 1), b(-.05, .98, 0, 2.3, .5, 1.5, 0x141b26, 1), b(-.05, 1.25, 0, 1.9, .1, 1.45, c, 1), b(0, 1.33, 0, 1.8, .1, 1.4, 0xe8eef8), b(1.5, .83, 0, .9, .07, 1.5, 0xe8eef8), ...[-1.3, 1.3].flatMap(x => [-.75, .75].flatMap(z => wheel(x, .34, z, .34))), b(2.06, .6, .55, .04, .16, .34, 0xfff2c8, 2), b(2.06, .6, -.55, .04, .16, .34, 0xfff2c8, 2), b(-2.06, .62, .6, .04, .14, .3, 0xb01414, 2), b(-2.06, .62, -.6, .04, .14, .3, 0xb01414, 2), b(2.08, .36, 0, .1, .16, 1.6, IRON), b(-2.08, .36, 0, .1, .16, 1.6, IRON)],
    van: c => [b(-.4, 1.25, 0, 4.1, 1.8, 1.95, c, 1), b(2.05, .85, 0, .8, .9, 1.9, c, 1), b(1.75, 1.6, 0, .5, .7, 1.8, 0x141b26, 1), b(-.4, 2.18, 0, 4, .08, 1.9, 0xe8eef8), ...[-1.6, 1.6].flatMap(x => [-.85, .85].flatMap(z => wheel(x, .38, z, .38))), b(2.46, .8, .6, .04, .2, .3, 0xfff2c8, 2), b(2.46, .8, -.6, .04, .2, .3, 0xfff2c8, 2), b(-.4, 1.3, -.98, 2.6, .5, .02, 0xa8322c), b(-.4, 1.3, .98, 2.6, .5, .02, 0xa8322c)],
    post: () => [cy(0, .25, 0, .12, .2, .5, IRON, 1), cy(0, 2.3, 0, .055, .08, 4.4, IRON, 1), b(0, 4.45, 0, .5, .05, .5, IRON, 1), cy(0, 4.72, 0, .17, .12, .42, 0xffc070, 2, 0, 6), cy(0, 5, 0, .02, .28, .2, IRON, 1, 0, 6), cy(0, 3.6, 0, .2, .2, .12, 0x2b5a45), ba(.17, 3.6, 0, .07, 0xc0302a)],
    bench: () => [...many(3, i => b(0, .45, -.16 + i * .16, 1.8, .05, .13, WOOD)), ...[-.7, .7].flatMap(x => [b(x, .22, 0, .07, .44, .44, IRON, 1)])],
    stall: (c, r) => [b(0, .5, 0, 3, 1, 1.2, DW), b(0, 1.02, 0, 3.1, .06, 1.3, WOOD), ...[[-1.45, .5], [1.45, .5], [-1.45, -.5], [1.45, -.5]].map(([x, z]) => b(x, 1.6, z, .07, 1.9, .07, WOOD)), b(0, 1.8, .52, 3, 1.5, .06, DW), ...many(6, i => b(-1.3 + i * .52, 2.6, -.1, .52, .06, 1.6, i % 2 ? WHITE : c, 0, [-.18, 0, 0])), ...many(9, i => ba(-1.2 + i * .3, 1.13, -.2 + (i % 3) * .17, .1, [0xc0302a, 0xd8a33a, 0x2d8a6b][i % 3], 1)), ...many(8, i => b(-1.3 + i * .37, 2.42, -.85, .07, .07, .07, [0xffc070, 0xff5040, 0x60ff90][i % 3], 2))],
    fountain: () => [cy(0, .28, 0, 1.7, 1.85, .56, 0x9a948a, 0, 0, 8), cy(0, .57, 0, 1.45, 1.45, .06, 0x9cc4dc, 1, 0, 8), cy(0, 1.1, 0, .2, .32, 1.1, 0x9a948a), cy(0, 1.62, 0, .75, .3, .2, 0x9a948a), cy(0, 1.74, 0, .68, .68, .05, 0xdce8f4, 0), ba(0, 2.02, 0, .26, 0xdce8f4), ...many(9, i => cy(Math.cos(i * .7) * .7, 1.35, Math.sin(i * .7) * .7, .05, .005, .5, 0xcfe6f6, 1, 0, 5))],
    tree: (h = 6, rnd) => [cy(0, h * .1, 0, h * .03, h * .04, h * .2, DW), ...many(5, i => cy(rnd() * .06, h * (.24 + i * .16), 0, h * .02 * (5 - i) * .3, h * (.21 - i * .034), h * .22, i % 2 ? 0x1f5136 : 0x276243, 0, [(rnd() - .5) * .12, i, 0], 9)), ...many(26, i => { const y = .18 + rnd() * .66, a = i * 2.4, q = h * (.215 - y * .2); return [ba(Math.cos(a) * q, h * y, Math.sin(a) * q, h * .012 + .015, [0xffb040, 0xff4a3a, 0x66b8ff, 0xffe9a0][i % 4], 2)]; }), b(0, h * .97, 0, h * .05, h * .05, h * .02, 0xffd860, 2, [0, 0, .6])],
    bin: () => [cy(0, .44, 0, .28, .24, .86, 0x35503f, 1), cy(0, .9, 0, .3, .3, .06, IRON, 1), b(.06, .97, 0, .3, .12, .24, 0xc8a070, 0, [.3, .4, .2])],
    table: () => [cy(0, .74, 0, .5, .5, .05, WOOD), cy(0, .37, 0, .04, .04, .72, IRON, 1), cy(0, .02, 0, .26, .3, .04, IRON, 1), cy(.15, .81, .1, .05, .04, .1, WHITE, 1), cy(-.2, .84, -.1, .035, .035, .17, 0x3a6b3a, 1)],
    bar: () => [b(0, .5, 0, 3.9, 1, .7, DW), b(0, 1.07, 0, 4, .07, .85, 0x3a2a20, 1), ...many(5, i => b(-1.55 + i * .78, .5, -.36, .6, .75, .03, WOOD)), ...many(7, i => cy(-1.6 + i * .5, 1.24, .15 * (i % 3 - 1), .045, .05, .28, [0x3a6b3a, 0xa8602c, 0xd8d8d0][i % 3], 1)), b(1.2, 1.32, .1, .6, .45, .4, STEEL, 1)],
    shelf: (c = WOOD, rnd) => [b(0, 1.05, .22, 2, 2.1, .05, c), b(-.98, 1.05, 0, .05, 2.1, .5, c), b(.98, 1.05, 0, .05, 2.1, .5, c), ...many(5, i => b(0, .06 + i * .5, 0, 1.95, .05, .48, c)), ...many(4, i => many(6, j => rnd() < .15 ? [] : [b(-.8 + j * .32, .09 + i * .5 + .15 + rnd() * .03, -.02, .2 + rnd() * .1, .24 + rnd() * .1, .3, CLOTH[Math.floor(rnd() * 6)])]))],
    bed: () => [b(0, .2, 0, 1.6, .3, 2, DW), b(0, .42, 0, 1.5, .2, 1.9, WHITE), b(0, .47, -.25, 1.56, .16, 1.5, 0xa8322c), b(0, .56, .75, 1.1, .1, .35, WHITE), b(0, .55, .98, 1.6, .8, .06, DW)],
    sofa: () => [b(0, .25, 0, 2, .4, .84, 0x2f5a58), b(0, .7, .3, 2, .55, .24, 0x2f5a58), b(-.93, .45, 0, .16, .5, .84, 0x274c4a), b(.93, .45, 0, .16, .5, .84, 0x274c4a), b(-.42, .49, -.06, .78, .1, .66, 0x3a6d6a), b(.42, .49, -.06, .78, .1, .66, 0x3a6d6a), b(-.6, .7, .1, .36, .34, .12, 0xd8a33a, 0, [-.3, 0, .2])],
    wardrobe: () => [b(0, 1.1, 0, 1.6, 2.2, .58, DW), b(-.39, 1.1, -.3, .72, 2, .03, WOOD), b(.39, 1.1, -.3, .72, 2, .03, WOOD), ba(-.08, 1.1, -.34, .03, 0xd8a33a, 1), ba(.08, 1.1, -.34, .03, 0xd8a33a, 1)],
    rack: (c = 0x3569a8, rnd) => [...[-.85, .85].flatMap(x => [b(x, .68, 0, .04, 1.36, .04, STEEL, 1), b(x, .03, 0, .05, .05, .66, STEEL, 1)]), cy(0, 1.34, 0, .02, .02, 1.75, STEEL, 1, Z9, 6), ...many(11, i => b(-.75 + i * .15, .9 + rnd() * .04, 0, .09, .74, .46, i % 3 === 2 ? WHITE : i % 4 === 1 ? 0x2a2d33 : c, 0, [0, (rnd() - .5) * .3, 0]))],
    bike, bikehang: bike,
    stand: (c = 0xb98a4e, rnd) => [b(0, .4, 0, 2.3, .74, .9, 0x3a3f47), b(0, .84, 0, 2.4, .1, 1, WOOD), ...many(8, i => b(-.95 + (i % 4) * .62, .97 + rnd() * .04, i < 4 ? -.22 : .22, .46, .16, .32, CLOTH[Math.floor(rnd() * 6)]))],
    checkout: () => [b(0, .5, 0, 2.2, 1, .7, 0xd2d4d6, 1), b(0, 1.02, 0, 2.3, .06, .8, 0x2a2d33, 1), b(0, .5, -.37, 2.1, .1, .02, 0xff5a3c, 2), b(.5, 1.25, .05, .42, .3, .05, 0x17181b, 1, [-.25, 0, 0]), b(.5, 1.25, .02, .36, .24, .03, 0x5ab4ff, 2, [-.25, 0, 0])],
    rock: (c, rnd) => { const g = new T.DodecahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .16 * Math.sin(p.getX(i) * 5 + p.getY(i) * 7) * Math.cos(p.getZ(i) * 6); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return [[g.clone().scale(1.65, 1.1, 1.25), [0, .5, 0], 0, 0x8d8578, 0], [g.clone().scale(1, .9, .8), [-.05, 1.25, 0], [0, 1, 0], 0x9c9486, 0], ...many(14, i => ba(Math.cos(i * 2.3) * 1.5, .3 + (i % 5) * .22, Math.sin(i * 2.3) * 1.12, .1, CLOTH[i % 5], 0))]; },
    planter: (c, rnd) => [b(0, .32, 0, 2, .64, .8, 0x6e6a64), b(0, .65, 0, 1.86, .06, .66, 0x3a2a1c), ...many(9, i => ba(-.8 + i * .2, .8 + rnd() * .12, (rnd() - .5) * .3, .2 + rnd() * .07, i % 3 ? 0x2f6b42 : 0x3f7d3a)), ...many(5, i => ba(-.7 + i * .35, 1, -.1, .07, 0xc0302a))],
    pallet: (c, rnd) => [...legs(1.15, .5, 3, 0x2f5f9e, .08, 1), ...[.12, 1.1, 2.1].flatMap(y => [b(0, y, .5, 2.3, .1, .06, 0xd86a2a, 1), b(0, y, -.5, 2.3, .1, .06, 0xd86a2a, 1), b(0, y + .07, 0, 2.2, .04, 1, WOOD), ...many(3, j => rnd() < .12 ? [] : [b(-.72 + j * .72, y + .45, 0, .62, .64 + rnd() * .1, .8, 0xb08a58), b(-.72 + j * .72, y + .45, -.405, .1, .66, .01, 0xd8c890)])])],
    crate: () => [b(0, .55, 0, 1.12, 1.1, 1.12, 0xb08a58), ...[-.5, .5].flatMap(x => [b(x, .55, -.57, .12, 1.12, .04, WOOD), b(x, .55, .57, .12, 1.12, .04, WOOD)]), b(0, 1.12, 0, .16, .02, 1.14, 0xc0302a), b(0, .55, -.57, .7, .3, .02, WHITE)],
    kiosk: c => [cy(0, .5, 0, 1.4, 1.4, 1, c, 0, Math.PI / 8 && [0, Math.PI / 8, 0], 8), cy(0, 1.03, 0, 1.5, 1.5, .07, WOOD, 0, [0, Math.PI / 8, 0], 8), cy(0, 1.7, 0, .55, .55, 1.4, WHITE, 0, 0, 8), cy(0, 2.55, 0, .5, 1.75, .4, c, 0, [0, Math.PI / 8, 0], 8), ...many(8, i => b(Math.cos(i * .785) * 1.6, 2.32, Math.sin(i * .785) * 1.6, .1, .1, .1, 0xffc070, 2)), ...many(6, i => cy(Math.cos(i) * 1.15, 1.17, Math.sin(i) * 1.15, .05, .04, .2, WHITE, 1))],
    desk: () => [b(0, .74, 0, 1.25, .05, .52, 0xc09a62), b(0, .6, .02, 1.1, .12, .42, 0x8fa0a8), ...legs(.56, .22, .72, 0x3f6f9c, .04, 1), b(0, .44, .62, .4, .04, .38, 0xc09a62), b(0, .7, .8, .4, .28, .03, 0xc09a62), b(-.17, .3, .7, .03, .6, .3, 0x3f6f9c, 1), b(.17, .3, .7, .03, .6, .3, 0x3f6f9c, 1)],
    teacher: () => [b(0, .75, 0, 1.8, .06, .8, WOOD), b(0, .4, -.34, 1.7, .66, .04, DW), b(-.65, .38, .05, .45, .7, .64, DW), b(.65, .38, .05, .45, .7, .64, DW), b(.3, .8, 0, .34, .04, .24, 0xa8322c), b(.3, .84, .01, .32, .04, .22, 0x3569a8), b(-.4, .95, 0, .5, .32, .04, 0x17181b, 1), ba(-.75, .85, .2, .05, 0xc0302a, 1)],
    lockers: (c = 0x34609a) => [b(0, 1, .02, 3, 2, .46, c, 1), ...many(6, i => [b(-1.25 + i * .5, 1.02, -.22, .45, 1.86, .03, c, 1), ...[1.66, 1.72, 1.78].map(y => b(-1.25 + i * .5, y, -.24, .24, .02, .02, 0x14181f)), b(-1.09 + i * .5, 1, -.25, .04, .12, .03, STEEL, 1)])],
    canteen: () => [b(0, .74, 0, 3, .05, .8, 0xb8c4c0, 1), ...legs(1.3, .3, .72, STEEL, .05, 1), ...[-.62, .62].flatMap(z => [b(0, .44, z, 2.9, .05, .26, 0xc98a3a), b(-1, .22, z, .05, .44, .2, STEEL, 1), b(1, .22, z, .05, .44, .2, STEEL, 1)]), b(-.7, .78, .1, .42, .03, .3, 0xc0302a), cy(.5, .79, -.1, .12, .1, .04, WHITE, 1)],
    mats: c => [b(0, .22, 0, 2.4, .42, 1.4, c), b(.03, .66, .02, 2.34, .42, 1.36, c), ...[-.7, .7].map(x => b(x, .44, 0, .1, .9, 1.42, WHITE)), b(0, .44, 0, 2.42, .03, 1.42, 0x1b1c20)],
    vending: c => [b(0, .97, .02, 1, 1.94, .76, c, 1), b(-.12, 1.15, -.37, .66, 1.25, .03, 0xcfe6ff, 2), ...many(4, i => many(4, j => b(-.36 + j * .16, .75 + i * .29, -.4, .1, .17, .03, CLOTH[(i + j) % 5]))), b(.36, 1.2, -.38, .16, .5, .03, 0x17181b, 1), b(-.1, .32, -.38, .6, .18, .03, 0x17181b)],
    piano: () => [b(0, .62, .1, 1.5, 1.24, .5, 0x1c1512, 1), b(0, .7, -.22, 1.46, .1, .26, 0x1c1512, 1), b(0, .765, -.24, 1.36, .03, .18, WHITE, 1), ...many(12, i => b(-.6 + i * .11, .79, -.2, .04, .03, .1, 0x111111)), b(-.68, .33, -.3, .08, .66, .08, 0x1c1512), b(.68, .33, -.3, .08, .66, .08, 0x1c1512)],
    globe: () => [cy(0, .3, 0, .03, .2, .6, WOOD), ba(0, .8, 0, .22, 0x3a78b0, 1), ba(.06, .86, -.05, .19, 0x5a9a50), cy(0, .8, 0, .25, .25, .015, 0xd8a33a, 1, [.4, 0, 0], 20)],
    gable: c => { const g = new T.CylinderGeometry(1, 1, c[1], 3).rotateX(-Math.PI / 2).scale(c[0] / 1.732, 2, 1).toNonIndexed(); g.computeVertexNormals(); return [[g, [0, 1, 0], 0, 0x6e3a2c, 0], b(c[0] * .25, 1.62, 0, c[0] * .5, .12, c[1] * .96, 0xdfe8f4, 0, [0, 0, -Math.atan2(3, c[0] / 2)]), b(-c[0] * .25, 1.62, 0, c[0] * .5, .12, c[1] * .96, 0xdfe8f4, 0, [0, 0, Math.atan2(3, c[0] / 2)]), b(c[0] * .22, 2.4, c[1] * .2, .9, 2.2, .9, 0x7a4a38), b(c[0] * .22, 3.55, c[1] * .2, 1.05, .14, 1.05, 0xdfe8f4)]; },
    holds: (h, rnd) => many(54, i => ba((rnd() - .5) * 7.6, .15 + rnd() * h, 4.04, .07 + rnd() * .1, CLOTH[i % 5], 0, .8)),
    holdsThin: (h, rnd) => many(20, i => ba((rnd() - .5) * 1.25, .1 + rnd() * h, 4.03, .06 + rnd() * .07, CLOTH[i % 5], 0, .8)),
    skis: (c, rnd) => [b(0, 1.2, .3, 2.6, 2.4, .05, 0x3a3f47), b(0, .35, .15, 2.6, .06, .3, WOOD), b(0, 1.7, .2, 2.6, .05, .1, STEEL, 1), ...many(12, i => [b(-1.18 + i * .215, 1.25, .16, .08, 1.7 + rnd() * .25, .025, CLOTH[Math.floor(rnd() * 6)], 1, [-.06, 0, 0])])],
    mannequin: c => [cy(0, .03, 0, .3, .3, .05, 0x2a2d33, 1), cy(-.09, .48, 0, .08, .06, .85, 0x2a2d33), cy(.09, .48, 0, .08, .06, .85, 0x2a2d33), cy(0, 1.18, 0, .23, .19, .62, c), cy(-.29, 1.17, 0, .07, .06, .6, c, 0, [0, 0, -.16]), cy(.29, 1.17, 0, .07, .06, .6, c, 0, [0, 0, .16]), cy(0, 1.52, 0, .06, .07, .12, WHITE), ba(0, 1.68, 0, .12, WHITE, 1, 1.25), cy(0, 1.78, 0, .1, .13, .13, 0xc0302a), ba(0, 1.87, 0, .05, WHITE)],
    tent: c => { const g = new T.CylinderGeometry(1, 1, 2.4, 3).rotateX(-Math.PI / 2).scale(1.3, 1, 1).toNonIndexed(); g.computeVertexNormals(); return [[g, [0, .52, 0], 0, c, 0], b(0, .02, 0, 2.8, .04, 3, 0x2a3a2c), b(0, .5, -1.21, .5, .95, .02, 0x17181b), b(1, .2, -1.6, .5, .3, .4, 0x3569a8)]; },
    hoop: () => [b(0, .55, 0, 1.6, 1, .05, WHITE, 1), b(0, .4, -.03, .55, .42, .01, 0xc0302a), [new T.TorusGeometry(.24, .02, 6, 18), [0, .1, -.3], X9, 0xe0602a, 1], cy(0, -.12, -.3, .22, .13, .4, 0xf0f0f0, 0, 0, 8), b(0, .3, .2, .1, .1, .4, IRON, 1)],
    snowman: () => [ba(0, .45, 0, .52, 0xeaf1fa), ba(0, 1.12, 0, .37, 0xeaf1fa), ba(.03, 1.64, 0, .25, 0xeaf1fa), cy(.03, 1.65, -.32, .005, .04, .24, 0xe07a2a, 0, [Math.PI / 2, 0, 0], 6), ba(-.06, 1.72, -.22, .03, 0x111111), ba(.12, 1.72, -.22, .03, 0x111111), cy(.03, 1.9, 0, .17, .17, .24, 0x1b1c20), cy(.03, 1.8, 0, .28, .28, .03, 0x1b1c20), b(-.55, 1.2, 0, .6, .03, .03, DW, 0, [0, 0, -.5]), b(.55, 1.2, 0, .6, .03, .03, DW, 0, [0, 0, .5]), cy(.02, 1.42, 0, .25, .27, .1, 0xc0302a)],
    trophies: () => [b(0, .5, .1, 2, 1, .4, DW), b(0, 1.45, .28, 2, .9, .04, DW), ...many(6, i => [cy(-.8 + i * .32, 1.04, .08, .07, .08, .08, 0x1b1c20), cy(-.8 + i * .32, 1.14, .08, .015, .03, .14, 0xe0b040, 1), cy(-.8 + i * .32, 1.29, .08, .09, .03, .18 + (i % 3) * .05, i % 2 ? 0xe0b040 : 0xc8ccd2, 1)])],
    board: () => [b(0, .65, 0, 3.6, 1.3, .06, DW), b(0, .65, -.035, 3.4, 1.12, .02, 0x20463a), b(0, .02, -.08, 3.4, .04, .12, WOOD), ...many(9, i => b(-1.35 + i * .3, .9 - (i % 2) * .05, -.048, .2, .025, .005, 0xdfe6e0)), ...many(6, i => b(-1.2 + i * .34, .55, -.048, .24, .02, .005, 0xdfe6e0)), ...many(3, i => b(.6 + i * .3, .35, -.048, .03, .3, .005, 0xe8c860, 0, [0, 0, i]))],
    workbench: (c, rnd) => [b(0, .92, 0, 2.4, .07, .8, WOOD), ...legs(1.1, .32, .9, IRON, .08, 1), b(0, .3, 0, 2.2, .04, .7, IRON, 1), b(0, 1.4, .38, 2.3, .8, .04, 0x4c6a5c), ...many(7, i => b(-.95 + i * .3, 1.35 + rnd() * .15, .34, .05, .3 + rnd() * .2, .03, i % 2 ? STEEL : 0xc0702a, 1, [0, 0, (rnd() - .5) * .4])), b(-.7, 1.04, 0, .34, .18, .26, 0x9a3028, 1), cy(-.1, 1.02, .05, .13, .13, .14, STEEL, 1), b(.45, 1.01, -.05, .5, .12, .16, 0x3569a8, 1, [0, .4, 0]), ba(.95, 1.07, .1, .13, 0xe0b040, 1), b(.3, 1.85, .2, .9, .05, .14, 0xdff0ff, 2), b(-.8, .42, 0, .5, .24, .5, 0xb08a58)],
    drum: c => [cy(0, .47, 0, .32, .32, .92, c, 1, 0, 16), ...[.05, .33, .63, .92].map(y => cy(0, y, 0, .335, .335, .035, IRON, 1, 0, 16)), cy(.14, .95, .06, .05, .05, .04, STEEL, 1), b(0, .48, -.322, .26, .2, .01, 0xe0b040)],
    console: (c, rnd) => [b(0, .4, .05, 2.8, .8, .7, 0x3a4350, 1), b(0, .9, -.08, 2.8, .08, .62, 0x59636f, 1, [.35, 0, 0]), b(0, 1.35, .3, 2.7, .75, .1, 0x1b1e25, 1), ...many(3, i => b(-.88 + i * .88, 1.37, .24, .78, .58, .02, [0x2f9fd0, 0xd08020, 0x2f9fd0][i], 2)), ...many(3, i => many(5, j => b(-1.18 + i * .88 + j * .14, 1.2 + rnd() * .3, .225, .07, .03, .01, 0x0a1420))), ...many(16, i => b(-1.25 + (i % 8) * .35, .97 + (i < 8 ? .06 : -.05), i < 8 ? .06 : -.24, .1, .05, .08, [0xff5a3c, 0x55ff90, 0xffc070, WHITE][i * 3 % 4], i % 3 ? 1 : 2, [.35, 0, 0]))],
    reel: () => [cy(0, .05, 0, .7, .7, .1, WOOD, 0, 0, 18), cy(0, .75, 0, .7, .7, .1, WOOD, 0, 0, 18), cy(0, .4, 0, .42, .42, .6, 0x1b1c20, 0, 0, 16), ...many(5, i => [new T.TorusGeometry(.44, .05, 6, 18), [0, .18 + i * .11, 0], X9, i % 2 ? 0x2d8a6b : 0x23664f]), cy(0, .81, 0, .1, .1, .04, IRON, 1)],
    umbrella: (c, rnd) => [cy(0, 1.2, 0, .03, .035, 2.4, WHITE, 1, 0, 6), cy(0, .04, 0, .22, .26, .08, 0x9a948a, 0, 0, 10), ...(c === 2 ? [cy(0, 1.85, 0, .05, .13, 1.1, 0x2f6fa8, 0, 0, 8), cy(0, 1.6, 0, .125, .125, .05, WHITE, 0, 0, 8)] : many(8, i => { const g = new T.CylinderGeometry(.04, 1.35, .42, 1, 1, true, i * Math.PI / 4, Math.PI / 4).toNonIndexed(), P = g.attributes.position.array, k = P.length, q = new Float32Array(k * 2); q.set(P); for (let j = 0; j < k; j += 9) for (let v = 0; v < 3; v++) q.set(P.slice(j + (2 - v) * 3, j + (2 - v) * 3 + 3), k + j + v * 3); const n = new T.BufferGeometry(); n.setAttribute('position', new T.BufferAttribute(q, 3)); n.setAttribute('uv', new T.BufferAttribute(new Float32Array(q.length / 3 * 2), 2)); n.computeVertexNormals(); return [n, [0, 2.32, 0], 0, i % 2 ? WHITE : c ? 0x2f6fa8 : 0xc8452f, 0]; })), ba(0, c === 2 ? 2.45 : 2.56, 0, .05, WHITE, 1)],
    lounger: c => [b(0, .3, -.2, .62, .05, 1.4, c), b(0, .46, .72, .62, .05, .62, c, 0, [-.6, 0, 0]), ...[-.3, .3].flatMap(x => [b(x, .15, -.75, .04, .3, .04, WHITE, 1), b(x, .15, .45, .04, .3, .04, WHITE, 1), b(x, .27, -.15, .04, .05, 1.6, WHITE, 1)])],
    cabin: i => { const c = [0x3f86b8, 0xc8553f, 0x4d9a78][i]; return [b(0, 1.05, 0, 1.9, 2.1, 1.9, WHITE), ...many(5, k => [b(-.76 + k * .38, 1.05, -.96, .19, 2.06, .02, c), b(-.76 + k * .38, 1.05, .96, .19, 2.06, .02, c), b(-.96, 1.05, -.76 + k * .38, .02, 2.06, .19, c), b(.96, 1.05, -.76 + k * .38, .02, 2.06, .19, c)]), b(0, .95, -.985, .8, 1.8, .02, DW), ba(.28, .95, -1, .035, 0xd8a33a, 1), b(-.52, 2.32, 0, 1.2, .07, 2.2, c, 0, [0, 0, .42]), b(.52, 2.32, 0, 1.2, .07, 2.2, c, 0, [0, 0, -.42]), b(0, 2.24, 0, 1.2, .34, 1.86, WHITE)]; },
    tower: () => [...legs(.85, .85, 2.1, WHITE, .1), ...[-.85, .85].flatMap(z => [b(0, 1.1, z, 2.2, .07, .05, WHITE, 0, [0, 0, .85]), b(0, 1.1, z, 2.2, .07, .05, WHITE, 0, [0, 0, -.85])]), b(0, 2.13, 0, 2, .14, 2, 0xc0302a), b(0, 2.8, .92, 2, 1.2, .08, 0xc0302a), b(0, 2.9, .87, .24, .8, .02, WHITE), b(0, 2.9, .87, .8, .24, .02, WHITE), b(0, 2.5, .3, .7, .08, .6, WOOD), b(0, 2.35, .3, .6, .3, .5, WHITE), ...many(7, i => b(0, .25 + i * .29, -.98, .5, .04, .06, WOOD)), cy(.9, 3.9, .9, .025, .025, 1.6, WHITE, 1, 0, 6), b(.55, 4.5, .9, .7, .4, .02, 0xe8b830), [new T.TorusGeometry(.26, .07, 8, 18), [-.7, 1.3, -.98], 0, 0xe8762a, 0]],
    pedalo: c => [...[-.6, .6].flatMap(x => [b(x, .28, 0, .42, .4, 2.4, c, 1), b(x, .36, -1.28, .38, .3, .4, c, 1, [.5, 0, 0])]), b(0, .52, .1, 1.5, .08, 1.9, WHITE, 1), ...[-.36, .36].flatMap(x => [b(x, .68, .35, .5, .12, .5, c, 1), b(x, .9, .62, .5, .5, .1, c, 1, [-.2, 0, 0])]), cy(0, .8, -.35, .02, .02, .5, STEEL, 1), cy(0, .4, .95, .32, .32, .5, 0x2a2d33, 0, Z9, 8)],
    boat: () => [...[-.5, .5].flatMap(z => [b(0, .3, z, 3.6, .36, .34, 0xc8302a, 1), b(1.95, .4, z, .6, .3, .28, 0xc8302a, 1, [0, 0, .4]), b(-1.95, .4, z, .6, .3, .28, 0xc8302a, 1, [0, 0, -.4]), b(0, .3, z * 1.36, 2.4, .12, .01, WHITE)]), b(0, .52, 0, 1.5, .07, 1.1, WOOD), b(.2, .72, 0, .4, .05, 1, WHITE), b(.2, .62, 0, .08, .2, .9, WHITE), cy(-.2, .76, .7, .025, .025, 2.6, WOOD, 0, [0, 0, 1.3], 6), cy(-.2, .76, -.7, .025, .025, 2.6, WOOD, 0, [0, 0, 1.3], 6), [new T.TorusGeometry(.26, .07, 8, 18), [-.9, .62, 0], X9, WHITE, 0]],
    castle: () => { const S = 0xd9bf8e, D = 0xb89a68, turret = (x, y, z, r, h) => [cy(x, y + h / 2, z, r * .9, r, h, S, 0, 0, 12), ...many(7, i => b(x + Math.cos(i * .9) * r * .78, y + h + .05, z + Math.sin(i * .9) * r * .78, .1, .12, .1, S)), b(x, y + h * .6, z - r * .93, .07, .18, .04, 0x6e5838)]; return [cy(0, .1, 0, 1.3, 1.6, .25, D, 0, 0, 16), b(0, .5, 0, 1.9, .75, 1.9, S), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([i, k]) => turret(i * .98, 0, k * .98, .34, 1.15)), ...many(7, i => [b(-.72 + i * .24, .94, -.9, .13, .14, .12, S), b(-.72 + i * .24, .94, .9, .13, .14, .12, S)]), ...turret(0, .8, 0, .62, .9), cy(0, 2.02, 0, .04, .42, .6, D, 0, 0, 12), b(0, .34, -.97, .4, .55, .03, 0x6e5838), cy(0, 2.5, 0, .012, .012, .5, WOOD), b(.13, 2.65, 0, .26, .16, .01, 0xc0302a)]; },
    palm: () => [...many(6, i => cy(Math.sin(i * .5) * .18, .5 + i, 0, .13, .17, 1.05, i % 2 ? 0x8a6c4a : 0x7a5d3e, 0, 0, 8)), ...many(11, i => { const a = i * .571, k = Math.cos(a), s = Math.sin(a); return [b(k * .75 + .1, 6.35, s * .75, 1.6, .05, .36, 0x4c7d43, 0, [0, -a, .25]), b(k * 1.95 + .1, 6.12, s * 1.95, 1.2, .04, .28, 0x3f6d3a, 0, [0, -a, -.65])]; })],
    lighthouse: () => [cy(0, 1.5, 0, 5, 5.4, 3, 0xd8cfc0, 0, 0, 12), cy(0, 15, 0, 2, 3, 26, 0xf0ece2, 0, 0, 18), cy(0, 28.3, 0, 2.8, 2.6, .6, 0x3a3f47, 0, 0, 18), cy(0, 30, 0, 1.4, 1.4, 3, 0xfff0b0, 2, 0, 12), cy(0, 32.2, 0, .2, 1.9, 1.6, 0xa83428, 0, 0, 12)],
    buoy: () => [ba(0, 0, 0, .35, 0xe8762a, 1)],
    beech: (h, rnd) => beech(h, rnd, 13, 5), beechfar: (h, rnd) => beech(h, rnd, 9, 3),
    fir: (h, rnd) => [cy(0, h * .08, 0, h * .025, h * .035, h * .16, 0x4c3828, 0, 0, 7), ...many(6, i => { const r = h * (.2 - i * .028), y = h * (.2 + i * .135); return [cy(0, y, 0, r * .3, r, h * .2, i % 2 ? 0x24493a : 0x2c5644, 0, [(rnd() - .5) * .08, i, 0], 9), cy(0, y + h * .035, 0, r * .28, r * .8, h * .135, 0xdfe8f0, 0, [0, i, 0], 9)]; })],
    logpile: () => many(9, i => { const row = i < 4 ? 0 : i < 7 ? 1 : 2, x = [-.45, -.15, .15, .45, -.3, 0, .3, -.15, .15][i]; return [cy(0, .19 + row * .33, x * 1.25, .19, .19, 3.1 - (i % 3) * .1, 0x7a5a3c, 0, Z9, 9), cy(0, .19 + row * .33, x * 1.25, .165, .165, 3.13 - (i % 3) * .1, 0xc9a877, 0, Z9, 9)]; }).concat([b(0, 1.09, 0, 2.7, .1, .62, 0xe4ebf2)]),
    boulder: () => { const g = new T.DodecahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .14 * Math.sin(p.getX(i) * 4 + p.getY(i) * 6) * Math.cos(p.getZ(i) * 5); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return [[g.clone().scale(1.3, .95, 1.05), [0, .45, 0], 0, 0x8b9092, 0], [g.clone().scale(1.08, .4, .86), [0, 1.12, 0], 0, 0xe4ebf2, 0]]; },
    hay: () => [cy(0, .62, 0, .62, .62, 1.2, 0xb99a55, 0, X9, 16), ...[-.35, 0, .35].map(z => cy(0, .62, z, .63, .63, .04, 0x8a6f38, 0, X9, 16)), b(0, 1.24, 0, .7, .1, 1.1, 0xe4ebf2)],
    stump: () => [cy(0, .24, 0, .36, .44, .48, 0x6d5138, 0, 0, 10), cy(0, .485, 0, .33, .33, .02, 0xc9a877, 0, 0, 10), b(.05, .78, 0, .05, .7, .05, WOOD, 0, [0, 0, -.5]), b(-.1, .56, 0, .3, .2, .05, STEEL, 1, [0, 0, -.5])],
    snowroof: () => { const g = new T.CylinderGeometry(1, 1, 4.6, 3).rotateX(-Math.PI / 2).rotateY(Math.PI / 2).scale(1, 1.1, 1.5).toNonIndexed(); g.computeVertexNormals(); return [[g, [0, .55, 0], 0, 0x59402c, 0], b(0, .98, -.78, 5.5, .16, 2.55, 0xe4ebf2, 0, [-.9, 0, 0]), b(0, .98, .78, 5.5, .16, 2.55, 0xe4ebf2, 0, [.9, 0, 0]), b(1.5, 1.7, .5, .5, 1.2, .5, 0x8b9092), b(1.5, 2.34, .5, .6, .1, .6, 0xe4ebf2)]; },
    deer: () => { const F = 0x7d5638; return [b(0, 1.05, 0, .42, .5, 1.25, F), b(0, 1.42, -.72, .24, .72, .28, F, 0, [.5, 0, 0]), b(0, 1.82, -1.02, .22, .24, .46, F, 0, [-.15, 0, 0]), b(0, 1.2, .66, .14, .18, .1, WHITE), ...[[.14, .48], [-.14, .48], [.14, -.48], [-.14, -.48]].map(([x, z]) => b(x, .42, z, .09, .84, .1, 0x64442c)), ...[-1, 1].flatMap(s => [b(s * .22, 2.2, -.88, .035, .62, .035, 0xc9b48c, 0, [0, 0, s * -.5]), b(s * .42, 2.52, -.88, .03, .42, .03, 0xc9b48c, 0, [0, 0, s * .2]), b(s * .3, 2.36, -1, .03, .03, .3, 0xc9b48c), b(s * .17, 1.92, -.84, .16, .08, .03, F)]), ba(.1, 1.86, -1.16, .025, 0x111111, 1), ba(-.1, 1.86, -1.16, .025, 0x111111, 1)]; },
    bars: () => [...many(4, i => b(-1.2 + i * .8, 1.3, -.05, .08, 2.6, .12, WOOD)), ...many(12, i => cy(0, .15 + i * .21, -.1, .02, .02, 2.4, 0xc09a62, 0, Z9, 6))],
  };

  function furnish(map, rnd, merge) { // everything of one finish in one mesh
    const kinds = new Map(), out = [[], [], []];
    for (const p of map.props) {
      const key = p.kind + '|' + p.c; // twins look the same
      if (!kinds.has(key)) { const all = PROPS[p.kind](p.c, rnd); kinds.set(key, [0, 1, 2].map(f => { const l = all.filter(q => (q[4] || 0) === f); return l.length ? merge(l) : null; })); }
      kinds.get(key).forEach((g, f) => { if (g) out[f].push([g, p]); });
    }
    return out.map(list => {
      const n = list.reduce((a, [g]) => a + g.attributes.position.count, 0) * 3, pos = new Float32Array(n), nor = new Float32Array(n), col = new Float32Array(n); let o = 0;
      for (const [g, { p, r }] of list) {
        const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][r], P = g.attributes.position.array, N = g.attributes.normal.array; col.set(g.attributes.color.array, o);
        for (let i = 0; i < P.length; i += 3, o += 3) { pos[o] = P[i] * c + P[i + 2] * s + p[0]; pos[o + 1] = P[i + 1] + p[1]; pos[o + 2] = P[i + 2] * c - P[i] * s + p[2]; nor[o] = N[i] * c + N[i + 2] * s; nor[o + 1] = N[i + 1]; nor[o + 2] = N[i + 2] * c - N[i] * s; }
      }
      for (const g of new Set(list.map(l => l[0]))) g.dispose();
      const g = new T.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new T.BufferAttribute(a, 3)); return g;
    });
  }

  // Where two materials share a face (a wall's foot in the ceiling) the pixels would flicker between them: a rank each, the higher one drawn a hair further back.
  function ranks(list, names) {
    const foes = Object.fromEntries(names.map(k => [k, new Set()])), rank = {}, near = (a, b) => Math.abs(a - b) < .004;
    list.forEach((a, i) => { for (let j = i + 1; j < list.length; j++) { const b = list[j]; if (a.mat === b.mat || !foes[a.mat] || !foes[b.mat]) continue;
      const over = [0, 1, 2].map(k => Math.min(a.max[k], b.max[k]) - Math.max(a.min[k], b.min[k]) > .01);
      if ([0, 1, 2].some(k => (near(a.min[k], b.min[k]) || near(a.max[k], b.max[k])) && over[(k + 1) % 3] && over[(k + 2) % 3])) { foes[a.mat].add(b.mat); foes[b.mat].add(a.mat); } } });
    for (const k of names) { let n = 0; while ([...foes[k]].some(f => rank[f] === n)) n++; rank[k] = n; }
    return rank;
  }

  window.LOOK = {
    lit, none,
    dress({ map, scene, q, solid, boxes, merge, paint, metal, rnd, board, bright }) {
      const L = map.look, light = bake(map, q === 0); grid(light.data, light.nx, light.ny, light.nz); U.uVolMin.value.set(...light.min); U.uVolSize.value.set(light.nx, light.ny, light.nz); U.uVolOn.value = 1;
      const all = map.boxes.concat(map.deco), hot = c => new T.Color(c).multiplyScalar(bright);
      const rank = ranks(all, Object.keys(L.mats));
      for (const k in L.mats) {
        const list = all.filter(b => b.mat === k); if (!list.length) continue;
        const [kind, color, size] = L.mats[k], plate = kind.startsWith('m-'), t = plate ? metal(color, kind.slice(2)) : surface(paint, rnd, kind, color), o = plate ? { map: t, metalness: .35, roughness: .42, envMapIntensity: .55 } : { map: t, metalness: PLAIN[kind] ? .55 : 0, roughness: SHINE[kind] || .86, envMapIntensity: .9 };
        if (q > 0 && BUMP[kind]) Object.assign(o, { bumpMap: t, bumpScale: BUMP[kind] });
        const mesh = boxes(list, solid(o), size); if (rank[k]) Object.assign(mesh.material, { polygonOffset: true, polygonOffsetFactor: rank[k] * .05, polygonOffsetUnits: rank[k] * 2 }); if (kind === 'bars') Object.assign(mesh.material, { alphaTest: .4, side: T.DoubleSide }); if (kind === 'glass') { Object.assign(mesh.material, { transparent: true, opacity: .3, depthWrite: false }); mesh.castShadow = false; }
      }
      const dull = solid({ vertexColors: true, metalness: 0, roughness: .78, envMapIntensity: .7 }), shiny = solid({ vertexColors: true, metalness: .3, roughness: .3 }), lamp = new T.MeshBasicMaterial({ vertexColors: true });
      furnish(map, rnd, merge).forEach((g, f) => { if (f === 2) for (let i = 0, a = g.attributes.color.array; i < a.length; i++) a[i] *= bright; const m = new T.Mesh(g, [dull, shiny, lamp][f]); m.castShadow = m.receiveShadow = q > 0 && f < 2; scene.add(m); });
      const byColor = new Map(); for (const b of map.glows) byColor.set(b.mat, [...(byColor.get(b.mat) || []), b]);
      if (byColor.size) { const parts = []; for (const [c, list] of byColor) for (const b of list) parts.push([B(...b.max.map((v, i) => v - b.min[i])), b.min.map((v, i) => (v + b.max[i]) / 2), 0, c]); const g = merge(parts); for (let i = 0, a = g.attributes.color.array; i < a.length; i++) a[i] *= bright; scene.add(new T.Mesh(g, lamp)); }
      for (const s of map.signs) board(...s);
      if (L.skyTop) { // by day: a dome from the horizon's colour, which is the fog's, up to the zenith's
        const g = new T.SphereGeometry(100, 24, 16), P = g.attributes.position, low = new T.Color(L.sky), top = new T.Color(L.skyTop), c = new T.Color(), col = new Float32Array(P.count * 3);
        for (let i = 0; i < P.count; i++) c.copy(low).lerp(top, Math.min(1, Math.max(0, P.getY(i) / 100) ** .6 * 1.1)).toArray(col, i * 3);
        g.setAttribute('color', new T.BufferAttribute(col, 3)); const dome = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false, depthTest: false })); dome.renderOrder = -1; scene.add(dome);
      }
      if (L.disc === undefined) {
      const stars = new Float32Array(400 * 3); for (let i = 0; i < 400; i++) { const a = rnd() * 6.28, y = .12 + rnd() * .85, r = Math.sqrt(1 - y * y); stars.set([Math.cos(a) * r * 145, y * 145, Math.sin(a) * r * 145], i * 3); }
      scene.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(stars, 3)), new T.PointsMaterial({ color: 0xcfdcff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .8 })));
      }
      if (L.disc === 0) return; // overcast
      const moon = new T.Mesh(new T.SphereGeometry(6, 20, 14), new T.MeshBasicMaterial({ color: hot(L.disc || 0xe6ecff), fog: false })); moon.position.set(...L.sun[2]).normalize().multiplyScalar(L.disc ? 105 : 140); scene.add(moon);
    },
    roof(map, x, z) { let y = -4; for (const b of map.boxes) if (x > b.min[0] && x < b.max[0] && z > b.min[2] && z < b.max[2]) y = Math.max(y, b.max[1]); return y; },
  };
})();
