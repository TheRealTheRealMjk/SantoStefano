// PROTOTYPE - NOT FOR PRODUCTION
// What the maps are built with: walls with doors and windows, floors with openings, stairs, furniture.
// Everything goes in twice, turned 180 degrees around the centre, so both teams get the same map.
// Walls stand on half metres (10.5) and are 0.4 thick: the bots' 1 m grid then passes cleanly on both sides.
(function () {
  'use strict';
  // Furniture that stops you: boxes [x0, y0, z0, x1, y1, z1] before turning. Its look is in look.js.
  const SOLID = {
    car: [[-2.1, 0, -.9, 2.1, .95, .9], [-1.2, .95, -.75, 1.1, 1.5, .75]], van: [[-2.5, 0, -1, 2.5, 2.2, 1]], post: [[-.14, 0, -.14, .14, 5, .14]], bench: [[-.9, 0, -.25, .9, .48, .25]], stall: [[-1.5, 0, -.6, 1.5, 1, .6], [-1.5, 1, .4, 1.5, 2.6, .6]],
    fountain: [[-1.7, 0, -1.7, 1.7, .6, 1.7], [-.35, .6, -.35, .35, 2.2, .35]], bin: [[-.3, 0, -.3, .3, .95, .3]], table: [[-.5, 0, -.5, .5, .76, .5]], bar: [[-2, 0, -.4, 2, 1.1, .4]], shelf: [[-1, 0, -.25, 1, 2.1, .25]],
    bed: [[-.8, 0, -1, .8, .55, 1]], sofa: [[-1, 0, -.42, 1, .5, .42], [-1, .5, .18, 1, .95, .42]], wardrobe: [[-.8, 0, -.3, .8, 2.2, .3]], rack: [[-.9, 0, -.35, .9, 1.4, .35]], bike: [[-.85, 0, -.2, .85, 1, .2]], stand: [[-1.2, 0, -.5, 1.2, .9, .5]], checkout: [[-1.1, 0, -.4, 1.1, 1.05, .4]],
    rock: [[-1.5, 0, -1.1, 1.5, 1.1, 1.1], [-.9, 1.1, -.7, .8, 1.9, .7]], planter: [[-1, 0, -.4, 1, .7, .4]], pallet: [[-1.2, 0, -.55, 1.2, 3, .55]], crate: [[-.6, 0, -.6, .6, 1.15, .6]], kiosk: [[-1.4, 0, -1.4, 1.4, 2.7, 1.4]],
    desk: [[-.65, 0, -.28, .65, .76, .28]], teacher: [[-.9, 0, -.4, .9, .78, .4]], lockers: [[-1.5, 0, -.25, 1.5, 2, .25]], canteen: [[-1.5, 0, -.42, 1.5, .76, .42]], mats: [[-1.2, 0, -.7, 1.2, .9, .7]], vending: [[-.5, 0, -.4, .5, 1.95, .4]], piano: [[-.75, 0, -.35, .75, 1.25, .35]], globe: [[-.25, 0, -.25, .25, 1, .25]],
    workbench: [[-1.2, 0, -.4, 1.2, .95, .4]], drum: [[-.33, 0, -.33, .33, .95, .33]], console: [[-1.4, 0, -.4, 1.4, 1.1, .4]], reel: [[-.7, 0, -.7, .7, .8, .7]],
    umbrella: [[-.08, 0, -.08, .08, 2.3, .08]], lounger: [[-.35, 0, -.95, .35, .35, .95]], cabin: [[-1, 0, -1, 1, 2.3, 1]], tower: [[-1, 0, -1, 1, 2.2, 1], [-1, 2.2, .85, 1, 3.4, 1]], pedalo: [[-.85, 0, -1.4, .85, .9, 1.4]], boat: [[-2.2, 0, -.8, 2.2, .85, .8]], castle: [[-1.3, 0, -1.3, 1.3, .8, 1.3], [-.7, .8, -.7, .7, 2, .7]],
    beech: [[-.3, 0, -.3, .3, 9, .3]], fir: [[-.4, 0, -.4, .4, 5, .4]], logpile: [[-1.6, 0, -.6, 1.6, 1.2, .6]], boulder: [[-1.2, 0, -.95, 1.2, 1.3, .95]], hay: [[-.62, 0, -.62, .62, 1.2, .62]], stump: [[-.4, 0, -.4, .4, .5, .4]],
  }; // anything else is only looked at

  window.mapKit = (id, name, half) => {
    const M = { id, name, boxes: [], deco: [], glows: [], props: [], lamps: [], signs: [], garlands: [], belts: [], pads: [], items: [], spawns: [], hazards: [], half };
    const turn = b => ({ ...b, min: [-b.max[0], b.min[1], -b.max[2]], max: [-b.min[0], b.max[1], -b.min[2]] });
    const mk = (x0, y0, z0, x1, y1, z1, mat) => ({ min: [x0, y0, z0], max: [x1, y1, z1], mat });
    const K = {
      M, one: (...a) => M.boxes.push(mk(...a)), two(...a) { const b = mk(...a); M.boxes.push(b, turn(b)); },
      deco(...a) { const b = mk(...a); M.deco.push(b, turn(b)); }, glow(...a) { const b = mk(...a); M.glows.push(b, turn(b)); }, // glow: the last value is a colour
      // axis 'x' runs along x at z = c; openings [from, to, sill, head], heights from the wall's foot
      wall(axis, c, a, b, y0, y1, mat, open = [], frame = 'frame') {
        const T = .2, put = (f, p, q, lo, hi, m, t = T) => q - p > .01 && hi - lo > .01 && (axis === 'x' ? f(p, lo, c - t, q, hi, c + t, m) : f(c - t, lo, p, c + t, hi, q, m));
        let at = a - .19;
        for (const [p, q, sill = 0, head = 2.8] of [...open].sort((m, n) => m[0] - n[0])) {
          put(K.two, at, p, y0, y1, mat); put(K.two, p, q, y0, y0 + sill, mat); put(K.two, p, q, y0 + head, y1, mat); at = q;
          const lo = y0 + sill, hi = y0 + head; put(K.deco, p - .1, p + .03, lo, hi + .1, frame, .26); put(K.deco, q - .03, q + .1, lo, hi + .1, frame, .26); put(K.deco, p - .1, q + .1, hi - .03, hi + .1, frame, .26); if (sill) put(K.deco, p - .16, q + .16, lo - .06, lo + .03, frame, .32);
        }
        put(K.two, at, b + .19, y0, y1, mat);
      },
      slab(x0, z0, x1, z1, y0, y1, mat, holes = [], add = K.one) { // holes [x0, z0, x1, z1]
        const zs = [...new Set([z0, z1, ...holes.flatMap(h => [h[1], h[3]])])].filter(z => z >= z0 && z <= z1).sort((a, b) => a - b);
        for (let i = 0; i < zs.length - 1; i++) {
          const mid = (zs[i] + zs[i + 1]) / 2; let x = x0;
          for (const h of holes.filter(h => h[1] < mid && h[3] > mid).sort((a, b) => a[0] - b[0])) { if (h[0] > x) add(x, y0, zs[i], h[0], y1, zs[i + 1], mat); x = Math.max(x, h[2]); }
          if (x < x1) add(x, y0, zs[i], x1, y1, zs[i + 1], mat);
        }
      },
      stairs(x0, z0, x1, z1, up, y0, mat, rise = .5) { // up: '+x', '-x', '+z', '-z'; one metre a step
        const k = up[1] === 'x', n = Math.round(k ? x1 - x0 : z1 - z0);
        for (let i = 0; i < n; i++) { const s = up[0] === '+' ? i : n - 1 - i, h = y0 + rise * (s + 1); K.two(k ? x0 + i : x0, y0, k ? z0 : z0 + i, k ? x0 + i + 1 : x1, h, k ? z1 : z0 + i + 1, mat); }
      },
      rail(x0, z0, x1, z1, y, mat = 'rail') { const t = .08, x = x0 === x1, z = z0 === z1; K.two(x ? x0 - t : x0, y, z ? z0 - t : z0, x ? x0 + t : x1, y + .95, z ? z0 + t : z1, mat); K.deco(x ? x0 - .1 : x0, y + .95, z ? z0 - .1 : z0, x ? x0 + .1 : x1, y + 1.02, z ? z0 + .1 : z1, 'frame'); },
      mat(x0, z0, x1, z1, y, mat) { K.deco(x0, y, z0, x1, y + .02, z1, mat); }, // a floor covering
      prop(kind, x, y, z, r = 0, c) { // r in quarter turns
        for (const s of [1, -1]) {
          const q = (r + (s < 0 ? 2 : 0)) % 4, X = x * s, Z = z * s; M.props.push({ kind, p: [X, y, Z], r: q, c });
          for (const b of kind === 'tree' ? [[-.6, 0, -.6, .6, c * .85, .6]] : SOLID[kind] || []) { const f = (u, w) => q === 0 ? [u, w] : q === 1 ? [w, -u] : q === 2 ? [-u, -w] : [-w, u], [a0, c0] = f(b[0], b[2]), [a1, c1] = f(b[3], b[5]); M.boxes.push({ min: [X + Math.min(a0, a1), y + b[1], Z + Math.min(c0, c1)], max: [X + Math.max(a0, a1), y + b[4], Z + Math.max(c0, c1)], mat: null }); }
        }
      },
      lamp(x, y, z, c = 0xffd9a8, k = 3, r = 11, look = 'panel') { for (const s of [1, -1]) M.lamps.push({ p: [x * s, y, z * s], c, k, r }); if (look === 'panel') K.glow(x - .6, y + .02, z - .15, x + .6, y + .1, z + .15, c); if (look === 'bulb') { K.glow(x - .12, y - .1, z - .12, x + .12, y + .14, z + .12, c); K.deco(x - .02, y + .14, z - .02, x + .02, y + .75, z + .02, 'frame'); } },
      sign(lines, c, x, y, z, ry, w, h, both = lines) { M.signs.push([lines, c, x, y, z, ry, w, h], [both, c, -x, y, -z, ry + Math.PI, w, h]); },
      garland(a, b, sag = 1) { M.garlands.push([a, b, sag], [[-a[0], a[1], -a[2]], [-b[0], b[1], -b[2]], sag]); },
      windows(axis, c, a, b, y, step = 3, w = 1.3, h = 1.6, cols = [0xffc27a, 0x26304a, 0x2b3550, 0xffd9a0, 0x222b42]) { let i = Math.abs(Math.round(a * 3 + y)); for (let p = a; p <= b; p += step) { const col = cols[(i = i * 7 + 3) % cols.length]; if (axis === 'x') { K.glow(p - w / 2, y, c - .03, p + w / 2, y + h, c + .03, col); K.deco(p - w / 2 - .1, y - .12, c - .1, p + w / 2 + .1, y, c + .1, 'frame'); K.deco(p - .03, y, c - .06, p + .03, y + h, c + .06, 'frame'); } else { K.glow(c - .03, y, p - w / 2, c + .03, y + h, p + w / 2, col); K.deco(c - .1, y - .12, p - w / 2 - .1, c + .1, y, p + w / 2 + .1, 'frame'); K.deco(c - .06, y, p - .03, c + .06, y + h, p + .03, 'frame'); } } },
      item(type, x, y, z) { M.items.push({ type, p: [x, y, z] }); if (x || z) M.items.push({ type, p: [-x, y, -z] }); },
      spawn(x, y, z, yaw) { M.spawns.push({ p: [x, y, z], yaw }, { p: [-x, y, -z], yaw: yaw + Math.PI }); }, // yaw 0 looks towards -z
      pad(x, y, z, a, b, top) { M.pads.push({ p: [x, y, z], to: [a, b], top }, { top, p: [-x, y, -z], to: [a, b].map(t => [-t[0], t[1], -t[2]]) }); },
      done(extra) { (window.MAPS = window.MAPS || {})[id] = Object.assign(M, extra); },
    };
    return K;
  };
})();
