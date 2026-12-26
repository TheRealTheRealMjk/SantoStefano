// PROTOTYPE - NOT FOR PRODUCTION
// Map 2: the old town, closed for the holidays. A frozen canal down the middle, arcades, houses you can walk through, the town hall as base.
(function () {
  'use strict';
  const K = mapKit('citta', 'Città', [47, 31]), { one, two, wall, stairs, prop, item, spawn, lamp, rail, deco, glow, sign } = K, WARM = 0xffb765, COLD = 0xa9c8ff;
  // Ground, canal, bridges
  two(3, -1, -31, 47, 0, 31, 'street'); one(-4, -5, -31, 4, -4, 31, 'stone'); two(3, -4, -31, 4, -1, 31, 'stone'); K.M.deco.push({ min: [-3, -1.6, -31], max: [3, -1.45, 31], mat: 'ice' });
  one(-3, -.4, -4, 3, 0, 4, 'stone'); two(-3, -.4, 24, 3, 0, 28, 'stone');
  for (const [a, b] of [[-24, -4], [4, 24], [28, 30.3], [-30.3, -28]]) two(3, 0, a, 3.35, .85, b, 'stone');
  rail(-3, -3.92, 3, -3.92, 0, 'stone'); rail(-3, 24.08, 3, 24.08, 0, 'stone'); rail(-3, 27.92, 3, 27.92, 0, 'stone');
  // The edge of town: tall house fronts
  two(46.3, 0, -31, 47, 12, 31, 'houseC'); two(-47, 0, 30.3, 47, 12, 31, 'houseD');
  for (const y of [5, 8.4]) K.windows('x', 30.28, -31, 31, y, 3.4); K.windows('z', 46.28, -28, 28, 9.6, 3.4);

  // House A: bar and grocer's below, flat above
  const A0 = 6.5, A1 = 22.5, X0 = 10.5, X1 = 24.5;
  wall('z', X0, A0, A1, 0, 4, 'houseA', [[9, 12], [17, 20], [13, 16, 1]]); wall('z', X1, A0, A1, 0, 4, 'houseA', [[13, 16], [8, 11, 1], [17, 19, 1]]);
  wall('x', A0, X0, X1, 0, 4, 'houseA', [[19, 22], [12, 17, 1]]); wall('x', A1, X0, X1, 0, 4, 'houseA', [[12, 15]]); wall('x', 14.5, X0, X1, 0, 3.6, 'plaster', [[16, 19]]);
  K.slab(6, 6.3, 24.7, 22.7, 3.6, 4, 'wood', [[15, 20, 23, 22]], two); stairs(15, 20, 23, 22, '-x', 0, 'wood'); rail(15, 19.9, 23, 19.9, 4); rail(23.1, 20, 23.1, 22.3, 4);
  wall('z', X0, A0, A1, 4, 8, 'houseA', [[14, 17], [8, 11, 1], [18.5, 21, 1]]); wall('z', X1, A0, A1, 4, 8, 'houseA', [[8, 11, 1], [13, 16, 1]]); wall('x', A0, X0, X1, 4, 8, 'houseA', [[15, 17], [19, 22, 1]]); wall('x', A1, X0, X1, 4, 8, 'houseA', [[12, 14, 1]]); wall('z', 18.5, A0, 19.5, 4, 8, 'plaster', [[10, 13]]);
  // House B: covered market below, workshop and flat above
  const B0 = -22.5, B1 = -4.5;
  wall('z', X0, B0, B1, 0, 4, 'houseB', [[-9, -6], [-19, -16], [-14, -11, 1]]); wall('z', X1, B0, B1, 0, 4, 'houseB', [[-21, -18]]);
  wall('x', B1, X0, X1, 0, 4, 'houseB', [[12, 15], [17, 21, 1]]); wall('x', B0, X0, X1, 0, 4, 'houseB', [[14, 17], [19, 22, 1]]); wall('z', 17.5, B0, B1, 0, 3.6, 'plaster', [[-13, -10], [-20, -18]]);
  K.slab(6, -22.7, 24.7, -4.3, 3.6, 4, 'wood', [[22, -16, 24, -8]], two); stairs(22, -16, 24, -8, '-z', 0, 'wood'); rail(21.9, -16, 21.9, -8, 4); rail(22, -7.9, 24.3, -7.9, 4);
  wall('z', X0, B0, B1, 4, 8, 'houseB', [[-17, -14], [-9, -6, 1], [-21, -19, 1]]); wall('z', X1, B0, B1, 4, 8, 'houseB', [[-21, -18, 1]]); wall('x', B1, X0, X1, 4, 8, 'houseB', [[15, 17], [19, 22, 1]]); wall('x', B0, X0, X1, 4, 8, 'houseB', [[12, 15, 1], [18, 21, 1]]); wall('x', -12.5, X0, 20.5, 4, 8, 'plaster', [[13, 16]]);
  two(10.2, 8, 6.2, 24.8, 8.4, 22.8, 'roof'); two(10.2, 8, -22.8, 24.8, 8.4, -4.2, 'roof'); prop('gable', 17.5, 8.4, 14.5, 0, [15.4, 17.4]); prop('gable', 17.5, 8.4, -13.5, 0, [15.4, 19.4]);
  // Arcades along the canal, with a terrace on top; the covered passage between the houses; the upper bridges
  for (const z of [7, 12, 18, 22.3, -4.8, -10, -20, -22.3]) two(6.1, 0, z - .3, 6.7, 3.6, z + .3, 'stone');
  for (const [a, b] of [[6.3, 14], [17, 22.7], [-22.7, -17], [-14, -4.3]]) rail(6.1, a, 6.1, b, 4); for (const z of [6.4, 22.6, -22.6, -4.4]) rail(6.1, z, 10.3, z, 4);
  two(14, 3.6, -4.3, 18, 4, 6.3, 'stone'); rail(14.1, -4.3, 14.1, 6.3, 4); rail(17.9, -4.3, 17.9, 6.3, 4);
  two(-6, 3.6, 14, 6, 4, 17, 'wood'); rail(-6, 14.08, 6, 14.08, 4); rail(-6, 16.92, 6, 16.92, 4);

  // Town hall (the base): hall with a dais, gallery, balcony over the square
  wall('z', 33.5, -10.5, 10.5, 0, 4, 'hall', [[-2, 2, 0, 3.2], [-8, -5, 1], [5, 8, 1]], 'stone'); wall('z', 33.5, -10.5, 10.5, 4, 9, 'hall', [[-2, 2], [-8, -5, 1], [5, 8, 1]], 'stone');
  wall('x', 10.5, 33.5, 46.5, 0, 9, 'hall', [[34, 37]], 'stone'); wall('x', -10.5, 33.5, 46.5, 0, 9, 'hall', [[38, 41]], 'stone');
  two(33.2, 3.6, -10.3, 38, 4, 10.3, 'marble'); stairs(38, 8, 46, 10, '-x', 0, 'marble'); rail(37.9, -10.3, 37.9, 7.9, 4); two(31, 3.6, -3, 33.3, 4, 3, 'stone'); rail(31.1, -3, 31.1, 3, 4);
  two(40, 0, -4, 41, .5, 4, 'marble'); two(41, 0, -4, 46.3, 1, 4, 'marble'); two(33.2, 9, -10.8, 46.8, 9.4, 10.8, 'roof'); K.mat(34, -1.2, 40, 1.2, 0, 'carpet'); K.mat(34, -10.2, 46.2, 10.2, 0, 'marble');
  for (const z of [-6, 6]) two(38.6, 0, z - .35, 39.3, 3.6, z + .35, 'stone');
  // Corner blocks: garage and bakery, dwellings above
  wall('z', 33.5, 14.5, 30.5, 0, 4, 'houseD', [[19, 23, 0, 3], [25, 28, 1]]); wall('x', 14.5, 33.5, 46.5, 0, 4, 'houseD', [[41, 44], [36, 39, 1]]); wall('x', 22.5, 38.5, 46.5, 0, 3.6, 'plaster', [[40, 43]]); two(33.2, 3.6, 14.2, 47, 10, 31, 'houseD');
  wall('z', 33.5, -30.5, -14.5, 0, 4, 'houseA', [[-19, -16], [-27, -23, 1]]); wall('x', -14.5, 33.5, 46.5, 0, 4, 'houseA', [[36, 39], [41, 44, 1]]); wall('z', 40.5, -30.5, -14.5, 0, 3.6, 'plaster', [[-22, -19]]); two(33.2, 3.6, -31, 47, 10, -14.2, 'houseA');
  for (const y of [5, 7.6]) { K.windows('z', 33.17, 17, 28, y, 3.4); K.windows('z', 33.17, -28, -17, y, 3.4); K.windows('x', 14.17, 36, 45, y); K.windows('x', -14.17, 36, 45, y); }

  // Floors and ceilings indoors
  K.mat(10.7, 6.7, 24.3, 14.3, 0, 'marble'); K.mat(10.7, 14.7, 24.3, 22.3, 0, 'wood'); K.mat(10.7, -22.3, 24.3, -4.7, 0, 'stone'); K.mat(33.7, 14.7, 46.3, 30.3, 0, 'stone'); K.mat(33.7, -30.3, 46.3, -14.7, 0, 'marble');
  for (const [a, b] of [[6.7, 22.3], [-22.3, -4.7]]) deco(10.7, 7.94, a, 24.3, 7.99, b, 'wood'); deco(33.7, 8.94, -10.3, 46.3, 8.99, 10.3, 'plaster');

  // Streets
  prop('fountain', 28.5, 0, 16); prop('tree', 28.8, 0, -8.5, 0, 7.5); prop('car', 28, 0, 27, 0, 0xa8322c); prop('car', 20, 0, 28.6, 0, 0x3a5a78); prop('van', 13, 0, -28.4, 0, 0xd8d2c4); prop('car', 27, 0, -27.5, 1, 0x4d6b4a); prop('car', 38, 0, 27, 0, 0xc9a23a);
  for (const [x, z, r] of [[26, 5, 1], [26, -4.5, 1], [32, 12, 1], [4.6, -7, 1], [4.6, 20.5, 1], [32.3, -13, 0]]) prop('bench', x, 0, z, r);
  for (const [x, z] of [[25.6, 10], [25.6, -13], [32, -20], [31.6, 22.5], [4.4, 5], [4.4, -23], [9, 26], [12, 1]]) { prop('post', x, 0, z); lamp(x, 4.6, z, WARM, 5, 13, ''); }
  prop('stall', 27.5, 0, -18.5, 0, 0xa8322c); prop('stall', 30.8, 0, -22, 3, 0x2f6b4f); prop('stall', 21, 0, 1.2, 0, 0xc98a2a); prop('stall', 30.5, 0, 8.5, 1, 0x3a5a78); for (const [x, z] of [[9.2, 4.4], [24, 24.2], [32.6, 14], [11.5, -24]]) prop('bin', x, 0, z);
  prop('table', 8.4, 0, 10.4); prop('table', 8.4, 0, 14.8);
  // Indoors
  prop('bar', 21.5, 0, 9, 1); prop('table', 13, 0, 9); prop('table', 13, 0, 12); prop('table', 17.5, 0, 11.5); prop('shelf', 12.3, 0, 15.2); prop('shelf', 21, 0, 15.2, 2); prop('shelf', 13.2, 0, 18.3, 0); prop('checkout', 21.5, 0, 18, 0);
  prop('stand', 13, 0, -11, 0); prop('stand', 14, 0, -14.6, 0); prop('stand', 13, 0, -20.6, 0); prop('stand', 15, 0, -7.6, 1); prop('shelf', 20, 0, -16.5, 1); prop('crate', 19, 0, -6); prop('crate', 19, 0, -21.4); prop('crate', 20.3, 0, -21.4);
  prop('sofa', 14, 4, 12, 2); prop('table', 14, 4, 9.6); prop('shelf', 11.1, 4, 12.5, 3); prop('bed', 22, 4, 8.6, 1); prop('wardrobe', 23.7, 4, 11.9, 1); prop('sofa', 21.5, 4, 17.8, 0); prop('vending', 12, 4, 18.1, 2, 0x8a8f96);
  prop('bed', 12, 4, -7, 0); prop('wardrobe', 18.6, 4, -11.9, 0); prop('table', 18.5, 4, -8); prop('stand', 14, 4, -17.5, 1); prop('crate', 19, 4, -20.5); prop('shelf', 17.5, 4, -13.1, 2); prop('sofa', 22.6, 4, -18.6, 0);
  prop('bench', 36, 0, -5, 1); prop('bench', 36, 0, 5, 1); prop('planter', 39, 0, -9.7); prop('teacher', 44.8, 1, -2.7, 1); prop('tree', 45, 1, 2.8, 0, 3); prop('sofa', 35.2, 4, -7, 1); prop('shelf', 35.4, 4, 9.9);
  prop('shelf', 45.8, 0, 18, 1); prop('crate', 36, 0, 16.4); prop('crate', 37.3, 0, 16.2); prop('crate', 45.2, 0, 28.6); prop('stand', 36.6, 0, -20.6, 1); prop('shelf', 37, 0, -29.9, 2); prop('stand', 44, 0, -25, 0); prop('pallet', 45.4, 0, -18.4, 1);
  // Light indoors
  for (const [x, y, z] of [[13.5, 2.9, 10.5], [20, 2.9, 10.5], [14, 2.9, 17.5], [21.5, 2.9, 17], [14, 2.9, -8], [14, 2.9, -17], [20, 2.9, -9], [20, 2.9, -19], [14, 6.9, 10], [21.5, 6.9, 11], [14, 6.9, 18], [21.5, 6.9, 17], [14.5, 6.9, -8.5], [14.5, 6.9, -17], [21, 6.9, -17], [8, 3, 10], [8, 3, 19], [8, 3, -8], [8, 3, -18], [16, 3, 1]]) lamp(x, y, z, WARM, 3.4, 10, 'bulb');
  for (const z of [-7, 0, 7]) { lamp(42, 7.6, z, 0xffe0b0, 5, 14, 'bulb'); lamp(35.8, 7.4, z, WARM, 3, 9, 'bulb'); } lamp(35.8, 2.9, -7, WARM, 3, 9, 'bulb'); lamp(35.8, 2.9, 7, WARM, 3, 9, 'bulb');
  for (const [x, z] of [[37, 18.5], [43, 18.5], [40, 26.5], [37, -18], [37, -26], [44, -18], [44, -27]]) lamp(x, 3.3, z, COLD, 3.4, 10);
  sign(['MUNICIPIO'], 0xffcf80, 33.24, 7.9, 0, -Math.PI / 2, 5, .9); sign(['BAR CENTRALE'], 0xff6a5a, 10.26, 3.3, 14.6, -Math.PI / 2, 2.8, .5); sign(['MERCATO COPERTO'], 0x7ee0b0, 10.26, 3.3, -12.4, -Math.PI / 2, 2.9, .5); sign(['PANIFICIO', 'CHIUSO PER PANETTONE'], 0xffcf80, 33.24, 3.3, -21, -Math.PI / 2, 3.4, .55); sign(['GARAGE'], 0x9fd0ff, 33.24, 3.45, 21, -Math.PI / 2, 2.6, .45);
  sign(['SALDI SUGLI AVANZI'], 0xff6aa8, 17.5, 7.2, 6.24, Math.PI, 5, .8);
  for (const z of [3, 10, -16, 21]) K.garland([24.8, 6.6, z], [33.2, 6.8, z - 2], 1.2); K.garland([6.2, 6.4, 8], [-6.2, 6.4, 8], 1.4); K.garland([6.2, 6.4, 21], [-6.2, 6.4, 21], 1.4); K.garland([13, 6.8, 5], [22, 6.8, -4], 1.1);

  item('power', 0, 0, 0); item('maglio', 16, 4, 1); item('maglio', 28.5, 0, 12.2); item('maglio', 38, 0, -22.5); item('ago', 8, 4, -12); item('ago', 43, 0, 25);
  item('hp', 14.5, 0, 12); item('hp', 19.5, 0, -8.6); item('hp', 21, 4, 14); item('hp', 28, 0, -23); item('ar', 36, 4, 0); item('ar', 0, 4, 15.5); item('ammo', 15, 0, 25.5); item('ammo', 30.5, 0, -3.5); item('ammo', 14, 4, -20.5);
  spawn(43.5, 1, 3, 1.2); spawn(36, 4, 6, 1.6); spawn(43, 0, -8, 2.2); spawn(38, 0, 19, 1.4); spawn(44, 0, 17, 1.4); spawn(37, 0, -24, 2); spawn(44, 0, -21, 1.8); spawn(29, 0, 24, .8); spawn(30, 0, -28.5, 2.4); spawn(21, 4, 14.5, 1.5);
  K.pad(4.8, 0, -11.5, [-8, 4, -11.5], [0, 4, -15.5]); K.pad(29, 0, 5, [32.2, 4, 0], [16, 4, 3]);
  K.done({ cam: [0, 7, 29, 0, -.16], bases: [[43.5, 1, 0], [-43.5, 1, 0]], hazards: [{ min: [-3, -4, -31], max: [3, -1, 31] }], look: {
    sky: 0x0b1430, fog: [0x141d38, 45, 150], sun: [0x9db8ff, 1.5, [-22, 40, 16]], ambient: [0x8fa8e0, 0x3a3026, .32], skyLight: [.50, .62, 1.0, 1.15], snow: 1100, falls: 14,
    mats: { street: ['cobble', '#4d5158', 4], stone: ['stone', '#8f8a80', 3], ice: ['ice', '#7fa6c4', 6], houseA: ['stucco', '#b5714a', 5], houseB: ['stucco', '#b39a5c', 5], houseC: ['stucco', '#7d5a58', 6], houseD: ['stucco', '#6f7f86', 6], hall: ['stone', '#b8a88c', 4], plaster: ['plaster', '#c9bda6', 4], wood: ['planks', '#7a5638', 3], roof: ['tiles', '#7a3d2c', 3], marble: ['checker', '#c8c0b2', 4], carpet: ['cloth', '#7c1f26', 2], rail: ['bars', '#23272e', 1], frame: ['cloth', '#4a3527', 2] } } });
})();
