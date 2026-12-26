// PROTOTYPE - NOT FOR PRODUCTION
// Map 6: a snowy clearing in the Cansiglio woods. One open arena: a frozen pond in a hollow, two knolls and a log bridge, beeches and firs all around.
(function () {
  'use strict';
  const K = mapKit('cansiglio', 'Boschi del Cansiglio', [38, 24]), { M, one, two, stairs, prop, item, spawn, rail, sign } = K, WARM = 0xffb765;
  const far = (kind, x, y, z, r = 0, c) => M.props.push({ kind, p: [x, y, z], r, c });
  K.slab(-38, -24, 38, 24, -1, 0, 'snow', [[-8, -6, 8, 6]]); one(-8, -1.5, -6, 8, -.5, 6, 'ice');
  two(-39, 0, 24, 39, 1.1, 26, 'bank'); two(38, 0, -24, 40, 1.1, 24, 'bank'); two(-39, 1.1, 24, 39, 16, 25, null); two(38, 1.1, -25, 39, 16, 25, null);

  // Two knolls, half a metre a step, and the bridge from top to top over the pond
  for (let i = 0; i < 4; i++) two(-7 + i, i * .5, 7 + i, 7 - i, i * .5 + .5, 19 - i, 'snow');
  one(-1.3, 1.7, -11, 1.3, 2, 11, 'logs'); two(1.1, 2, -9.6, 1.3, 2.7, -2, 'logs'); two(1, -.5, -6.6, 1.4, 1.7, -6.2, 'logs');
  // The bases: the porch of a mountain hut
  two(29, 0, -7, 38, 1.5, 7, 'planks'); stairs(26, -4, 29, 4, '+x', 0, 'planks'); stairs(32, 7, 36, 10, '-z', 0, 'planks');
  two(37.4, 1.5, -7, 38, 5, 7, 'timber'); rail(29.1, -7, 29.1, -4, 1.5); rail(29.1, 4, 29.1, 7, 1.5); rail(29, 6.9, 32, 6.9, 1.5); rail(29, -6.9, 37.4, -6.9, 1.5);
  prop('logpile', 35.4, 1.5, -6, 0); prop('bench', 36.6, 1.5, 4.2, 1); prop('table', 31.4, 1.5, 5.4); prop('tree', 36.2, 1.5, 6, 0, 2.8);
  // Cover: the herdsmen's hut, wood piles, boulders, hay, trees
  two(15, 0, -15, 20, 2.6, -11, 'timber'); prop('snowroof', 17.5, 2.6, -13, 0); K.deco(17, 0, -10.98, 18.2, 2, -10.94, 'planks'); K.glow(15.6, 1, -10.98, 16.4, 1.7, -10.95, WARM);
  two(17, 0, 4, 24, .5, 10, 'snow'); two(18, .5, 5, 23, 1, 9, 'snow'); prop('boulder', 20.6, 1, 7);
  prop('logpile', 12, 0, -5, 1); prop('logpile', 23, 0, -3.4, 0); prop('logpile', 22.6, 1.2, -3.4, 0); prop('boulder', 13.4, 0, 2.6, 1); prop('boulder', 27, 0, -17, 0); prop('hay', 24.4, 0, -10.4); prop('hay', 25.8, 0, -10.8); prop('hay', 13, 0, 19); prop('stump', 27, 0, 7.6); prop('stump', 10.4, 0, -10.6); prop('snowman', 22, 0, 16.4, 0);
  for (const [x0, z0, x1, z1] of [[11, -9.4, 11.8, -6.8], [15.4, -7.6, 19.4, -6.8], [25.2, -8, 26, -4.8], [14.6, 1.2, 15.4, 5.4], [24.8, 4.8, 25.6, 9], [12, 9.4, 15.4, 10.2]]) { two(x0, 0, z0, x1, 2.3, z1, 'logs'); K.deco(x0 - .1, 2.3, z0 - .1, x1 + .1, 2.45, z1 + .1, 'bank'); } // stacked timber, higher than a head: it breaks the long lines of fire
  for (const [x, z, c] of [[11, -18, 10], [24, -20.6, 11], [32, -13, 10], [16, 13, 11], [28.6, 14, 10], [34.6, 18.4, 11], [21, 21.4, 10], [9.4, 6.6, 11], [28.4, -9.4, 10]]) prop('beech', x, 0, z, (x + z) & 3, c);
  for (const [x, z, h] of [[21, -17.4, 6], [34.6, -20.6, 7.5], [25.4, 18.6, 7], [35.6, 13, 6], [13.6, 22, 6]]) prop('fir', x, 0, z, 0, h);

  // The woods beyond the bank: the nearer the denser
  const rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  for (const [x0, z0, x1, z1] of [[-110, -110, 110, -24], [-110, 24, 110, 110], [-110, -24, -38, 24], [38, -24, 110, 24]]) M.deco.push({ min: [x0, -1.2, z0], max: [x1, -.03, z1], mat: 'snow' });
  for (let i = 0; i < 330; i++) { const a = i * 2.39996, d = 1.5 + rnd(i) ** 1.6 * 38, u = Math.cos(a), v = Math.sin(a), k = Math.min(39 / Math.abs(u), 25 / Math.abs(v)), x = u * (k + d), z = v * (k + d); far(i % 5 < 3 ? 'beechfar' : 'fir', x, 0, z, i & 3, i % 5 < 3 ? 10 + i % 3 : 6 + i % 4 * 1.5); }
  far('deer', 14, 1.1, 25.2, 1); far('deer', 11, 1.1, 25.4, 0); far('deer', -20, 1.1, -25.2, 3);
  K.lamp(31, 4, 0, WARM, 3.6, 12, 'bulb'); K.lamp(36.4, 4.2, -4.6, WARM, 3, 9, 'bulb'); K.lamp(36.4, 4.2, 4.6, WARM, 3, 9, 'bulb'); K.lamp(16, 1.5, -10, WARM, 2.6, 7, '');
  sign(['RIFUGIO DEGLI AVANZI', 'POLENTA FINO A ESAURIMENTO'], 0xffd080, 37.36, 4, 0, -Math.PI / 2, 6, 1.1); sign(['SILENZIO:', 'I CERVI DORMONO'], 0xffd080, 22.5, 1.7, -3.99, Math.PI, 2, .5);
  K.garland([29.2, 4.4, -7], [29.2, 4.4, 7], .7); K.garland([20, 3.2, -11], [28.4, 4.4, -9.4], .6);

  item('power', 0, 2, 0); item('maglio', 23, 0, -14.6); item('maglio', 10.6, 0, 15.6); item('ago', 0, 2, 13); item('ago', 34.6, 1.5, -2.8);
  item('hp', 5.6, -.5, 0); item('hp', 18, 0, 0); item('hp', 31, 0, 11.4); item('ar', 30, 0, -19.6); item('ammo', 13, 0, -8.4); item('ammo', 25, 0, 11.6);
  spawn(35, 1.5, 1.6, 1.5); spawn(31, 1.5, -5, 1.6); spawn(35, 0, -16, 2.2); spawn(32, 0, 16, 1); spawn(20, 0, -21.4, 2.6); spawn(17.4, 0, 18.4, .6); spawn(25.4, 0, 1.4, 1.5); spawn(9.4, 0, -21, 2.8);
  K.pad(10.4, 0, -1.4, [0, 2, -5], [31.6, 1.5, 2]); K.pad(29.4, 0, -13, [32, 1.5, -3], [2, 2, -13]);
  K.done({ cam: [19, 5.6, 15, .9, -.18], bases: [[33.4, 1.5, 0], [-33.4, 1.5, 0]], look: {
    sky: 0xb4c2d0, skyTop: 0x93a9c2, fog: [0xb4c2d0, 26, 82], sun: [0xffe6c4, 2.3, [18, 34, 20]], disc: 0, ambient: [0xdfeaf6, 0x8a94a4, .35], skyLight: [.62, .76, 1, .72], snow: 900, falls: 13,
    mats: { snow: ['powder', '#d3deea', 8], bank: ['powder', '#c2d0e0', 6], ice: ['ice', '#7fa9bd', 6], logs: ['planks', '#6d4c33', 2], planks: ['planks', '#86613f', 3], timber: ['planks', '#59402c', 3], rail: ['bars', '#4a3424', 1], frame: ['cloth', '#4a3424', 2] } } });
})();
