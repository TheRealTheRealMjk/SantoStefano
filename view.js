// PROTOTYPE - NOT FOR PRODUCTION
// Everything drawn in 3D: the factory, the droids, the weapons, the effects. All shapes and textures are made here.
(function () {
  'use strict';
  const { SIM } = window, T = window.THREE;
  const AMBER = 0xffa23a, CYAN = 0x3fe8ff, MAGENTA = 0xff2f86;
  const COLORS = [0xff8a1f, 0x35d6ff, 0xb6ff3c, 0xff4f4f, 0xc58bff, 0xffe04a, 0x3dffa8, 0xff8fd0, 0x5c8dff, 0xf4f4f4, 0xd0843c, 0x00c2a8, 0xe03cff, 0x9fb8c8, 0xa8c400, 0xff6a9a, 0x4a9bff, 0xff4a40]; // the last two are the teams: blue, red
  const TEAM = [0x4a9bff, 0xff4a40];
  let sd = 7;
  const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; // looks only, never rules
  const css = c => '#' + c.toString(16).padStart(6, '0');

  // ---- Shapes: many small parts merged into one mesh, coloured per vertex ----
  function merge(parts) {
    const pos = [], nor = [], col = [], c = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
    for (const [geo, p, r, color] of parts) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      g.applyMatrix4(m.compose(new T.Vector3(...p), q.setFromEuler(e.set(...(r || [0, 0, 0]))), new T.Vector3(1, 1, 1)));
      pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
      c.set(color === undefined ? 0xffffff : color);
      for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
    }
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    return out;
  }
  const B = (x, y, z) => new T.BoxGeometry(x, y, z), C = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);
  const X90 = [Math.PI / 2, 0, 0], Z90 = [0, 0, Math.PI / 2];
  const DARK = 0x2b2f36, STEEL = 0x737b86, WORN = 0x9a6a3c, RED = 0xa3202c, CREAM = 0xd9cfb8;

  const { GUNKIT } = window, TIPS = GUNKIT.GUNS.map(g => g.tip), GUN_SIZE = .36;
  // ---- Textures ----
  function paint(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  function metal(base, kind) {
    return paint(256, 256, (g, w) => {
      g.fillStyle = base; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,235,210'},${rnd() * .07})`; g.fillRect(rnd() * w, rnd() * w, 6 + rnd() * 60, 1); }
      for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(110,55,20,${.05 + rnd() * .12})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * w, 6 + rnd() * 26, 4 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3;
      if (kind === 'panel') { g.strokeRect(1, 1, w - 2, w - 2); g.strokeRect(1, 1, w / 2, w - 2); g.fillStyle = 'rgba(0,0,0,.55)'; for (const x of [12, 116, 140, 244]) for (const y of [12, 128, 244]) { g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); } }
      if (kind === 'rib') for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(0,0,0,.33)'; g.fillRect(x, 0, 12, w); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x + 12, 0, 3, w); }
      if (kind === 'grate') { g.fillStyle = 'rgba(0,0,0,.55)'; for (let x = 6; x < w; x += 32) for (let y = 6; y < w; y += 16) g.fillRect(x, y, 22, 7); }
      if (kind === 'tread') { g.fillStyle = 'rgba(255,240,215,.16)'; for (let x = 0; x < w; x += 32) for (let y = 0; y < w; y += 32) { g.save(); g.translate(x + 16, y + 16); g.rotate((x + y) % 64 ? .8 : -.8); g.fillRect(-9, -2, 18, 4); g.restore(); } g.strokeRect(1, 1, w - 2, w - 2); }
      if (kind === 'hazard') for (let x = -w; x < w * 2; x += 64) { g.fillStyle = 'rgba(240,160,40,.9)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 32, 0); g.lineTo(x + 32 + w, w); g.lineTo(x + w, w); g.fill(); }
    });
  }
  const sign = (lines, color, w = 1024, h = 256) => paint(w, h, g => {
    g.fillStyle = '#0c0d11'; g.fillRect(0, 0, w, h); g.strokeStyle = color; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${Math.floor(h * .72 / lines.length)}px Bahnschrift, "Arial Narrow", sans-serif`;
    lines.forEach((s, i) => g.fillText(s, w / 2, h * (i + .5) / lines.length * .86 + h * .08, w - 80));
  });

  window.createView = function (canvas, map, cheap) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: !cheap, powerPreference: 'high-performance' });
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
    const camera = new T.PerspectiveCamera(70, 1, .04, 160);
    const cache = {}, geo = (k, parts) => cache[k] || (cache[k] = merge(parts));
    let scene, composer, bloom, quality = 1, scale = 1, m = {}, droids = new Map(), items = [], pads = [], fx, hand, sun, bulbs, snow, belts, parcels, melt, pistons, boomLight, shots = [], bubus = [];
    const glowMat = new Map();
    const glow = c => { if (!glowMat.has(c)) glowMat.set(c, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(quality === 2 ? 1.7 : 1.1) })); return glowMat.get(c); };
    const solid = o => quality === 0 ? new T.MeshLambertMaterial({ color: o.color, map: o.map, vertexColors: o.vertexColors })
      : new T.MeshStandardMaterial({ roughness: .42, metalness: .72, envMapIntensity: 1.1, ...o });
const tints = new Map(), tint = c => { if (!tints.has(c)) { const t = m.gun.coat.clone(); t.color.set(c); tints.set(c, t); } return tints.get(c); };
    const suits = new Map(), suit = (c, clothes = 0) => { const k = c * 8 + clothes; if (!suits.has(k)) suits.set(k, window.BUBU.cloth(quality, COLORS[c] || COLORS[0], clothes)); return suits.get(k); }; // the players' clothes, one stuff for each cut and colour
    const coat = (gun, color) => tint(color > 15 ? COLORS[color] : GUNKIT.GUNS[gun].paint); // in a team, weapons wear its colour
    const thing = k => GUNKIT.add(new T.Group(), 'i' + k, GUNKIT.set.items[k], m.gun, glow(k === 'power' ? 0xffffff : k === 'shot' ? 0xffb040 : CYAN), null, quality > 0);

    function boxes(list, mat, scaleUV = 4) { // merged boxes with textures in world size
      const pos = [], nor = [], uv = [];
      for (const b of list) {
        const g = B(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]).toNonIndexed();
        g.translate((b.max[0] + b.min[0]) / 2, (b.max[1] + b.min[1]) / 2, (b.max[2] + b.min[2]) / 2);
        const p = g.attributes.position.array, n = g.attributes.normal.array;
        for (let i = 0; i < p.length; i += 3) uv.push(...(Math.abs(n[i + 1]) > .5 ? [p[i], p[i + 2]] : Math.abs(n[i]) > .5 ? [p[i + 2], p[i + 1]] : [p[i], p[i + 1]]).map(v => v / scaleUV));
        pos.push(...p); nor.push(...n);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      const mesh = new T.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = quality > 0; scene.add(mesh);
      return mesh;
    }
    const bx = (x, y, z, w, h, d) => ({ min: [x - w / 2, y - h / 2, z - d / 2], max: [x + w / 2, y + h / 2, z + d / 2] });

    function environment() { // what the metal reflects: dark room, warm strips, a cold hole above
      const s = new T.Scene(), add = (c, k, x, y, z, w, h, d) => { const q = new T.Mesh(B(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); q.position.set(x, y, z); s.add(q); };
      s.background = new T.Color(0x14161d);
      add(AMBER, 9, 0, 3, 9.5, 16, .5, .2); add(AMBER, 9, 0, 3, -9.5, 16, .5, .2); add(CYAN, 5, 9.5, 1, 0, .2, 4, 1); add(MAGENTA, 5, -9.5, 0, 0, .2, 3, 1); add(0xaecbff, 6, 0, 9, 0, 6, .2, 5); add(0x3a2a1c, 1, 0, -5, 0, 20, .2, 20);
      const gen = new T.PMREMGenerator(renderer), t = gen.fromScene(s, .03).texture; gen.dispose();
      return t;
    }

    function build(q) {
      quality = q; scale = 1; window.BUBU.prepare(quality); droids = new Map(); items = []; pads = []; shots = []; bubus = []; composer = null; glowMat.clear(); tints.clear(); suits.clear(); sd = 7;
      if (scene) scene.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.material && o.material.map) o.material.map.dispose(); if (o.geometry && !Object.values(cache).includes(o.geometry) && !GUNKIT.owns(o.geometry)) o.geometry.dispose(); });
      const L = map.look;
      scene = new T.Scene(); scene.background = new T.Color(L.sky); scene.fog = new T.Fog(...L.fog);
      if (q > 0) scene.environment = environment();
      renderer.shadowMap.enabled = q > 0 && !cheap; renderer.shadowMap.type = T.PCFShadowMap;
      m = { paint: solid({ vertexColors: true, roughness: .38 }), gun: GUNKIT.materials(q) };
      const board = (lines, c, x, y, z, ry, w, ht) => { const p = new T.Mesh(new T.PlaneGeometry(w, ht), new T.MeshBasicMaterial({ map: sign(lines, css(c), 1024, Math.round(1024 * ht / w)) })); p.position.set(x, y, z); p.rotation.y = ry; scene.add(p); };
      const cables = [], cable = (a, b, sag) => { for (let i = 1; i < 18; i++) { const k = i / 18; cables.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k]); } };
      const lamp = (c, k, x, y, z, d) => { const l = new T.PointLight(c, k, d, 1.6); l.position.set(x, y, z); scene.add(l); return l; };
      belts = []; pistons = []; parcels = melt = null;
      window.LOOK.dress({ map, scene, q, solid, boxes, merge, paint, metal, rnd, board, bright: q === 2 ? 1.7 : 1.1 }); for (const g of map.garlands) cable(...g);
      if (map.belts.length) factory();
      function factory() {
      const trim = solid({ map: metal('#26272b', 'hazard') });
      // The scrap trees: cable reels piled crooked on each end wall
      for (const s of [1, -1]) {
        const parts = [], lamps = [];
        for (let i = 0; i < 5; i++) { const r = 2.5 - i * .46, y = 6.3 + i * 1.15; parts.push([C(r * .62, r, .95, 12), [0, y, 0], [0, i, (rnd() - .5) * .16], i % 2 ? 0x2b5a45 : 0x1f4536], [C(r + .06, r + .06, .1, 12), [0, y - .45, 0], 0, WORN]); for (let a = 0; a < 7; a++) if (rnd() < .6) lamps.push([B(.15, .15, .15), [Math.cos(a / 7 * 6.28 + i) * r * .95, y - .28, Math.sin(a / 7 * 6.28 + i) * r * .95], [a, i, 0]]); }
        parts.push([C(.05, .05, 1, 5), [.2, 12.2, 0], [0, 0, -.5], STEEL]);
        const tree = new T.Group(); tree.add(new T.Mesh(merge(parts), m.paint), new T.Mesh(merge(lamps), glow(s > 0 ? 0x74b8ff : 0xff6a4a))); tree.scale.setScalar(.42); tree.position.set(37.2 * s, 1 - 5.8 * .42, -3.3 * s); scene.add(tree);
      }

      lamp(MAGENTA, 60, 0, -1, 0, 12);
      // The pit: melted wrapping plastic and the two presses still working
      melt = new T.Mesh(new T.PlaneGeometry(14, 10), new T.MeshBasicMaterial({ map: paint(256, 256, (g, w) => { g.fillStyle = '#a3124f'; g.fillRect(0, 0, w, w); for (let i = 0; i < 60; i++) { g.fillStyle = i % 3 ? 'rgba(255,70,140,.35)' : 'rgba(60,0,30,.5)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * w, 8 + rnd() * 34, 4 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); } }) }));
      melt.rotation.x = -Math.PI / 2; melt.position.y = -2.3; melt.material.map.repeat.set(2, 1.4); scene.add(melt);
      pistons = [-4.6, 4.6].map(x => { const p = new T.Mesh(geo('piston', [[B(3, .5, 5), [0, 0, 0], 0, STEEL], [C(.5, .5, 3, 10), [0, -1.6, 0], 0, DARK], [B(3.05, .12, 5.05), [0, .1, 0], 0, WORN]]), m.paint); p.position.x = x; scene.add(p); return p; });

      // Belts and the crushed parcels riding them
      const rubber = metal('#22242a', 'rib');
      belts = map.belts.map(b => { const p = new T.Mesh(new T.PlaneGeometry(b.max[0] - b.min[0], b.max[1] - b.min[1]), solid({ map: rubber.clone(), roughness: .8, metalness: .1 })); p.rotation.x = -Math.PI / 2; p.position.set(0, .015, (b.min[1] + b.max[1]) / 2); p.material.map.repeat.set(12, 1); p.receiveShadow = true; scene.add(p); return p; });
      boxes(map.belts.flatMap(b => [bx(0, .05, b.min[1] - .08, b.max[0] - b.min[0], .1, .16), bx(0, .05, b.max[1] + .08, b.max[0] - b.min[0], .1, .16)]), trim, 1);
      const parcel = geo('parcel', [[B(.7, .3, .55), [0, 0, 0], [0, 0, .06], 0xffffff], [B(.74, .31, .1), [0, .005, 0], [0, 0, .06], 0xd8b84a], [B(.1, .31, .59), [0, .005, 0], [0, 0, .06], 0xd8b84a]]);
      parcels = new T.InstancedMesh(parcel, m.paint, 70); parcels.frustumCulled = false; parcels.castShadow = q > 0;
      parcels.spots = Array.from({ length: 70 }, (_, i) => { const s = i % 2 ? 1 : -1; parcels.setColorAt(i, new T.Color([0xa3202c, 0x23614c, 0x8c7a5a, 0x3a4f7a][i % 4])); return i < 20 ? { belt: i % 2, x: rnd() * 38, z: (rnd() - .5) * 2, r: rnd() * 6 } : { x: s * (8 + rnd() * 29), z: s * (22.4 + rnd() * 1.2) * (rnd() < .5 ? 1 : -1), r: rnd() * 6 }; }).filter(p => p.belt !== undefined || !SIM.blocked(map, p.x, .1, p.z));
      parcels.count = parcels.spots.length; scene.add(parcels);

      }
      // Light
      const W = Math.hypot(...map.half) + 2; // the sun looks at the map from an angle: cover its corners too
      scene.add(new T.HemisphereLight(...L.ambient));
      sun = new T.DirectionalLight(L.sun[0], !q ? 0 : L.sun[1]); sun.position.set(...L.sun[2]); sun.castShadow = q > 0;
      if (q > 0) { sun.shadow.mapSize.setScalar(q === 2 ? 2048 : 1024); Object.assign(sun.shadow.camera, { left: -W, right: W, top: W, bottom: -W, near: 1, far: 110 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; }
      scene.add(sun);
      boomLight = lamp(0xffa060, 0, 0, -50, 0, 18);

      // Broken garlands
      const spots = cables;
      bulbs = new T.InstancedMesh(new T.OctahedronGeometry(.13), new T.MeshBasicMaterial(), spots.length); bulbs.frustumCulled = false;
      const mt = new T.Matrix4(); bulbs.state = spots.map((p, i) => { bulbs.setMatrixAt(i, mt.makeTranslation(...p)); return { c: new T.Color([AMBER, 0xff4030, 0x55ff90, 0x5fb0ff][i % 4]), on: rnd() < .35 ? 0 : rnd() < .25 ? 2 : 1 }; }); scene.add(bulbs);
      const line = []; for (let i = 0; i < spots.length; i++) if (i % 17 < 16) line.push(...spots[i], ...spots[i + 1]);
      const wires = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(line, 3)), new T.LineBasicMaterial({ color: 0x15171b })); scene.add(wires);

      // Snow, only where there is no roof: each flake knows its ground
      const n = q ? L.snow : Math.round(L.snow / 3), sp = new Float32Array(n * 3), low = new Float32Array(n), high = L.falls;
      for (let i = 0; i < n; i++) {
        let x, z, y;
        for (let t = 0; t < 30; t++) { x = (rnd() * 2 - 1) * map.half[0]; z = (rnd() * 2 - 1) * map.half[1]; y = window.LOOK.roof(map, x, z); if (y < (map.id === 'citta' ? 9 : 2)) break; }
        low[i] = y; sp.set([x, y + rnd() * (high - y), z], i * 3);
      }
      snow = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(sp, 3)), new T.PointsMaterial({ color: 0xe8f2ff, size: .07, transparent: true, opacity: .8 })); snow.frustumCulled = false; snow.low = low; snow.high = high; scene.add(snow);

      // Pads: a plate, a ring and an arrow that turns to the live target
      const arrow = new T.Shape(); arrow.moveTo(0, .85); arrow.lineTo(.6, .1); arrow.lineTo(.22, .1); arrow.lineTo(.22, -.7); arrow.lineTo(-.22, -.7); arrow.lineTo(-.22, .1); arrow.lineTo(-.6, .1);
      for (const p of map.pads) {
        const g = new T.Group(), plate = new T.Mesh(geo('pad', [[C(1.3, 1.5, .1, 8), [0, .05, 0], 0, DARK]]), m.paint), a = new T.Mesh(cache.arrow || (cache.arrow = new T.ShapeGeometry(arrow)), glow(CYAN)), ring = new T.Mesh(cache.ring || (cache.ring = new T.RingGeometry(1.08, 1.22, 8)), glow(CYAN).clone());
        a.rotation.x = ring.rotation.x = -Math.PI / 2; a.position.y = ring.position.y = .12; const turn = new T.Group(); turn.add(a); g.add(plate, turn, ring); g.position.set(...p.p); scene.add(g); pads.push({ def: p, turn, ring });
      }
      for (const it of map.items) {
        const wi = SIM.WEAPONS.indexOf(it.type), g = wi > 0 ? GUNKIT.build(wi, m.gun, glow(CYAN), coat(wi)) : thing(it.type), base = new T.Mesh(cache.disc || (cache.disc = new T.RingGeometry(.42, .52, 16)), glow(CYAN));
        base.rotation.x = -Math.PI / 2; base.position.set(it.p[0], it.p[1] + .03, it.p[2]); g.position.set(it.p[0], it.p[1] + .75, it.p[2]); if (it.type === 'maglio' || it.type === 'ago') g.scale.setScalar(1.35); scene.add(g, base); items.push(g);
      }

      // Effects
      const add = c => new T.MeshBasicMaterial({ color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
      fx = { beams: [], booms: [], bits: [], bi: 0, light: 0 };
      const rod = C(1, 1, 1, 5).rotateX(Math.PI / 2).translate(0, 0, -.5);
      for (let i = 0; i < 40; i++) { const b = new T.Mesh(rod, add(0xffffff)); b.visible = false; b.frustumCulled = false; scene.add(b); fx.beams.push({ mesh: b, life: 0, max: 1, w: .02 }); }
      for (let i = 0; i < 10; i++) { const b = new T.Mesh(new T.IcosahedronGeometry(1, 2), add(0xff9040)); b.visible = false; scene.add(b); fx.booms.push({ mesh: b, life: 0 }); }
      fx.mesh = new T.InstancedMesh(B(1, 1, 1), new T.MeshBasicMaterial(), 320); fx.mesh.frustumCulled = false; scene.add(fx.mesh);
      for (let i = 0; i < 320; i++) { fx.bits.push({ life: 0 }); fx.mesh.setMatrixAt(i, mt.makeScale(0, 0, 0)); fx.mesh.setColorAt(i, new T.Color(1, 1, 1)); }
      for (let i = 0; i < 24; i++) { const s = thing('shot'); s.visible = false; scene.add(s); shots.push(s); }

      // The weapon in hand rides on the camera
      hand = new T.Group(); hand.guns = TIPS.map((g, i) => { const w = GUNKIT.build(i, m.gun, glow(CYAN), coat(i), Object.assign(new T.Mesh(window.BUBU.hand(q), suit(0)), { kind: 'sleeve' })); w.scale.setScalar(GUN_SIZE); hand.add(w); return w; });
      hand.traverse(o => { o.frustumCulled = false; });
      hand.flash = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: GUNKIT.flash(), color: 0xffd9a0, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); hand.add(hand.flash);
      camera.clear(); camera.add(hand); if (q > 0) { const l = new T.PointLight(0xffe6c8, .55, 1.6, 1.4); l.position.set(-.25, .35, .1); camera.add(l); } // a little light so the weapon reads in the dark
      scene.add(camera); hand.kick = 0; hand.swap = 0; hand.w = -1; hand.bob = 0; hand.spin = 0;
      if (q === 2 && !cheap) { composer = new T.EffectComposer(renderer); composer.addPass(new T.RenderPass(scene, camera)); bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), .42, .5, .9); composer.addPass(bloom); composer.addPass(new T.OutputPass()); }
      resize();
    }
    function resize() {
      const dpr = cheap ? .5 : Math.min(devicePixelRatio || 1, quality === 2 ? 1.5 : 1) * (quality === 0 ? .75 : 1) * scale;
      renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false);
      if (composer) { composer.setPixelRatio(dpr); composer.setSize(innerWidth, innerHeight); }
      camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    }

    function machine(c) { // a bot: the test unit on its wheel
      const g = new T.Group(), def = GUNKIT.set.tester;
      const part = (to, k) => GUNKIT.add(to, 'tester' + k, def[k], m.gun, glow(c), tint(c), quality > 0), joint = (to, x, y, z) => { const j = new T.Group(); j.position.set(x, y, z); to.add(j); return j; };
      part(g, 'body'); g.add(GUNKIT.label('testerlabel', def.decals, m.gun)); g.head = part(joint(g, ...def.neck), 'head');
      g.wheel = part(joint(g, 0, .3, 0), 'wheel');
      return g;
    }
    const keyOf = p => [p.bot, p.color, p.bot ? '' : p.look].join('/');
    function droid(p) {
      const c = COLORS[p.color] || COLORS[0], g = p.bot ? machine(c) : window.BUBU.worker(p.look, suit(p.color, p.look[2]), quality);
      g.guns = TIPS.map((d, i) => { const w = GUNKIT.build(i, m.gun, glow(c), coat(i, p.color)); w.position.set(...(p.bot ? [.32, 1.14, -.42] : window.BUBU.GUN)); g.add(w); return w; });
      g.aura = new T.Mesh(cache.aura || (cache.aura = new T.IcosahedronGeometry(1.05, 1)), new T.MeshBasicMaterial({ color: CYAN, wireframe: true, transparent: true, opacity: .16 })); g.aura.position.y = .95; g.add(g.aura);
      g.key = keyOf(p); g.walk = g.amp = g.air = 0; scene.add(g);
      return g;
    }
    function bubu(team) { // a friend waiting to be picked up, or riding on somebody's back; the ring and the light show his place
      const g = window.BUBU.make(team, quality), add = o => new T.MeshBasicMaterial({ color: TEAM[team], transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
      g.disc = new T.Mesh(cache.spot || (cache.spot = new T.RingGeometry(.75, .95, 28).rotateX(-Math.PI / 2)), add(.9)); g.disc.position.y = .03;
      g.shaft = new T.Mesh(cache.shaft || (cache.shaft = new T.CylinderGeometry(.55, .55, 9, 20, 1, true).translate(0, 4.5, 0)), add(.1)); g.add(g.disc, g.shaft); scene.add(g);
      return g;
    }
    function poseBubu(g, b, t) { // b: x, y, z, yaw, ride, home
      g.position.set(b.x, b.y, b.z); g.rotation.y = b.yaw; g.disc.visible = !b.ride; g.shaft.material.opacity = b.home ? .05 : .13; g.visible = !b.hidden; g.pose(b, t);
    }
    const v0 = new T.Vector3(), mt = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), sc = new T.Vector3(), cl = new T.Color();
    function beam(a, b, color, w, life) {
      const f = fx.beams.find(f => f.life <= 0) || fx.beams[0];
      f.mesh.position.set(...a); f.mesh.lookAt(...a.map((v, i) => 2 * v - b[i])); f.len = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); f.w = w; f.life = f.max = life; f.mesh.material.color.set(color); f.mesh.visible = true;
    }
    function burst(p, color, n, speed, size) {
      for (let i = 0; i < n; i++) { const b = fx.bits[fx.bi], a = rnd() * 6.28, u = rnd() * 1.4 - .4; Object.assign(b, { life: .4 + rnd() * .7, x: p[0], y: p[1], z: p[2], vx: Math.cos(a) * speed * rnd(), vy: u * speed, vz: Math.sin(a) * speed * rnd(), s: size * (.4 + rnd()), r: rnd() * 6 }); fx.mesh.setColorAt(fx.bi, cl.set(color)); fx.bi = (fx.bi + 1) % 320; }
      fx.mesh.instanceColor.needsUpdate = true;
    }

    function render(s, dt) {
      const t = s.time;
      camera.position.set(...s.cam.p); camera.rotation.set(s.cam.pitch, s.cam.yaw, s.cam.roll || 0, 'YXZ');
      const seen = new Set();
      for (const p of s.players) {
        if (p.dead) continue;
        seen.add(p.id);
        let g = droids.get(p.id);
        if (!g || g.key !== keyOf(p)) { if (g) scene.remove(g); g = droid(p); droids.set(p.id, g); }
        const v = Math.hypot(p.x - g.position.x, p.z - g.position.z), soft = Math.min(1, dt * 10); if (v < 2) g.walk += v;
        g.amp += (Math.min(1, v / Math.max(dt, .001) / 5) - g.amp) * soft; g.air += ((p.ground ? 0 : 1) - g.air) * soft;
        g.visible = true; g.position.set(p.x, p.y, p.z); g.rotation.y = p.yaw; g.head.rotation.x = SIM.clamp(p.pitch, -.6, .6);
        if (g.legs) g.legs.forEach((l, i) => { const a = g.walk * 2.2 + i * Math.PI, w = g.amp * (1 - g.air); l.rotation.x = Math.sin(a) * .75 * w + g.air * (i ? .9 : .3); l.knee.rotation.x = -Math.max(0, Math.cos(a)) * 1.1 * w - .06 - g.air * (i ? 1.3 : .8); });
        if (g.wheel) g.wheel.rotation.x = -g.walk / .3;
        g.guns.forEach((w, i) => { w.visible = i === p.w; w.rotation.x = p.pitch; });
        g.aura.visible = !!(p.shield || p.power); g.aura.material.color.set(p.power ? MAGENTA : CYAN); g.aura.rotation.y = t * 2;
      }
      for (const [id, g] of droids) if (!seen.has(id)) { g.visible = false; if (!s.ids.has(id)) { scene.remove(g); g.aura.material.dispose(); droids.delete(id); } }
      (s.bubus || []).forEach((b, i) => poseBubu(bubus[i] || (bubus[i] = bubu(i)), b, t)); bubus.forEach((g, i) => { if (!s.bubus || !s.bubus[i]) g.visible = false; });
      shots.forEach((g, i) => { const p = s.shots[i]; g.visible = !!p; if (p) { g.position.set(p[0], p[1], p[2]); g.rotation.set(t * 9, t * 7, 0); } });
      items.forEach((g, i) => { g.visible = s.items[i] !== '0'; g.rotation.y = t * 1.6 + i; g.position.y = map.items[i].p[1] + .75 + Math.sin(t * 2 + i) * .08; });
      for (const p of pads) {
        const k = SIM.padPhase(p.def, s.tick), to = p.def.to[k], want = Math.atan2(p.def.p[0] - to[0], p.def.p[2] - to[2]); p.turn.rotation.y += SIM.wrap(want - p.turn.rotation.y) * Math.min(1, dt * 12);
        const left = 1 - (s.tick * SIM.STEP / SIM.tune.pad_flip) % 1; p.ring.scale.setScalar(.35 + .65 * left); p.ring.material.color.set(left < .2 ? AMBER : CYAN);
      }
      // The factory at work
      belts.forEach((b, i) => { b.material.map.offset.x = -map.belts[i].dir * t * SIM.tune.belt_speed / (38 / 12) % 1; });
      if (parcels) parcels.spots.forEach((p, i) => { const b = map.belts[p.belt]; let x = p.x, z = p.z; if (b) { const w = b.max[0] - b.min[0]; x = b.min[0] + ((p.x + b.dir * t * SIM.tune.belt_speed) % w + w) % w; z = (b.min[1] + b.max[1]) / 2 + p.z; } parcels.setMatrixAt(i, mt.compose(v0.set(x, .14, z), qt.setFromEuler(eu.set(0, p.r, 0)), sc.setScalar(1))); }); if (parcels) parcels.instanceMatrix.needsUpdate = true;
      if (melt) melt.material.map.offset.set(t * .02, Math.sin(t * .3) * .06); pistons.forEach((p, i) => { p.position.y = -1.6 + Math.pow(Math.abs(Math.sin(t * .8 + i * 1.57)), 4) * 1.1; });
      bulbs.state.forEach((b, i) => bulbs.setColorAt(i, cl.copy(b.c).multiplyScalar(b.on === 0 ? .08 : b.on === 2 && Math.sin(t * 13 + i * 5) * Math.sin(t * 3.1 + i) < 0 ? .12 : quality === 2 ? 1.8 : 1.1))); bulbs.instanceColor.needsUpdate = true;
      const sp = snow.geometry.attributes.position; for (let i = 0; i < sp.count; i++) { let y = sp.getY(i) - dt * (1.1 + (i % 7) * .12); if (y < snow.low[i]) y = snow.high; sp.setY(i, y); sp.setX(i, sp.getX(i) + Math.sin(t + i) * dt * .2); } sp.needsUpdate = true;
      // Effects
      for (const f of fx.beams) if (f.life > 0) { f.life -= dt; const k = Math.max(0, f.life / f.max); f.mesh.scale.set(f.w * k, f.w * k, f.len); f.mesh.visible = f.life > 0; }
      for (const f of fx.booms) if (f.life > 0) { f.life -= dt; const k = 1 - Math.max(0, f.life) / .35; f.mesh.scale.setScalar(.5 + 3.2 * Math.sqrt(k)); f.mesh.material.opacity = (1 - k) * .8; f.mesh.visible = f.life > 0; }
      fx.light = Math.max(0, fx.light - dt * 4); boomLight.intensity = fx.light * 260;
      fx.bits.forEach((b, i) => { if (b.life <= 0 && !b.on) return; b.life -= dt; b.on = b.life > 0; b.vy -= 14 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; fx.mesh.setMatrixAt(i, mt.compose(v0.set(b.x, b.y, b.z), qt.setFromEuler(eu.set(b.r + t * 8, b.r, t * 5)), sc.setScalar(b.on ? b.s : 0))); }); fx.mesh.instanceMatrix.needsUpdate = true;
      // The weapon in hand
      hand.visible = !!s.hand;
      if (s.hand) {
        if (hand.color !== s.hand.color || hand.clothes !== s.hand.clothes) { hand.color = s.hand.color; hand.clothes = s.hand.clothes; hand.guns.forEach((g, i) => g.traverse(o => { if (o.kind === 'tint') o.material = coat(i, hand.color); if (o.kind === 'sleeve') o.material = suit(hand.color, hand.clothes); if (o.kind === 'glow') o.material = glow(hand.color > 15 ? COLORS[hand.color] : CYAN); })); }
        if (hand.w !== s.hand.w) { hand.w = s.hand.w; hand.swap = 1; }
        hand.swap = Math.max(0, hand.swap - dt * 5); hand.kick = Math.max(0, hand.kick - dt * 7); hand.bob += s.hand.speed * dt * 1.1;
        hand.guns.forEach((g, i) => { g.visible = i === hand.w; });
        const k = hand.kick * [.018, .07, .1][hand.w], g = hand.guns[hand.w], mv = g.move, ready = s.hand.ready;
        hand.position.set(.185 + Math.sin(hand.bob) * .006, -.165 + Math.abs(Math.cos(hand.bob)) * .006 - hand.swap * .2, -.34 + k); hand.rotation.set(k * 1.6 - hand.swap * .7, .07, 0);
        g.show(s.hand.ammo); hand.spin = Math.max(hand.spin - dt * 26, hand.kick > .3 ? 24 : 0);
        if (mv.spin) { mv.spin.rotation.z += hand.spin * dt; mv.roll.rotation.x -= hand.spin * dt * .35; }
        if (mv.load) { const a = SIM.clamp((ready - .3) / .6, 0, 1); mv.load.visible = s.hand.ammo > 0 && ready > .3; mv.load.position.z = (1 - a * a * (3 - 2 * a)) * .32; } // the next parcel slides up the tube
        if (mv.rings) { mv.rings.position.z = (1 - ready) * .16; mv.rings.rotation.z = 0; }
        hand.flash.visible = hand.kick > .55; hand.flash.position.set(...TIPS[hand.w]).multiplyScalar(GUN_SIZE); hand.flash.scale.setScalar([.13, .24, .2][hand.w] * (.7 + hand.kick * .5)); hand.flash.rotation.z = Math.floor(t * 60) * 2.4;
      }
      if (composer) composer.render(dt); else renderer.render(scene, camera);
    }

    function figures() { // the check's line-up: every unit, weapon and item, side by side
      scene = null; quality = 1; m = { paint: solid({ vertexColors: true, roughness: .38 }), gun: GUNKIT.materials(1) }; glowMat.clear(); tints.clear(); suits.clear(); window.BUBU.prepare(1);
      const s = new T.Scene(); s.background = new T.Color(0x343a46); s.environment = environment(); s.add(new T.HemisphereLight(0xffffff, 0x806040, 2.5)); const l = new T.DirectionalLight(0xffffff, 3); l.position.set(2, 5, 6); s.add(l);
      scene = s; camera.position.set(0, 1.45, 5.3); camera.rotation.set(0, 0, 0); hand && (hand.visible = false);
      const out = [], put = (g, x, y, name, ry = 0, k = 1) => { g.position.set(x, y, 0); g.rotation.y = ry; g.scale.setScalar(k); s.add(g); out.push([name, x, y]); };
      const a = droid({ bot: 0, color: 0, look: window.BUBU.lookOf(0) }), b = droid({ bot: 1, color: 1 }); for (const d of [a, b]) { d.aura.visible = false; d.guns.forEach((g, i) => { g.visible = i === 0; }); }
      put(a, -3.6, 1.15, 'Operaio (giocatore)', Math.PI + .5, 1.1); put(b, -1.0, 1.15, 'Unità di collaudo (bot)', Math.PI + .5, 1.1);
      ['Grandine', 'Maglio', 'Ago'].forEach((n, i) => put(GUNKIT.build(i, m.gun, glow(CYAN), coat(i)), 1.1 + i * 1.6, 2.2, n, Math.PI / 2 + .3, 1.2));
      [['hp', 'Riparazione'], ['ar', 'Corazza'], ['ammo', 'Munizioni'], ['power', 'Turno Doppio']].forEach(([k, n], i) => put(thing(k), -3.6 + i * 2.4, .1, n, k === 'ar' ? Math.PI + .4 : .4, 1));
      [0, 1].forEach(i => { const g = bubu(i); poseBubu(g, { x: 0, y: 0, z: 0, yaw: 0, home: true }, .4); g.disc.visible = g.shaft.visible = false; put(g, i ? 4.6 : 2.4, 3.15, i ? 'Bubu Rosso' : 'Bubu Blu', Math.PI, .95); });
      camera.updateMatrixWorld(); resize(); (function again() { renderer.render(s, camera); requestAnimationFrame(again); })();
      return out.map(([n, x, y]) => { v0.set(x, y - (y === 1.15 ? .1 : .55), 0).project(camera); return [n, (v0.x + 1) / 2, (1 - v0.y) / 2]; });
    }
    addEventListener('resize', resize);
    return {
      build, render, figures, setMap(next) { map = next; build(quality); }, beam, burst, colors: COLORS.map(css), get quality() { return quality; },
      boom(p) { const f = fx.booms.find(f => f.life <= 0) || fx.booms[0]; f.life = .35; f.mesh.position.set(...p); fx.light = 1; boomLight.position.set(...p); burst(p, 0xffa040, 18, 9, .12); burst(p, 0xa3202c, 8, 6, .2); },
      kick() { hand.kick = 1; },
      project(p) { v0.set(...p).applyMatrix4(camera.matrixWorldInverse); const behind = v0.z > 0; v0.applyMatrix4(camera.projectionMatrix); return [behind ? -v0.x : v0.x, behind ? -1 : v0.y, behind]; }, // screen place, -1..1
      tip(p, yaw, pitch, w) { const g = TIPS[w]; return v0.set(.3 + g[0], 1.14 + g[1], -.42 + g[2]).applyEuler(eu.set(0, yaw, 0)).add(new T.Vector3(p[0], p[1], p[2])).toArray(); },
      handTip() { camera.updateMatrixWorld(true); return hand.localToWorld(v0.set(...TIPS[Math.max(0, hand.w)]).multiplyScalar(GUN_SIZE)).toArray(); },
      slower() { if (scale <= .55) return false; scale *= .82; resize(); return true; },
      software() { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|basic render|software/i.test(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''); },
    };
  };
})();
