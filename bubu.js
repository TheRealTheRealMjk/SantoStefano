// PROTOTYPE - NOT FOR PRODUCTION
// The soft people of the game: Bubu and the workers (the players).
// Bubu, a cartoon friend: soft sculpted shapes, knitted jumper, short beard, fur-trimmed hat, moods. A caricature, no photograph used.
(() => {
  'use strict';
  const T = window.THREE, PI = Math.PI, { min, max, abs, sin, cos, hypot, sqrt } = Math;
  const SKIN = 0xe6a583, BLUSH = 0xdb6f5c, BEARD = 0x7d5338, HAIR = 0x3e2a1d, WHITE = 0xf4f1ea, JEANS = 0x33507e, SHOE = 0x2a2d33, LIP = 0xa8504a, MOUTH = 0x3a1013;
  const TEAMS = [{ main: 0x2476e0, deep: 0x15305f }, { main: 0xd62b28, deep: 0x611420 }], GREY = 0xb3b8be;
  const K = { skin: 0, knit: 1, denim: 2, hair: 3, plain: 4, fur: 5, work: 6, paint: 7 };

  // ---- Soft shapes: distance functions, blended, then turned into a mesh ----
  const ell = (x, y, z, a, b, c) => (X, Y, Z) => { const p = X - x, q = Y - y, r = Z - z, k = hypot(p / a, q / b, r / c), g = hypot(p / a / a, q / b / b, r / c / c); return g < 1e-6 ? -min(a, b, c) : k * (k - 1) / g; };
  const cap = (a, b, r1, r2 = r1) => { const d = b.map((v, i) => v - a[i]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => { const h = max(0, min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l)); return hypot(x - a[0] - d[0] * h, y - a[1] - d[1] * h, z - a[2] - d[2] * h) - r1 - (r2 - r1) * h; }; };
  const hoop = (y0, R, r, sz = 1) => (x, y, z) => hypot(hypot(x, z / sz) - R, y - y0) - r;
  const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; };
  const blend = (...l) => (x, y, z) => { let d = l[0](x, y, z); for (let i = 1; i < l.length; i++) { const [f, k, cut] = l[i], e = f(x, y, z); d = cut ? -join(-d, e, k) : join(d, e, k); } return d; };
  const both = f => [-1, 1].map(f);

  function surface(f, lo, hi, c) { // surface nets: one point per crossed cell, pulled onto the shape
    const n = lo.map((v, i) => Math.ceil((hi[i] - v) / c) + 2), [nx, ny, nz] = n, at = (i, j, k) => i + nx * (j + ny * k), v = new Float32Array(nx * ny * nz), id = new Int32Array(v.length).fill(-1), P = [], N = [], I = [];
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[at(i, j, k)] = f(lo[0] + i * c, lo[1] + j * c, lo[2] + k * c);
    const e = .003, corner = [0, 1, 2, 3, 4, 5, 6, 7].map(b => [b & 1, b >> 1 & 1, b >> 2]);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let s = 0, m = 0, x = 0, y = 0, z = 0; const q = corner.map(([a, b, d]) => v[at(i + a, j + b, k + d)]); q.forEach(d => { if (d < 0) s++; });
      if (!s || s === 8) continue;
      for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) { const b = a | bit; if (b === a || q[a] < 0 === q[b] < 0) continue; const h = q[a] / (q[a] - q[b]); x += corner[a][0] + (bit === 1 ? h : 0); y += corner[a][1] + (bit === 2 ? h : 0); z += corner[a][2] + (bit === 4 ? h : 0); m++; }
      let p = [lo[0] + (i + x / m) * c, lo[1] + (j + y / m) * c, lo[2] + (k + z / m) * c], g;
      for (let r = 0; r < 2; r++) { g = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]; const l = hypot(...g) || 1; g = g.map(w => w / l); if (!r) { const d = max(-c * .6, min(c * .6, f(...p))); p = p.map((w, t) => w - g[t] * d); } }
      id[at(i, j, k)] = P.length / 3; P.push(...p); N.push(...g);
    }
    const quad = (a, b, d, e2, flip) => { if (min(a, b, d, e2) < 0) return; if (flip) I.push(a, d, b, a, e2, d); else I.push(a, b, d, a, d, e2); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const o = v[at(i, j, k)] < 0;
      if (o !== v[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !o);
      if (o !== v[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !o);
      if (o !== v[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !o);
    }
    return { P, N, I };
  }
  const solid = g => { const ix = g.index ? [...g.index.array] : [...g.attributes.position.array.keys()].slice(0, g.attributes.position.count); return { P: [...g.attributes.position.array], N: [...g.attributes.normal.array], I: ix }; };
  const tube = (pts, r) => solid(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 14, r, 7));

  // paint(x, y, z) gives [colour, kind, a, b]: a is the stripe for wool, the length for fur; b the stitches around, or how much hair grows
  const tone = new T.Color(), tone2 = new T.Color();
  const mix = (a, b, k) => tone.set(a).lerp(tone2.set(b), max(0, min(1, k))).clone();
  function weld(list, shells) {
    const P = [], N = [], C = [], M = [], S = [], I = [];
    for (const [s, paint] of list) {
      const n = s.P.length / 3, paints = Array.from({ length: n }, (_, i) => paint(s.P[i * 3], s.P[i * 3 + 1], s.P[i * 3 + 2]));
      const layer = (h, keep) => { const o = P.length / 3; for (let i = 0; i < n; i++) { const [c, k, a = 0, b = 0] = paints[i], q = c.isColor ? c : tone.set(c); P.push(s.P[i * 3], s.P[i * 3 + 1], s.P[i * 3 + 2]); N.push(s.N[i * 3], s.N[i * 3 + 1], s.N[i * 3 + 2]); C.push(q.r, q.g, q.b); M.push(k, a, b); S.push(h); } for (let i = 0; i < s.I.length; i += 3) if (!keep || keep(s.I[i]) || keep(s.I[i + 1]) || keep(s.I[i + 2])) I.push(o + s.I[i], o + s.I[i + 1], o + s.I[i + 2]); };
      layer(0);
      if (shells) { const hairy = i => paints[i][1] === K.fur || (paints[i][1] === K.hair && paints[i][3] > .3); if (paints.some((_, i) => hairy(i))) for (let h = 1; h <= shells; h++) layer(h / shells, hairy); }
    }
    const g = new T.BufferGeometry(), put = (k, v, n) => g.setAttribute(k, new T.Float32BufferAttribute(v, n)); put('position', P, 3); put('normal', N, 3); put('color', C, 3); put('aMat', M, 3); put('aShell', S, 1); g.setIndex(I); return g;
  }

  // ---- Wool, denim, beard and fur, drawn by the graphics card ----
  function cloth(quality, main, deep, clothes = 0) {
    const m = quality ? new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0 }) : new T.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uMain: { value: new T.Color(main) }, uDeep: { value: new T.Color(deep) }, uGrey: { value: new T.Color(GREY) }, uSuit: { value: clothes } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMat; attribute float aShell; varying vec3 vMat, vObj; varying float vShell;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat; vObj = position; vShell = aShell; transformed += normal * aShell * aMat.y * step(2.5, aMat.x); transformed.y -= aShell * aShell * aMat.y * .35 * step(2.5, aMat.x);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vMat, vObj; varying float vShell; uniform vec3 uMain, uDeep, uGrey; uniform float uSuit; float bump = 0.;
        float h31(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
        float soft(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { float k = vMat.x, near = 1. - smoothstep(.0015, .005, length(fwidth(vObj))), n = soft(vObj * 38.);
          if (k < .5) diffuseColor.rgb *= .95 + .1 * n;
          else if (k < 1.5) {
            float b = floor(vMat.y), a = atan(vObj.x, vObj.z) / 6.2831853, c = a * vMat.z, h;
            diffuseColor.rgb = b < .5 || b > 4.5 || (b > 1.5 && b < 2.5) ? uDeep : b > 2.5 && b < 3.5 ? uMain : uGrey;
            if (b < .5 || b > 4.5) h = abs(sin(c * 3.1415927 * 1.0)); else { float s = abs(fract(c) - .5) * 2., v = fract(vObj.y / .0155 + s * .85); h = (1. - pow(abs(v - .5) * 2., 2.)) * (1. - pow(abs(s - .5) * 2., 4.)); }
            h = mix(.62, h, near); bump = h * .0042; diffuseColor.rgb *= (.5 + .62 * h) * (.88 + .24 * n);
          } else if (k < 2.5) {
            if (abs(uSuit - 1.) < .5) diffuseColor.rgb = uMain * .8;
            float t = sin((vObj.x + vObj.y * 1.4 + vObj.z) * 900.) * near, worn = soft(vObj * 14.);
            diffuseColor.rgb *= .78 + .45 * worn + .07 * t; float seam = (1. - smoothstep(.0015, .003, abs(abs(vObj.z) - .006))) * step(.35, fract(vObj.y * 55.)) * near; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .3, .07), seam * vMat.z); bump = t * .0004;
          } else if (k > 6.5) { diffuseColor.rgb = uMain * (.92 + .16 * n); }
          else if (k > 5.5) { // a work jacket in the team's colour, with pale safety bands; 1 body, 2 sleeve, 3 cap, 4 its rib
            float part = vMat.y, t = sin((vObj.x + vObj.y + vObj.z) * 700.) * near, band = 0., dark = 0., x = abs(vObj.x);
            vec3 base = uMain, pale = vec3(.74, .76, .62); float y = vObj.y, front = step(vObj.z, 0.), groove = 1.;
            if (part < 2.5 && uSuit > .5) {
              if (uSuit < 1.5) { // dungarees over a pale shirt
                float bib = max(step(y, 1.1), max(step(y, mix(1.2, 1.31, front)) * step(x, .118), step(.066, x) * step(x, .112)));
                base = mix(vec3(.6, .56, .46), uMain, part < 1.5 ? bib * step(y, 1.44) : 0.); pale = vec3(.75, .5, .15); if (part < 1.5) { band = front * step(length(vec2(x - .089, y - 1.285)), .015); dark = front * step(abs(y - 1.24), .003) * step(x, .06) * .8; }
              } else if (uSuit < 2.5) { // a festive jumper
                float a = part < 1.5 ? atan(vObj.x, vObj.z) * 3.2 : atan(vObj.x, vObj.y) * 2., v = part < 1.5 ? y - 1.24 : (vMat.z - .35) * .3, zig = (abs(fract(a) - .5) - .25) * .07;
                pale = vec3(.8, .78, .7); band = step(abs(v - zig - .045), .011) + step(abs(v - zig + .045), .011) + step(length(vec2((fract(a + .5) - .5) * .13, v + .012)), .013) + step(length(vec2((fract(a) - .5) * .13, v - .012)), .013);
                dark = part < 1.5 ? max(step(1.448, y), step(y, .985)) * .7 : step(.86, vMat.z) * .7; groove = .84 + .16 * abs(sin((part < 1.5 ? y : vMat.z * .3) * 260.)) * near + .16 * (1. - near);
              } else { // a padded gilet over dark sleeves
                if (part < 1.5) { float q = abs(fract(y / .066) - .5) * 2.; groove = 1.06 - .5 * pow(q, 6.); dark = front * step(x, .007); } else { dark = .62 + .3 * step(.86, vMat.z); }
              }
            } else if (part < 1.5) { band = step(1.09, vObj.y) * step(vObj.y, 1.14) + step(1.14, vObj.y) * step(.098, x) * step(x, .138) * step(vObj.y, 1.425); dark = max(step(vObj.z, 0.) * step(x, .007), max(step(1.448, vObj.y), step(vObj.y, .985)) * .75); }
            else if (part < 2.5) { band = step(.4, vMat.z) * step(vMat.z, .56); dark = step(.86, vMat.z) * step(vMat.z, 1.2) * .75; }
            else if (part > 3.5) dark = .45;
            diffuseColor.rgb = mix(mix(base, uDeep, dark) * groove * (.8 + .35 * n + .05 * t), pale * (.94 + .06 * t), clamp(band, 0., 1.)); bump = t * .0003;
          } else if (k > 2.5 && (k < 3.5 || k > 4.5)) {
            float fur = step(4.5, k), f = mix(260., 150., fur); vec3 p = vObj * f + n * 1.5; float r = h31(floor(p)), d = length(fract(p) - .5);
            if (vShell > 0. && (r < vShell * .9 || d > .85 - vShell * .5 || (fur < .5 && vMat.z < .3 + r * .5))) discard;
            diffuseColor.rgb *= mix(mix(.95 + .1 * n, .72 + .5 * r, clamp(vMat.z, 0., 1.)), .74 + .3 * vShell + .08 * r, fur);
          } }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${quality ? `if (bump > 0.) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float d = dot(sx, r1) * faceDirection; vec3 g = sign(d) * (dFdx(bump) * r1 + dFdy(bump) * r2); normal = normalize(abs(d) * normal - g); }` : ''}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * (.05 + .4 * pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.)); // soft light through skin and wool`);
      window.LOOK.lit(s);
    };
    m.customProgramCacheKey = () => 'bubu' + (quality ? 1 : 0);
    return m;
  }

  // ---- The parts ----
  const flat = (c, k = K.plain, a, b) => () => [c, k, a, b];
  const step = (a, b, x) => { const h = max(0, min(1, (x - a) / (b - a))); return h * h * (3 - 2 * h); };
  const stripe = (v, cuts) => { let i = 0; while (i < cuts.length - 1 && v > cuts[i + 1]) i++; return i + (v - cuts[i]) / (cuts[i + 1] - cuts[i] || 1) * .999; };
  const EYE = [.067, .232, -.137];

  function face(x, y, z) { // skin, blush, beard and hair are painted on one head
    const X = abs(x), beard = step(.18, .168, X) * max(step(.012, -.012, y - (.098 + 1.05 * max(0, X - .055))) * step(.075, .03, z) * step(-.012, .012, y), step(.082, .066, X) * step(.012, -.004, y - (.15 - X * .35)) * step(.112, .122, y) * step(-.14, -.155, z));
    const hair = max(step(.0, .025, z - .2 + y * .75) * step(.06, .1, y) * step(.196, .186, X + (z < .05 ? .02 : 0)), step(.275, .3, y + z * .25));
    const red = max(step(.075, 0, hypot(X - .108, y - .165, z + .14)) * .75, step(.05, 0, hypot(x, y - .18, z + .215)) * .55, X > .18 ? .45 : 0);
    if (hair > .5 && hair >= beard) return [mix(SKIN, HAIR, hair * 1.2), K.hair, .009, hair];
    if (beard > .02) return [mix(SKIN, BEARD, beard * .82), K.hair, .0085, beard];
    return [mix(SKIN, BLUSH, red), K.hair, .0085, 0]; // bare skin is the same stuff with no hair on it: no seam at the edge
  }
  const store = {};
  function shapes(quality) {
    const low = quality === 0; if (store[low]) return store[low];
    const c = low ? 2.1 : 1.4, shells = low ? 0 : 6, S = (f, lo, hi, cell) => surface(f, lo, hi, cell * c), o = {};
    const sides = f => both(s => f(s));
    o.body = weld([
      [S(blend(ell(0, .7, -.02, .25, .2, .225), [ell(0, .89, 0, .2, .16, .16), .12], ...sides(s => [ell(s * .165, .945, 0, .085, .07, .08), .07]), [hoop(.565, .205, .032, .9), .02], [hoop(1.035, .088, .024), .014]), [-.3, .5, -.28], [.3, 1.09, .26], .0135), (x, y) => [GREY, K.knit, stripe(y, [.5, .595, .675, .775, .9, 1.012, 1.1]), 74]],
      [S(blend(ell(0, .52, 0, .2, .1, .18), ...sides(s => [ell(s * .09, .47, .02, .1, .09, .13), .05])), [-.23, .36, -.22], [.23, .64, .22], .016), flat(JEANS, K.denim, 0, 0)],
    ], 0);
    o.head = weld([
      [S(blend(ell(0, .23, .012, .178, .195, .184), [ell(0, .125, -.028, .17, .122, .158), .07], ...sides(s => [ell(s * .098, .152, -.115, .066, .056, .056), .04]), [cap([0, .07, .03], [0, -.05, .015], .088), .05], [ell(0, .045, -.135, .05, .035, .042), .05],
        ...sides(s => [ell(s * EYE[0], EYE[1], -.2, .042, .034, .05), .03, 1]), [cap([0, .24, -.172], [0, .19, -.205], .015, .022), .035], [ell(0, .18, -.214, .036, .032, .032), .02], ...sides(s => [ell(s * .03, .171, -.196, .02, .017, .022), .014]),
        ...sides(s => [ell(s * .186, .2, .012, .022, .05, .036), .014]), ...sides(s => [ell(s * .21, .203, -.006, .016, .03, .02), .012, 1])), [-.23, -.09, -.27], [.23, .45, .22], .0098), face],
    ], low ? 0 : 4);
    const hat = blend(cap([0, .34, .012], [0, .43, .02], .163, .128), [cap([0, .43, .02], [.075, .515, .045], .125, .074), .06]);
    o.hat = weld([[S((x, y, z) => max(hat(x, y, z) + .0025 * sin(y * 95 + x * 22), .325 - y), [-.2, .3, -.19], [.2, .62, .21], .0125), flat(0, K.knit, 3.5, 60)], [S((x, y, z) => hoop(.345, .163, .034)(x, y, z - .012), [-.23, .29, -.21], [.23, .4, .24], .013), flat(WHITE, K.fur, .026)]], shells);
    o.tip = weld([[S(blend(cap([0, 0, 0], [.095, -.045, .02], .073, .05), [cap([.095, -.045, .02], [.135, -.15, .03], .05, .026), .04]), [-.1, -.2, -.1], [.2, .1, .11], .012), flat(0, K.knit, 3.5, 26)], [S(ell(.14, -.19, .03, .046, .046, .046), [.07, -.26, -.04], [.21, -.12, .1], .011), flat(WHITE, K.fur, .03)]], shells);
    const eye = (r, c1, a) => [solid(new T.SphereGeometry(r, 20, 8, 0, 2 * PI, 0, a).rotateX(-PI / 2)), flat(c1)];
    o.eye = weld([[solid(new T.SphereGeometry(.046, 22, 16)), flat(0xf7f5f0)], eye(.0466, 0x23424f, .5), eye(.0469, 0x5b8ea3, .43), eye(.0472, 0x0a0a0c, .24), [solid(new T.SphereGeometry(.0076, 8, 6).translate(.012, .015, -.0425)), flat(0xffffff)]]);
    o.lid = weld([[solid(new T.SphereGeometry(.0496, 22, 9, 0, 2 * PI, 0, PI / 2)), flat(0xdc9474, K.skin)], [solid(new T.TorusGeometry(.0496, .0024, 5, 26).rotateX(PI / 2)), flat(0x3a2419)]]);
    o.under = weld([[solid(new T.SphereGeometry(.0488, 22, 7, 0, 2 * PI, PI * .5, PI / 2)), flat(0xe09c7c, K.skin)]]);
    o.brow = both(s => weld([[S(blend(cap([s * -.032, -.004, -.004], [0, .006, -.006], .0088, .0105), [cap([0, .006, -.006], [s * .036, -.004, .012], .0105, .006), .01]), [-.06, -.03, -.03], [.06, .03, .03], .0055), flat(HAIR, K.hair, .007, 1)]], low ? 0 : 3));
    const lips = pts => [tube(pts, .0062), flat(LIP)];
    o.mouths = [
      weld([[S((x, y, z) => max(ell(0, .012, .008, .058, .05, .026)(x, y, z), y - .012 - x * x * 3), [-.07, -.05, -.03], [.07, .04, .04], .0045), (x, y) => [y > -.004 ? 0xfbf8ef : y < -.022 && abs(x) < .03 ? 0xc45a5a : MOUTH, K.plain]], lips([[-.06, .024, .006], [-.03, .014, -.013], [0, .012, -.019], [.03, .014, -.013], [.06, .024, .006]])]), // a grin
      weld([[S(ell(0, -.004, .008, .032, .036, .026), [-.05, -.055, -.03], [.05, .05, .04], .0045), (x, y) => [y > .018 ? 0xfbf8ef : MOUTH, K.plain]], [solid(new T.TorusGeometry(.033, .0065, 7, 22).scale(1, 1.1, 1).translate(0, -.004, -.008)), flat(LIP)]]), // a scream
      weld([lips([[-.04, -.016, .002], [-.02, -.002, -.008], [0, .002, -.011], [.02, -.002, -.008], [.04, -.016, .002]]), [S(ell(0, -.016, .002, .026, .011, .016), [-.04, -.035, -.02], [.04, .005, .025], .005), flat(LIP)]]), // a sulk
    ];
    const wool = cuts => (x, y) => [GREY, K.knit, 4.999 - stripe(-y, cuts), 24];
    o.upper = weld([[S(blend(cap([0, .0, 0], [0, -.17, 0], .078, .066), [hoop(-.13, .066, .008), .02]), [-.1, -.26, -.1], [.1, .1, .1], .0125), wool([-.1, .07, .4])]]);
    o.fore = weld([[S(blend(cap([0, 0, 0], [0, -.125, 0], .066, .053), [hoop(-.155, .038, .017), .012], [hoop(-.035, .06, .01), .02]), [-.1, -.2, -.1], [.1, .09, .1], .0115), (x, y) => [GREY, K.knit, y > -.005 ? 3.5 : 2.999 - stripe(-y, [.005, .075, .137, .3]), 22]]]);
    o.hand = both(s => weld([[S(blend(ell(0, -.045, 0, .024, .042, .038), [cap([0, 0, 0], [0, -.03, 0], .026), .02], ...[-1.5, -.5, .5, 1.5].flatMap(i => [[cap([0, -.075, i * .0195], [s * -.012, -.105 + abs(i) * .005, i * .023], .0118, .0112), .008], [cap([s * -.012, -.105 + abs(i) * .005, i * .023], [s * -.03, -.122 + abs(i) * .006, i * .023], .0112, .0095), .006]]), [cap([0, -.035, -.03], [s * -.018, -.07, -.06], .014, .011), .014]), [-.07, -.15, -.09], [.07, .04, .07], .0062), (x, y) => [mix(SKIN, BLUSH, step(-.09, -.13, y) * .45), K.skin]]]));
    o.thigh = weld([[S(cap([0, 0, 0], [0, -.21, 0], .1, .078), [-.13, -.32, -.13], [.13, .13, .13], .015), flat(JEANS, K.denim, 0, 1)]]);
    o.shin = weld([
      [S(blend(cap([0, 0, 0], [0, -.17, 0], .078, .07), [hoop(-.075, .07, .009), .03]), [-.11, -.27, -.11], [.11, .1, .11], .0145), flat(JEANS, K.denim, 0, 1)], [S(hoop(-.205, .068, .019), [-.11, -.24, -.11], [.11, -.17, .11], .012), flat(0x7d97bd, K.denim)],
      [S(blend(cap([0, -.2, .01], [0, -.235, .01], .05), [ell(0, -.255, -.055, .06, .042, .11), .05]), [-.08, -.31, -.19], [.08, -.13, .08], .011), flat(SHOE)],
      [S(blend(cap([0, -.283, .035], [0, -.283, -.105], .052, .06), [ell(0, -.283, -.12, .06, .02, .05), .01]), [-.09, -.36, -.19], [.09, -.21, .11], .011), flat(WHITE)],
      ...[0, 1, 2].map(i => [tube([[-.034, -.226 - i * .006, -.055 - i * .026], [0, -.21 - i * .008, -.058 - i * .026], [.034, -.226 - i * .006, -.055 - i * .026]], .0052), flat(WHITE)]),
    ]);
    return store[low] = o;
  }

  // ---- One Bubu, with joints ----
  function make(team, quality) {
    const o = shapes(quality), wool = cloth(quality, TEAMS[team].main, TEAMS[team].deep), gloss = quality ? new T.MeshStandardMaterial({ vertexColors: true, roughness: .12, metalness: 0 }) : new T.MeshLambertMaterial({ vertexColors: true });
    const g = new T.Group(), rig = new T.Group(); g.add(rig);
    const bone = (to, x, y, z, geo, mat = wool) => { const j = new T.Group(); j.position.set(x, y, z); if (geo) { const m = new T.Mesh(geo, mat); m.castShadow = quality > 0 && [o.body, o.head, o.hat, o.upper, o.thigh, o.shin].includes(geo); j.add(m); } to.add(j); return j; };
    bone(rig, 0, 0, 0, o.body); const head = bone(rig, 0, 1.06, 0, o.head), hat = bone(head, 0, 0, 0, o.hat); hat.rotation.x = .1; const tip = bone(hat, .085, .522, .048, o.tip);
    const eyes = both(s => { const e = bone(head, s * EYE[0], EYE[1], EYE[2]); return { ball: bone(e, 0, 0, 0, o.eye, gloss), lid: bone(e, 0, 0, 0, o.lid), under: bone(e, 0, 0, 0, o.under) }; }), brows = both(s => bone(head, s * .07, .292, -.176, o.brow[s < 0 ? 0 : 1]));
    const mouths = o.mouths.map(m => bone(head, 0, .098, -.186, m)), arms = both(s => { const a = bone(rig, s * .215, .93, 0, o.upper), f = bone(a, 0, -.17, 0, o.fore); return { a, f, h: bone(f, 0, -.165, 0, o.hand[s < 0 ? 0 : 1]) }; }), legs = both(s => { const a = bone(rig, s * .1, .5, 0, o.thigh); return { a, f: bone(a, 0, -.2, 0, o.shin) }; });
    const s = { t: null, x: 0, z: 0, run: 0, sx: 0, sz: 0, vx: 0, vz: 0, m: {} };
    g.pose = (b, t) => { // b: x, y, z, yaw, ride, home
      const first = s.t === null, dt = first ? 0 : min(.05, max(0, t - s.t)); s.t = t;
      let wx = 0, wz = 0; if (dt > 0) { wx = (b.x - s.x) / dt; wz = (b.z - s.z) / dt; if (hypot(wx, wz) > 60) wx = wz = 0; } s.x = b.x; s.z = b.z;
      const side = wx * cos(b.yaw) - wz * sin(b.yaw), ahead = -wx * sin(b.yaw) - wz * cos(b.yaw), speed = min(1, hypot(wx, wz) / 8);
      s.run += (speed - s.run) * min(1, dt * 8);
      const pull = (k, goal) => { const v = 'v' + k; s[v] += ((goal - s['s' + k]) * 90 - s[v] * 7) * dt; s['s' + k] += s[v] * dt; }; // the hat's tip is on a spring
      const mood = b.ride ? 1 : b.home ? 0 : 2, bounce = b.ride ? sin(t * 13) * (.25 + s.run) : sin(t * 2.4 + team);
      pull('x', max(-.9, min(.9, -ahead * .07)) + bounce * .16); pull('z', max(-.9, min(.9, -side * .07)) + (mood === 1 ? sin(t * 9) * .15 * s.run : 0));
      tip.rotation.set(s.sx, 0, s.sz);
      const ease = (k, v) => s.m[k] = first || s.m[k] === undefined ? v : s.m[k] + (v - s.m[k]) * min(1, dt * 11);
      const shut = (t * .31 + team * .4) % 1 < .035 && mood !== 1 ? 1 : 0, lid = shut ? -1.05 : ease('lid', [.82, 1.05, .12][mood]), look = ease('look', [sin(t * .7 + team) * .3, sin(t * 3.1) * .4, sin(t * .5) > 0 ? .5 : -.5][mood]);
      eyes.forEach(e => { e.lid.rotation.x = lid; e.under.rotation.x = ease('under', [-.22, -.75, -.3][mood]) * (shut ? .3 : 1); e.ball.rotation.set(ease('up', [0, .08, -.05][mood]), look, 0); });
      const lift = ease('lift', [.01, .016, -.01][mood]), tilt = ease('tilt', [.14, .42, -.42][mood]); brows.forEach((e, i) => { const k = i ? 1 : -1; e.position.y = .292 + lift; e.rotation.z = -k * tilt; });
      mouths.forEach((e, i) => { e.visible = i === mood; }); mouths[1].scale.y = .85 + .25 * abs(sin(t * 8));
      const w = sin(t * 7 + team), f = sin(t * 13);
      if (mood === 0) { rig.position.set(0, .012 * sin(t * 2.4 + team), 0); rig.rotation.set(0, 0, w * .02); }
      if (mood === 1) { rig.position.set(0, .62 + f * .02 * (1 + s.run * 2), .5); rig.rotation.set(-.14 + s.run * .06, 0, sin(t * 6.5) * .05 * s.run); }
      if (mood === 2) { rig.position.set(0, -.375, .1); rig.rotation.set(.08, 0, 0); }
      const A = (i, k) => arms[i][k].rotation, L = (i, k) => legs[i][k].rotation;
      if (mood === 0) { A(0, 'a').set(0, 0, -.42); A(0, 'f').set(.35, 0, .12); A(1, 'a').set(0, 0, 2.2 + w * .08); A(1, 'f').set(0, 0, .3 + w * .38); }
      if (mood === 1) { A(0, 'a').set(1.5, 0, .2); A(0, 'f').set(.25, 0, .5); A(1, 'a').set(.25, 0, 2.35 + f * .16); A(1, 'f').set(0, 0, sin(t * 13 + 1) * .5); }
      if (mood === 2) { A(0, 'a').set(.5, 0, -.42); A(0, 'f').set(.7, 0, .5); A(1, 'a').set(1.5, 0, .65 + w * .06); A(1, 'f').set(1.25 + w * .3, 0, 0); }
      for (const i of [0, 1]) { const k = i ? 1 : -1, d = sin(t * 13 + i * 2.4) * s.run;
        if (mood === 0) { L(i, 'a').set(0, 0, k * .04); L(i, 'f').set(0, 0, k * -.04); } if (mood === 1) { L(i, 'a').set(1.2 + d * .12, 0, k * .5); L(i, 'f').set(-.75 + d * .4, 0, 0); } if (mood === 2) { L(i, 'a').set(1.5, 0, k * .28); L(i, 'f').set(-.12, 0, 0); } }
      head.rotation.set(ease('nod', [0, .06, -.12][mood]) + (mood === 1 ? f * .05 * s.run : 0), ease('turn', mood === 1 ? -.35 : sin(t * .9 + team) * .22), mood === 0 ? w * .05 : mood === 1 ? sin(t * 6.5 + 1) * .08 : 0);
    };
    return g;
  }

  // ---- The workers: the players. Four faces, each in any hat, clothes, skin and team; they stand on y 0, face -z and hold the gun at GUN ----
  const GUN = [.2, 1.14, -.38], TROUSERS = 0x3a424f, GLOVE = 0xa9753c, BOOT = 0x4a3324, SOLE = 0x17181b;
  const SKINS = [0xf0bd9c, 0xe3a683, 0xc98a5e, 0xa86b43, 0x7a4a30, 0x54311f];
  const PEOPLE = [ // look: face, hat, clothes, skin (indices, as in sim.js LOOKS); this one is worn by who has not chosen
    { look: [0, 0, 0, 1], hair: 0x5a3a24, iris: 0x5b8ea3, beard: 'whiskers', jaw: 1.06 },
    { look: [1, 1, 0, 4], hair: 0x15110f, iris: 0x4a2a16, tail: true, jaw: .92 },
    { look: [2, 1, 0, 2], hair: 0x1e1916, iris: 0x3d2817, beard: 'full', jaw: 1.04 },
    { look: [3, 0, 0, 0], hair: 0xb5552a, iris: 0x4d7a4a, tail: true, glasses: true, jaw: .94 },
  ];
  const grip = blend(cap([.046, -.13, .14], [.05, -.235, .19], .036, .034), [cap([0, -.13, .185], [0, -.22, .225], .034, .036), .03], // the right hand closed on the gun's handle, in the gun's own space
    ...[0, 1, 2, 3].flatMap(i => [[cap([.05, -.118 - i * .036, .085 + i * .012], [-.03, -.118 - i * .036, .072 + i * .012], .0215, .02), .007], [cap([-.03, -.118 - i * .036, .072 + i * .012], [-.052, -.118 - i * .036, .115 + i * .012], .02, .018), .007]]), [cap([.045, -.09, .17], [-.046, -.08, .12], .024, .018), .012]);
  const kept = {};
  function workers(quality) {
    const low = quality === 0; if (kept[low]) return kept[low];
    const cells = k => (f, lo, hi, cell) => surface(f, lo.map(v => v - cell * k), hi.map(v => v + cell * k), cell * k), S = cells(low ? 3 : 2), F = cells(low ? 2.4 : 1.6), L = cells(2), H = cells(low ? 2 : 1.25), // body, face and gloves, legs, the hand seen from close up
      bare = (s, top) => { const I = []; for (let i = 0; i < s.I.length; i += 3) if (min(...[0, 1, 2].map(k => s.P[s.I[i + k] * 3 + 1])) < top) I.push(s.I[i], s.I[i + 1], s.I[i + 2]); s.I = I; return s; }, // nothing is kept under the hat
      sides = f => both(s => f(s)), leather = (x, y, z) => [mix(GLOVE, 0x5d3d1e, step(.35, .8, abs(sin(x * 23 + y * 31 + z * 27))) * .35), K.plain];
    const add = (p, q, k = 1) => p.map((v, i) => v + q[i] * k), toward = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const sleeve = (a, e, w) => { // shoulder, elbow, wrist
      const all = [a, e, w], lo = [0, 1, 2].map(i => min(...all.map(p => p[i])) - .1), hi = [0, 1, 2].map(i => max(...all.map(p => p[i])) + .1), d = add(w, e, -1), l = d.reduce((s, v) => s + v * v, 0);
      return [S(blend(cap(a, e, .073, .06), [cap(e, w, .06, .047), .025], [cap(toward(e, w, .9), toward(e, w, .97), .053), .008]), lo, hi, .0125), (x, y, z) => [0xffffff, K.work, 2, ((x - e[0]) * d[0] + (y - e[1]) * d[1] + (z - e[2]) * d[2]) / l]];
    };
    const mitt = [.185, 1.02, -.49], o = {};
    o.body = weld([
      [S(blend(ell(0, 1.18, .005, .18, .25, .13), [ell(0, 1.33, 0, .2, .12, .125), .08], ...sides(s => [ell(s * .195, 1.375, 0, .075, .07, .078), .06]), [hoop(.965, .148, .024, .84), .025], [hoop(1.468, .072, .022), .022]), [-.31, .9, -.2], [.31, 1.53, .2], .0125), flat(0xffffff, K.work, 1)],
      [S(blend(ell(0, .89, .005, .158, .115, .13), ...sides(s => [ell(s * .085, .85, .005, .085, .08, .1), .05])), [-.2, .74, -.17], [.2, 1.03, .18], .015), flat(TROUSERS, K.denim, 0, 0)],
      [S(cap([0, 1.44, .012], [0, 1.52, .002], .056), [-.08, 1.36, -.08], [.08, 1.6, .09], .013), flat(0x23262c)], // the neck, in a dark roll-neck
      sleeve([.225, 1.37, 0], [.36, 1.08, .1], add(GUN, [.02, -.2, .27])), sleeve([-.225, 1.37, 0], [-.27, 1.07, -.22], add(mitt, [-.075, -.02, .05])),
      [F((x, y, z) => grip(x - GUN[0], y - GUN[1], z - GUN[2]), add(GUN, [-.09, -.3, .03]), add(GUN, [.1, -.04, .28]), .0085), leather],
      [F(blend(ell(mitt[0] - .03, mitt[1] - .01, mitt[2], .05, .036, .055), ...[0, 1, 2, 3].map(i => [cap(add(mitt, [.02, -.012, .045 - i * .034]), add(mitt, [.095, .045, .04 - i * .034]), .021, .018), .01]), [cap(add(mitt, [-.05, 0, .03]), add(mitt, [-.05, .06, -.005]), .022, .018), .012]), add(mitt, [-.12, -.08, -.12]), add(mitt, [.15, .11, .1]), .0095), leather],
      ...sides(s => [S(ell(s * .12, .985, -.118, .042, .05, .028), [s * .12 - .06, .92, -.17], [s * .12 + .06, 1.05, -.07], .012), flat(0x2a2d33)]), // pouches on the belt
    ]);
    o.thigh = weld([[L(cap([0, 0, 0], [0, -.4, 0], .098, .07), [-.13, -.5, -.13], [.13, .13, .13], .016), flat(TROUSERS, K.denim, 0, 1)]]);
    o.shin = weld([
      [L(blend(cap([0, 0, 0], [0, -.27, .005], .071, .064), [hoop(-.265, .058, .016), .02]), [-.1, -.36, -.1], [.1, .1, .1], .0145), flat(TROUSERS, K.denim, 0, 1)],
      [L(ell(0, -.01, -.058, .054, .07, .03), [-.07, -.1, -.11], [.07, .08, -.01], .012), flat(0x1d2026)], // knee pad
      [L(blend(cap([0, -.29, .005], [0, -.39, .005], .055, .058), [ell(0, -.415, -.075, .06, .05, .115), .05]), [-.09, -.49, -.21], [.09, -.21, .09], .0125), flat(BOOT)],
      [L(blend(cap([0, -.448, .03], [0, -.448, -.125], .06, .064), [ell(0, -.448, -.05, .058, .02, .1), .01]), [-.09, -.53, -.21], [.09, -.37, .11], .0125), flat(SOLE)],
    ].map(([s, paint], i) => { if (i === 3) for (let k = 1; k < s.P.length; k += 3) s.P[k] = max(-.47, min(-.428, s.P[k])); return [s, paint]; })); // a flat sole
    o.heads = PEOPLE.map(p => {
      let tan = 0;
      const E = [.05, .203, -.112], skull = blend(ell(0, .215, .008, .132, .152, .146), [ell(0, .112, -.032, .092 * p.jaw, .085, .098), .07], [cap([0, .08, .03], [0, -.04, .012], .06, .064), .035], ...sides(s => [ell(s * .07, .15, -.088, .042, .036, .036), .035]), ...sides(s => [cap([s * .025, .243, -.132], [s * .083, .24, -.105], .012), .022]),
        ...sides(s => [ell(s * E[0], E[1], -.155, .033, .025, .036), .018, 1]), [cap([0, .2, -.143], [0, .165, -.17], .0115, .0185), .022], ...sides(s => [ell(s * .019, .16, -.157, .013, .011, .014), .01]), ...sides(s => [ell(s * .137, .19, .012, .015, .036, .026), .012]), [ell(0, .068, -.115, .03, .024, .025), .03]);
      const skin = (x, y, z) => [mix(tan, mix(tan, 0xb8402e, .32), max(step(.055, 0, hypot(abs(x) - .078, y - .155, z + .12)), step(.035, 0, hypot(x, y - .167, z + .175)) * .8, abs(x) > .13 ? .6 : 0)), K.skin];
      const shell = (t, region) => (x, y, z) => max(skull(x, y, z) - t - .0035 * sin(x * 90 + y * 34) * sin(y * 70 + z * 60), region(x, y, z)), hair = flat(p.hair, K.hair, 0, 1);
      const list = [[bare(F(skull, [-.18, -.12, -.21], [.18, .4, .18], .0092), .3), skin], [bare(F(shell(.013, (x, y, z) => max(-.012 - z + max(0, .2 - y) * .25, .085 + z * -.1 - y, .024 - hypot(abs(x) - .14, (y - .19) * .7, z - .012))), [-.18, .04, -.06], [.18, .4, .2], .0105), .3), hair]];
      if (p.beard === 'full') list.push([F(shell(.017, (x, y, z) => max(y - .118 - max(0, abs(x) - .05) * 1.05, z - .03, .018 - y, .03 - hypot(x * .72, (y - .112) * 1.7, z + .15))), [-.17, -.03, -.2], [.17, .24, .06], .0092), hair]);
      if (p.beard) list.push([F(blend(cap([0, .14, -.158], [.034, .133, -.146], .0135, .0125), [cap([.034, .133, -.146], [.06, .112, -.122], .0125, .006), .008], [cap([0, .14, -.158], [-.034, .133, -.146], .0135, .0125), .008], [cap([-.034, .133, -.146], [-.06, .112, -.122], .0125, .006), .008]), [-.09, .09, -.19], [.09, .17, -.09], .0065), hair]);
      if (p.tail) list.push([F(blend(ell(0, .2, .155, .042, .042, .036), [cap([0, .19, .175], [.012, .09, .205], .042, .037), .02], [cap([.012, .09, .205], [0, -.02, .185], .037, .014), .02]), [-.08, -.06, .09], [.09, .27, .27], .011), hair]);
      for (const s of [-1, 1]) {
        const e = [s * E[0], E[1], E[2]], ball = (r, a, col, dx = 0) => [solid(new T.SphereGeometry(r, low ? 8 : 14, low ? 2 : 3, 0, 2 * PI, 0, a).rotateX(-PI / 2).rotateY(dx).translate(...e)), flat(col)];
        list.push([solid(new T.SphereGeometry(.0315, low ? 8 : 14, low ? 6 : 9).translate(...e)), flat(0xf4f1ea)], ball(.0319, .52, 0x1d1a18), ball(.0322, .45, p.iris), ball(.0325, .24, 0x08080a), [solid(new T.SphereGeometry(.0048, 6, 5).translate(e[0] + .009, e[1] + .011, e[2] - .0305)), flat(0xffffff)]);
        list.push([solid(new T.SphereGeometry(.0342, low ? 8 : 14, 4, 0, 2 * PI, 0, PI / 2).rotateX(.34).rotateZ(s * -.08).translate(...e)), () => [mix(tan, 0x6a2a20, .16), K.skin]]);
        list.push([F(blend(cap([s * .02, .246, -.151], [s * .052, .259, -.145], .0085, .0092), [cap([s * .052, .259, -.145], [s * .088, .248, -.118], .0092, .005), .008]), [s * .054 - .055, .22, -.18], [s * .054 + .055, .285, -.09], .0056), hair]);
        if (p.glasses) list.push([solid(new T.TorusGeometry(.036, .0042, low ? 4 : 5, low ? 12 : 20).scale(1.08, .92, 1).rotateY(s * -.16).translate(s * .054, .2, -.158)), flat(0x1c1d22)], [tube([[s * .092, .205, -.15], [s * .13, .21, -.08], [s * .146, .205, .01]], .0036), flat(0x1c1d22)]);
      }
      if (p.glasses) list.push([tube([[-.016, .206, -.167], [0, .211, -.172], [.016, .206, -.167]], .0036), flat(0x1c1d22)]);
      const lip = () => [mix(tan, 0x8a2f2c, .5), K.plain]; list.push([tube([[-.036, .121, -.126], [-.016, .114, -.14], [.004, .1135, -.143], [.022, .117, -.138], [.038, .127, -.123]], .0052), lip], [tube([[-.022, .1055, -.134], [0, .102, -.139], [.022, .107, -.134]], .0062), lip]);
      const worn = {}; // the same face in each skin, painted when somebody first wears it
      const crown = weld([[F(shell(.019, (x, y, z) => .286 + max(0, -z) * .06 - y), [-.18, .26, -.19], [.18, .42, .2], .0105), hair]]);
      return { crown, skin: i => worn[i] || (tan = SKINS[i], worn[i] = weld(list)) };
    });
    const ribs = (x, z) => sin(Math.atan2(x, z) * 34);
    o.hats = [
      weld([[F((x, y, z) => max(blend(ell(0, .268, .006, .163, .145, .176), [cap([0, .4, -.09], [0, .402, .09], .018), .016], ...sides(s => [cap([s * .052, .394, -.085], [s * .052, .396, .085], .011), .012]))(x, y, z), .258 - y), [-.2, .24, -.21], [.2, .45, .21], .0115), flat(0xffffff, K.paint)],
        [F((x, y, z) => max(ell(0, .262, -.022, .182, .022, .222)(x, y, z), -ell(0, .2, .006, .13, .2, .14)(x, y, z)), [-.21, .22, -.27], [.21, .31, .23], .0095), flat(0xffffff, K.paint)], [F(ell(0, .325, -.158, .034, .026, .02), [-.05, .28, -.2], [.05, .37, -.12], .01), flat(0xf3efe2)]]), // a lamp, long flat
      weld([[F((x, y, z) => max(ell(0, .275, .012, .158, .152, .168)(x, y, z) + .0022 * sin(Math.atan2(x, z) * 34), .27 - y), [-.19, .24, -.19], [.19, .46, .21], .0115), flat(0xffffff, K.work, 3)], [F((x, y, z) => ell(0, .279, .008, .17, .037, .178)(x, y, z) + .0025 * sin(Math.atan2(x, z) * 34), [-.2, .22, -.2], [.2, .34, .21], .011), flat(0xffffff, K.work, 4)], [F(ell(0, .435, .02, .034, .032, .034), [-.05, .39, -.03], [.05, .48, .07], .012), flat(0xffffff, K.work, 4)]]),
      weld([[F((x, y, z) => max(blend(ell(0, .268, .012, .152, .128, .163), [ell(0, .3, -.06, .125, .09, .085), .05])(x, y, z), .262 - y), [-.18, .24, -.19], [.18, .42, .2], .0115), flat(0xffffff, K.work, 3)], // a peaked cap
        [F((x, y, z) => max(ell(0, .262 - z * z * .35, -.14, .118, .013, .135)(x, y, z), z + .1), [-.15, .22, -.3], [.15, .3, -.08], .0085), flat(0xffffff, K.work, 4)], [F(ell(0, .397, .012, .018, .011, .018), [-.03, .38, -.02], [.03, .415, .05], .008), flat(0xffffff, K.work, 4)]]),
      weld([[F(blend(ell(0, .4, -.01, .032, .03, .03), ...sides(s => [cap([s * .03, .405, -.01], [s * .1, .445, -.01], .02, .046), .012]), ...sides(s => [cap([s * .015, .395, -.03], [s * .06, .372, -.105], .015, .02), .01]), ...sides(s => [ell(s * .1, .447, -.035, .024, .022, .028), .01, 1])), [-.18, .33, -.15], [.18, .52, .06], .0095), flat(0xffffff, K.paint)]]), // the bow off a present
      null,
    ];
    o.hand = weld([[H(grip, [-.09, -.3, .03], [.1, -.04, .28], .0065), leather], [H(cap([.012, -.2, .235], [.03, -.27, .4], .047, .062), [-.07, -.36, .16], [.12, -.12, .48], .01), (x, y, z) => [0xffffff, K.work, 2, (z - .235) / .3]]]);
    return kept[low] = o;
  }
  function worker(look, mat, quality) { // look: [face, hat, clothes, skin]; the clothes are in mat
    const o = workers(quality), [face, hat, , skin] = look, g = new T.Group(), bone = (to, x, y, z, geo) => { const j = new T.Mesh(geo, mat); j.position.set(x, y, z); j.castShadow = quality > 0; to.add(j); return j; };
    bone(g, 0, 0, 0, o.body); g.head = bone(g, 0, 1.49, 0, o.heads[face].skin(skin)); bone(g.head, 0, 0, 0, o.hats[hat] || o.heads[face].crown); if (hat === 3) bone(g.head, 0, 0, 0, o.heads[face].crown);
    g.legs = both(s => { const hip = bone(g, s * .095, .87, 0, o.thigh); hip.knee = bone(hip, 0, -.4, 0, o.shin); return hip; });
    return g;
  }
  window.BUBU = { make, worker, lookOf: i => PEOPLE[i % PEOPLE.length].look, SKINS, cloth: (quality, c, clothes) => cloth(quality, c, new T.Color(c).multiplyScalar(.32), clothes), hand: quality => workers(quality).hand, GUN, prepare: q => { shapes(q); workers(q); } };
})();
