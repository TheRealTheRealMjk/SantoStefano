// PROTOTYPE - NOT FOR PRODUCTION
// The three weapons in detail: bevelled profiles, hollow barrels, worn paint, moving parts. All made here.
// Lengths in metres before scaling; "u" is the distance forward (towards -z).
(function () {
  'use strict';
  const T = window.THREE, PI = Math.PI;
  const RED = 0x9e1f2c, OCHRE = 0xd08a22, IVORY = 0xddd2ba, STEEL = 0x8b939d, DARK = 0x30343b, BLACK = 0x15171b, COPPER = 0xc8743a, BRASS = 0xcfa14a, PAPER = 0xe9e0ca, WHITE = 0xffffff;

  let SEG = 1; // fewer sides at graphics level Bassa
  const sides = n => Math.max(6, Math.round(n * SEG));
  // ---- Shapes ----
  const prof = (pts, w, b = .008) => { // a side outline [u, y], given a width and bevelled edges
    const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])));
    const g = new T.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: SEG < 1 ? 1 : 2, curveSegments: 4 });
    g.translate(0, 0, b - w / 2); g.rotateY(PI / 2); g.edge = 'x';
    return g;
  };
  const plate = (pts, w, b = .008) => { const g = prof(pts, w, b); g.rotateY(-PI / 2); g.edge = 'z'; return g; }; // a front outline [x, y]
  const turn = (pts, n = 28) => pts.slice(1).map((p, i) => new T.LatheGeometry([new T.Vector2(...pts[i]), new T.Vector2(...p)], n === 6 ? 6 : sides(n)).rotateX(-PI / 2)); // turned on a lathe: [radius, u], crisp edges
  const stand = (pts, n = 24) => pts.slice(1).map((p, i) => new T.LatheGeometry([new T.Vector2(...pts[i]), new T.Vector2(...p)], sides(n))); // the same, upright: [radius, height]
  const ball = r => new T.SphereGeometry(r, sides(16), sides(10));
  const limb = (a, b, pts) => { const d = new T.Vector3(...b).sub(new T.Vector3(...a)), l = d.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return stand(pts.map(p => [p[0], p[1] * l]), 16).map(g => g.applyQuaternion(q).translate(...a)); };
  const gear = (R, r, n, w) => { const s = new T.Shape(), h = new T.Path(); for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * 2 * PI, k = i % 4 < 2 ? R : R - .045; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } h.absarc(0, 0, r, 0, 2 * PI, true); s.holes.push(h); const g = new T.ExtrudeGeometry(s, { depth: w - .02, bevelEnabled: true, bevelSize: .008, bevelOffset: -.008, bevelThickness: .01, bevelSegments: 1, curveSegments: sides(20) }).translate(0, 0, .01 - w / 2); g.edge = 'z'; return g; };
  const rod = (r, a, b, c = .004, n) => turn([[0, a], [r - c, a], [r, a + c], [r, b - c], [r - c, b], [0, b]], n);
  const ring = (R, r, u, n = 32, k = 8) => new T.TorusGeometry(R, r, Math.max(5, Math.round(k * SEG)), sides(n)).translate(0, 0, -u);
  const pin = (r, w, n = 14) => rod(r, -w / 2, w / 2, Math.min(.003, r / 3), n).map(g => g.rotateY(PI / 2)); // axis across the gun
  const cable = (pts, r) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], -p[2]))), sides(22), r, SEG < 1 ? 5 : 7);
  const box = (w, h, d, b = .005) => prof([[-d / 2, -h / 2], [d / 2, -h / 2], [d / 2, h / 2], [-d / 2, h / 2]], w, b);
  const at = (x, y, u) => [x, y, -u];
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
  const screws = list => list.map(([x, y, u]) => [pin(.0085, .012, 6), STEEL, at(x, y, u)]);

  // Each part: [shape or shapes, colour, position, rotation]. metal, coat (paint, rubber, paper), glow; move: parts that work.
  const DECALS = ['FRAGILE', 'RESO N. 2612', '|||', 'SCONTO 100%', 'ALTA TENSIONE', 'TARARE A MANO'];
  const makeGuns = () => [
    { // Grandine: a label printer, its paper roll feeding a wheel of five nozzles
      tip: [0, 0, -.72], screen: at(0, .158, -.1845),
      paint: RED, tint: [
        [prof([[-.2, -.06], [-.2, .06], [-.13, .112], [.15, .112], [.27, .06], [.3, -.05], [.22, -.09], [-.12, -.09]], .15, .014), WHITE],
      ],
      coat: [
        [prof([[-.235, -.3], [-.18, -.07], [-.065, -.07], [-.115, -.31]], .07, .014), BLACK],
        ...many(5, i => [[box(.076, .011, .075), DARK, at(0, -.12 - i * .035, -.15 - i * .009)]]),
        [box(.055, .0025, .15, .001), PAPER, at(-.115, .098, .175), [.62, 0, 0]],
      ],
      metal: [
        [prof([[-.16, -.045], [-.16, .055], [.04, .055], [.1, 0], [.1, -.045]], .168, .006), STEEL],
        [prof([[-.11, .1], [-.085, .142], [.1, .142], [.17, .1]], .1, .008), DARK],
        ...many(6, i => [[box(.07, .008, .012, .002), BLACK, at(0, .143, -.05 + i * .027)]]),
        [turn([[0, .25], [.088, .25], [.1, .265], [.1, .315], [.086, .335], [.03, .335]]), DARK],
        [prof([[.08, -.112], [.1, -.075], [.57, -.082], [.6, -.095], [.57, -.108]], .045, .008), STEEL],
        [turn([[.076, .545], [.09, .545], [.095, .55], [.095, .585], [.09, .59], [.076, .59], [.076, .545]]), DARK],
        [new T.TorusGeometry(.047, .007, 8, 20).rotateY(PI / 2), STEEL, at(0, -.115, -.015)], [box(.012, .05, .012, .003), STEEL, at(0, -.105, -.02), [.35, 0, 0]],
        [box(.022, .15, .035), DARK, at(-.082, .085, .05)], [pin(.016, .1), BRASS, at(-.115, .1, .05)],
        [box(.106, .062, .016, .005), DARK, at(0, 0.155, -0.175), [-.35, 0, 0]], [box(.03, .05, .02, .004), STEEL, at(0, 0.12, -0.175 + .014)], [cable([[.05, .15, -.19], [.085, .12, -.15], [.09, .03, -.04], [.07, -.03, .2]], .008), BLACK],
        [box(0.112, 0.094, .012, .004), DARK, at(0, 0, -0.203)], ...many(3, i => [[box(0.112 * .6, .008, .012, .002), STEEL, at(0, 0 - .018 + i * .018, -0.203 - .006)]]), ...[-1, 1].flatMap(a => [-1, 1].map(b => [rod(.007, 0, .008, .002, 6), COPPER, at(a * 0.112 * .42, 0 + b * 0.094 * .38, -0.203 - .011)])),
        [rod(.012, -.25, -.19), STEEL, at(.03, .075, .01)], [pin(.011, .05), COPPER, at(.03, .075, -.235)],
        ...screws([[-.083, .035, -.135], [-.083, -.028, -.135], [-.083, -.028, .075], [-.075, .085, -.1], [-.075, -.065, .2]]),
      ],
      glow: [[box(.004, .011, .15, .001), 0xffffff, at(-.0855, .005, -.045)], [ring(.092, .005, .345), 0xffffff]],
      decals: [[1, .125, .031, -.0765, .078, .02], [2, .11, .0275, -.0765, -.068, .03], [3, .13, .0325, -.0765, .028, .19]],
      move: {
        spin: { metal: [...many(5, i => [[turn([[.017, .3], [.017, .66], [.0215, .668], [.0215, .715], [.0185, .72], [.0125, .72], [.011, .6]], 16), i % 5 ? STEEL : BRASS, [Math.cos(i * 1.2566) * .046, Math.sin(i * 1.2566) * .046, 0]]]), [rod(.071, .405, .42), DARK], [rod(.071, .5, .515), DARK], [rod(.018, .3, .68), DARK]] },
        roll: { p: at(-.115, .1, .05), coat: [[pin(.082, .06, 30), PAPER], [pin(.083, .012, 30), RED]], metal: [[pin(.03, .068), COPPER], ...many(3, i => [[box(.07, .012, .1, .002), DARK, [0, 0, 0], [i * PI / 3, 0, 0]]])] },
      },
    },
    { // Maglio: a parcel cannon, copper coils around a wide tube, compressed air below
      tip: [0, 0, -.5], screen: at(0, .206, -.1845),
      paint: OCHRE, tint: [
        [turn([[.1, -.2], [.124, -.185], [.124, .27], [.15, .325], [.166, .35], [.166, .4]], 36), WHITE],
      ],
      coat: [
        ...many(3, i => [[turn([[.1265, .17 + i * .036], [.1265, .186 + i * .036]], 36), BLACK]]),
        [prof([[-.215, -.36], [-.16, -.12], [-.045, -.12], [-.095, -.37]], .072, .014), BLACK], ...many(5, i => [[box(.078, .011, .078), DARK, at(0, -.17 - i * .037, -.13 - i * .009)]]),
      ],
      metal: [
        [turn([[.166, .4], [.172, .405], [.172, .455], [.16, .472], [.136, .472], [.13, .45], [.128, .02], [0, .02]], 36), DARK], [ring(.171, .006, .43), STEEL],
        ...many(9, i => [[ring(.131, .0115, -.125 + i * .0225 + (i > 4 ? .032 : 0), 36), COPPER]]),
        [turn([[0, -.268], [.045, -.262], [.082, -.235], [.1, -.2]], 30), STEEL], [rod(.03, -.3, -.24), BRASS],
        [prof([[-.17, .11], [-.17, .16], [-.13, .176], [.25, .176], [.33, .135], [.33, .11]], .055, .008), DARK], ...many(7, i => [[box(.06, .012, .02, .003), STEEL, at(0, .178, -.1 + i * .046)]]),
        [turn([[0, -.05], [.035, -.045], [.052, -.02], [.052, .27], [.035, .3], [.016, .305], [.016, .33], [0, .33]]), STEEL, at(0, -.168, 0)], [ring(.053, .005, .03), BRASS, at(0, -.168, 0)], [ring(.053, .005, .2), BRASS, at(0, -.168, 0)],
        [box(.04, .06, .03), DARK, at(0, -.125, .03)], [box(.04, .06, .03), DARK, at(0, -.125, .2)],
        [cable([[-.03, -.168, .32], [-.11, -.15, .36], [-.165, -.05, .3], [-.15, .03, .12], [-.115, .07, -.02]], .011), BLACK], [cable([[-.09, .09, -.16], [-.15, .06, -.1], [-.16, -.02, .04], [-.1, -.13, .04], [-.04, -.168, 0]], .009), COPPER],
        [turn([[0, -.235], [.036, -.235], [.042, -.228], [.042, -.17], [0, -.17]]), BRASS, at(-.125, .115, 0)],
        [new T.TorusGeometry(.05, .008, 8, 20).rotateY(PI / 2), STEEL, at(0, -.165, .015)], [box(.106, .062, .016, .005), DARK, at(0, 0.203, -0.175), [-.35, 0, 0]], [box(.03, .05, .02, .004), STEEL, at(0, 0.17, -0.175 + .014)],
      ],
      glow: [[ring(.129, .009, .002, 36), 0xffffff], [ring(.127, .006, .145, 36), 0xffffff], [turn([[0, -.236], [.031, -.236]], 20).map(g => g.rotateY(0)), 0xffffff, at(-.125, .115, 0)]],
      decals: [[0, .15, .0375, -.1275, 0, .225], [5, .12, .03, -.029, .148, .06]],
      move: { load: { coat: [[box(.168, .168, .16, .012), RED, at(0, 0, .36)]], metal: [[box(.172, .03, .164, .004), BRASS, at(0, 0, .36)], [box(.03, .172, .164, .004), BRASS, at(0, 0, .36)], [box(.09, .03, .012, .004), BRASS, at(0, .02, .445), [0, 0, .5]], [box(.09, .03, .012, .004), BRASS, at(0, -.02, .445), [0, 0, -.5]]] } },
    },
    { // Ago: a cold needle held between two long rails, ceramic insulators, focusing rings
      tip: [0, .02, -.98], screen: at(0, .156, -.2045),
      paint: IVORY, tint: [
        [prof([[-.25, -.045], [-.23, .055], [-.11, .1], [.12, .1], [.25, .06], [.25, -.045], [.1, -.088], [-.13, -.088]], .13, .018), WHITE],
        ...[-1, 1].map(s => [prof([[.2, -.005], [.2, .058], [.58, .048], [.66, .005], [.5, -.012]], .03, .008), WHITE, at(s * .07, 0, 0)]),
      ],
      coat: [
        ...many(4, i => [[turn([[.024, .235 + i * .03], [.044, .24 + i * .03], [.046, .247 + i * .03], [.024, .258 + i * .03]], 22), PAPER, at(0, .02, 0)]]),
        [prof([[-.25, -.3], [-.2, -.065], [-.085, -.065], [-.135, -.31]], .068, .014), BLACK], ...many(5, i => [[box(.074, .011, .075), DARK, at(0, -.12 - i * .035, -.17 - i * .009)]]),
      ],
      metal: [
        ...[-1, 1].map(s => [prof([[.12, -.03], [.12, .066], [.72, .054], [.96, .026], [1, .018], [.96, .008], [.7, -.032]], .02, .005), STEEL, at(s * .056, 0, 0)]),
        ...many(3, i => [[box(.136, .018, .026), DARK, at(0, -.036, .36 + i * .155)]]),
        [turn([[0, .12], [.055, .12], [.06, .13], [.06, .2], [.03, .228], [0, .228]]), COPPER, at(0, .02, 0)],
        ...many(2, i => [[rod(.03, -.1 + i * .1, -.02 + i * .1), COPPER, at(-.045, .118, 0)], [rod(.03, -.1 + i * .1, -.02 + i * .1), COPPER, at(.045, .118, 0)]]), [box(.15, .014, .2, .004), DARK, at(0, .1, .0)],
        [cable([[-.045, .118, .08], [-.075, .13, .14], [-.085, .07, .22], [-.075, .03, .3]], .008), BLACK], [cable([[-.06, .02, -.2], [-.085, -.01, -.1], [-.08, -.05, .06], [-.05, -.04, .3]], .008), COPPER],
        [prof([[-.16, -.03], [-.16, .035], [.02, .035], [.08, -.03]], .142, .005), DARK], [new T.TorusGeometry(.045, .007, 8, 20).rotateY(PI / 2), STEEL, at(0, -.112, -.035)], [box(.106, .062, .016, .005), DARK, at(0, 0.153, -0.195), [-.35, 0, 0]], [box(.03, .05, .02, .004), STEEL, at(0, 0.115, -0.195 + .014)],
        [box(0.096, 0.07, .012, .004), DARK, at(0, 0.002, -0.248)], ...many(3, i => [[box(0.096 * .6, .008, .012, .002), STEEL, at(0, 0.002 - .018 + i * .018, -0.248 - .006)]]), ...[-1, 1].flatMap(a => [-1, 1].map(b => [rod(.007, 0, .008, .002, 6), COPPER, at(a * 0.096 * .42, 0.002 + b * 0.07 * .38, -0.248 - .011)])),
        ...screws([[-.07, .02, -.14], [-.07, -.015, -.14], [-.07, -.015, .045], [-.086, .025, .24], [-.086, .02, .52]]),
      ],
      glow: [[turn([[0, .3], [.017, .32], [.012, .8], [0, .97]], 10), 0xffffff, at(0, .02, 0)], [box(.144, .008, .1, .001), 0xffffff, at(0, .003, -.06)], [ring(.0308, .003, -.06), 0xffffff, at(-.045, .118, 0)], [ring(.0308, .003, .04), 0xffffff, at(-.045, .118, 0)]],
      decals: [[4, .15, .0375, -.066, .067, .03], [1, .12, .03, -.0862, .026, .38]],
      move: { rings: { metal: many(3, i => [[new T.TorusGeometry(.04, .0075, 6, 6).translate(0, .02, -.48 - i * .11), i % 2 ? STEEL : COPPER]]) } },
    },
  ];
  let low = false; const sets = {}, makers = [];
  const set = () => sets[low] || (SEG = low ? .5 : 1, sets[low] = Object.assign({ guns: makeGuns() }, ...makers.map(f => f())));

  function merge(parts) { // one mesh per material: position, normal, worn colour, texture coordinates by the facing side
    const pos = [], nor = [], col = [], uv = [], c = new T.Color(), w = new T.Color(0xb9b4aa), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1);
    for (const [shape, color, p = [0, 0, 0], r = [0, 0, 0]] of parts) for (const src of [shape].flat()) {
      const g = src.index ? src.toNonIndexed() : src.clone(), raw = src.edge && g.attributes.normal.array.slice();
      g.applyMatrix4(m.compose(new T.Vector3(...p), q.setFromEuler(e.set(...r)), one));
      const P = g.attributes.position.array, N = g.attributes.normal.array;
      for (let i = 0; i < P.length; i += 3) {
        c.set(color); if (raw && (src.edge === 'x' ? Math.max(Math.abs(raw[i]), Math.hypot(raw[i + 1], raw[i + 2])) : Math.max(Math.abs(raw[i + 2]), Math.hypot(raw[i], raw[i + 1]))) < .97) c.lerp(w, .42); // paint wears off the edges first
        pos.push(P[i], P[i + 1], P[i + 2]); nor.push(N[i], N[i + 1], N[i + 2]); col.push(c.r, c.g, c.b);
        const a = [Math.abs(N[i]), Math.abs(N[i + 1]), Math.abs(N[i + 2])]; uv.push(...(a[0] >= a[1] && a[0] >= a[2] ? [P[i + 2], P[i + 1]] : a[1] >= a[2] ? [P[i], P[i + 2]] : [P[i], P[i + 1]]).map(v => v * 1.6 + .5));
      }
    }
    const out = new T.BufferGeometry();
    for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2]]) out.setAttribute(k, new T.Float32BufferAttribute(a, n));
    return out;
  }
  function decals(list) { // small printed labels: on the left side, the one the player sees, or on the back
    const pos = [], nor = [], uv = [];
    for (const [i, w, h, x, y, u, back] of list) {
      const g = (back ? new T.PlaneGeometry(w, h).translate(x, y, -u + .001) : new T.PlaneGeometry(w, h).rotateY(-PI / 2).translate(x - .0008, y, -u)).toNonIndexed(), t = g.attributes.uv.array;
      pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let k = 0; k < t.length; k += 2) uv.push(t[k], (5 - i + t[k + 1]) / 6);
    }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); out.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return out;
  }

  // ---- Textures ----
  function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }
  let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const wear = rough => canvas(512, 512, (g, w) => { // colour: grime and scratches; rough: smooth where handled
    g.fillStyle = rough ? '#8c8c8c' : '#e6e4e0'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * w, r = 20 + rnd() * 80, k = g.createRadialGradient(x, y, 0, x, y, r), c = rough ? (rnd() < .5 ? '210,210,210' : '70,70,70') : '60,42,28'; k.addColorStop(0, `rgba(${c},${rough ? .35 : .2})`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 420; i++) { g.strokeStyle = rough ? `rgba(${rnd() < .5 ? 30 : 230},${120},${120},${rnd() * .4})` : `rgba(${rnd() < .55 ? '40,34,30' : '255,250,240'},${rnd() * .4})`; g.lineWidth = .5 + rnd(); const x = rnd() * w, y = rnd() * w, a = rnd() * .7 - .35, l = 6 + rnd() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  });
  const labels = () => { const t = canvas(512, 768, (g, w) => DECALS.forEach((s, i) => {
    const y = i * 128, dark = i === 4; g.fillStyle = dark ? '#e8b23a' : '#e6dcc4'; g.fillRect(0, y, w, 128); g.strokeStyle = g.fillStyle = dark ? '#1c1408' : i === 0 ? '#a3202c' : '#26221c'; g.lineWidth = 7; g.strokeRect(9, y + 9, w - 18, 110);
    if (s === '|||') { for (let x = 34; x < w - 36;) { const k = 2 + Math.floor(rnd() * 9); g.fillRect(x, y + 24, k, 80); x += k + 3 + Math.floor(rnd() * 8); } return; }
    g.font = 'bold 74px Bahnschrift, "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, y + 68, w - 50);
  })); t.colorSpace = T.SRGBColorSpace; return t; };

  const cache = {}, geo = (k, f) => cache[k + low] || (cache[k + low] = f());
  function add(to, k, parts, mats, glow, tint, shadow) { // one mesh a material; at Bassa metal and paint share one
    parts = low ? { coat: [...(parts.metal || []), ...(parts.coat || [])], tint: parts.tint, glow: parts.glow } : parts;
    for (const kind of ['metal', 'coat', 'tint', 'glow']) if (parts[kind] && parts[kind].length) { const mesh = new T.Mesh(geo(k + kind, () => merge(parts[kind])), kind === 'glow' ? glow : kind === 'tint' ? tint : mats[kind]); mesh.castShadow = shadow && kind !== 'glow'; mesh.kind = kind; to.add(mesh); }
    return to;
  }
  window.GUNKIT = {
    shapes: { prof, plate, turn, stand, rod, ring, pin, cable, box, limb, ball, gear, at, many }, define: f => makers.push(f),
    get GUNS() { return set().guns; }, get set() { return set(); }, add, label: (k, list, mats) => new T.Mesh(geo(k, () => decals(list)), mats.decal), owns: g => Object.values(cache).includes(g),
    materials(quality) {
      sd = 11; low = quality === 0; const map = wear(false); map.colorSpace = T.SRGBColorSpace;
      if (quality === 0) { const l = new T.MeshLambertMaterial({ vertexColors: true, map }); return { metal: l, coat: l, decal: new T.MeshLambertMaterial({ map: labels() }) }; }
      const roughnessMap = wear(true), o = { vertexColors: true, map, roughnessMap };
      return { metal: new T.MeshStandardMaterial({ ...o, metalness: .92, roughness: .62, envMapIntensity: 1.7 }), coat: new T.MeshStandardMaterial({ ...o, metalness: .12, roughness: .8, envMapIntensity: 1.1 }), decal: new T.MeshStandardMaterial({ map: labels(), roughness: .7, metalness: 0 }) };
    },
    build(i, mats, glow, tint, own) { // tint: the body's paint; own: the player's own weapon: its hand's mesh; adds the ammo screen
      const g = new T.Group(), def = set().guns[i], put = (to, k, parts) => add(to, k, parts, mats, glow, tint, !own);
      put(g, 'g' + i, def); g.add(new T.Mesh(geo('d' + i, () => decals(def.decals)), mats.decal)); g.move = {};
      for (const k in def.move) { const p = new T.Group(); p.position.set(...(def.move[k].p || [0, 0, 0])); put(p, 'm' + i + k, def.move[k]); g.add(p); g.move[k] = p; }
      if (own) {
        const hand = own; hand.position.set(0, [0, -.05, 0][i], [0, -.02, .02][i]); g.add(hand);
        const c = document.createElement('canvas'); c.width = 128; c.height = 64; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
        const s = new T.Mesh(geo('screen', () => new T.PlaneGeometry(.092, .046)), new T.MeshBasicMaterial({ map: t })); s.position.set(...def.screen); s.rotation.x = -.35; g.add(s);
        g.show = n => { if (g.shown === n) return; g.shown = n; const x = c.getContext('2d'), low = n <= [20, 2, 2][i]; x.fillStyle = low ? '#3a0a1c' : '#06222a'; x.fillRect(0, 0, 128, 64); x.fillStyle = low ? '#ff6aa8' : '#7df3ff'; x.font = 'bold 54px Bahnschrift, "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 36); t.needsUpdate = true; };
      }
      return g;
    },
    flash: () => canvas(128, 128, (g, w) => { g.translate(64, 64); const k = g.createRadialGradient(0, 0, 0, 0, 0, 62); k.addColorStop(0, '#fff'); k.addColorStop(.25, 'rgba(255,225,160,.9)'); k.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = k; g.beginPath(); for (let i = 0; i < 14; i++) { const r = i % 2 ? 20 : 40 + rnd() * 22, a = i / 14 * 2 * PI; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }),
  };
})();
