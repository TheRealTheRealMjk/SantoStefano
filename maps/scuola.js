// PROTOTYPE - NOT FOR PRODUCTION
// Map 4: the school, empty until January. Classrooms, corridors on two floors, a snowy courtyard, and a gym at each end as base.
(function () {
  'use strict';
  const K = mapKit('scuola', 'Scuola', [41, 27]), { one, two, wall, stairs, prop, item, spawn, lamp, rail, deco, glow, sign } = K, W = 0xeef4ff, WARM = 0xffc890;
  K.slab(-41, -27, 41, 27, -1, 0, 'lino', [[-10.3, -8.3, 10.3, 8.3]]); one(-10.3, -1, -8.3, 10.3, 0, 8.3, 'snow');
  two(40.3, 0, -27, 41, 8.4, 27, 'brick'); two(-41, 0, 26.3, 41, 8.4, 27, 'brick');
  const holes = [[-10, -8, 10, 8]]; for (const [a, b, c, d] of [[28, -10, 40.3, 10], [17, 1, 20, 9], [16, -26.3, 19, -18]]) holes.push([a, b, c, d], [-c, -d, -a, -b]);
  K.slab(-40.4, -26.4, 40.4, 26.4, 3.6, 4, 'lino2', holes); K.slab(-41, -27, 41, 27, 8, 8.4, 'ceiling', [[-10, -8, 10, 8]]);
  // Around the courtyard
  wall('z', 10.5, -8.5, 8.5, 0, 3.6, 'brick', [[-2, 2], [-7, -4, 1], [4, 7, 1]]); wall('z', 10.5, -8.5, 8.5, 4, 8, 'brick', [[-2, 2], [-7, -4, 1], [4, 7, 1]]);
  wall('x', 8.5, -10.5, 10.5, 0, 3.6, 'brick', [[-8, -5], [5, 8], [-3, 3, 1]]); wall('x', 8.5, -10.5, 10.5, 4, 8, 'brick', [[-8, -5, 1], [-2, 2, 1], [5, 8, 1]]);
  one(-10.3, 3.6, -2, 10.3, 4, 2, 'steel'); rail(-10.3, -1.92, 10.3, -1.92, 4); rail(-10.3, 1.92, 10.3, 1.92, 4); two(5.6, 0, 1.5, 6, 3.6, 1.9, 'steel');
  // Entrance hall and stairs, between corridor and gym
  for (const z of [-5, 5]) for (const y of [0, 4]) two(15.3, y, z - .3, 15.9, y + (y ? 4 : 3.6), z + .3, 'blue');
  stairs(17, 1, 20, 9, '+z', 0, 'step'); rail(16.9, 1, 16.9, 9, 4); rail(20.1, 1, 20.1, 9, 4); rail(17, .9, 20, .9, 4);
  // The gym (the base): stage, balcony, stairs along the wall
  wall('z', 23.5, -10.5, 10.5, 0, 3.6, 'yellow', [[-3, 3], [6, 8]]); wall('z', 23.5, -10.5, 10.5, 4, 8, 'yellow', [[-8, -5], [5, 8], [-2, 2, 1]]);
  wall('x', 10.5, 23.5, 40.5, 0, 8, 'gym', [[30, 33]]); wall('x', -10.5, 23.5, 40.5, 0, 8, 'gym', [[35, 38]]);
  stairs(28, -10.3, 36, -8, '-x', 0, 'step'); rail(27.9, -8, 27.9, 10.3, 4); K.mat(23.8, -10.3, 40.3, 10.3, 0, 'court');
  two(33, 0, -4.5, 34, .5, 4.5, 'stage'); two(34, 0, -4.5, 40.3, 1, 4.5, 'stage'); for (const z of [-4.7, 4.7]) deco(39.4, 1, z - .4, 40.2, 5.4, z + .4, 'curtain'); deco(39.9, 1, -4.6, 40.25, 5.4, 4.6, 'curtain'); deco(39.3, 5.1, -4.9, 40.3, 5.8, 4.9, 'curtain');
  // Ground floor rooms
  wall('z', 15.5, 10.5, 26.5, 0, 3.6, 'green', [[12, 14], [21, 24]]); wall('x', 10.5, 15.5, 23.5, 0, 3.6, 'green', []); wall('z', 28.5, 10.5, 26.5, 0, 3.6, 'plaster', [[17, 20]]);
  wall('z', 15.5, -26.5, -10.5, 0, 3.6, 'blue', [[-14, -12], [-17.8, -16, 1]]); wall('x', -10.5, 15.5, 23.5, 0, 3.6, 'blue', [[18, 21]]); wall('z', 27.5, -26.5, -10.5, 0, 3.6, 'plaster', [[-20, -17]]);
  wall('z', 10.5, 8.5, 26.5, 0, 3.6, 'yellow', [[11, 14], [20, 23], [16, 18, 1]]); wall('z', 10.5, -26.5, -8.5, 0, 3.6, 'yellow', [[-14, -11], [-23, -20], [-18, -16, 1]]);
  stairs(16, -26.3, 19, -18.3, '-z', 0, 'step'); wall('x', 18.5, -6, 6, 0, 3.6, 'plaster', [[-4, -1], [3, 5, 1]]);
  // Upper floor
  wall('z', 15.5, 10.5, 26.5, 4, 8, 'green', [[13, 16], [22, 24]]); wall('x', 10.5, 15.5, 23.5, 4, 8, 'green', [[21, 23]]); wall('z', 28.5, 10.5, 26.5, 4, 8, 'plaster', [[13, 16]]);
  wall('z', 15.5, -26.5, -10.5, 4, 8, 'blue', [[-14, -12], [-24, -21, 1]]); wall('x', -10.5, 15.5, 23.5, 4, 8, 'blue', [[19, 22]]); wall('z', 27.5, -26.5, -10.5, 4, 8, 'plaster', [[-15, -12]]); wall('x', -17.5, 15.5, 27.5, 4, 8, 'plaster', [[20, 23]]);
  rail(19.1, -26.3, 19.1, -18, 4);
  wall('z', 10.5, 8.5, 26.5, 4, 8, 'yellow', [[16, 19], [11, 13, 1]]); wall('z', 10.5, -26.5, -8.5, 4, 8, 'yellow', [[-19, -16], [-13, -11, 1]]); wall('x', 17.5, -10.5, 2, 4, 8, 'plaster', [[-6, -3]]);

  // Courtyard
  prop('tree', 6.2, 0, 5.2, 0, 7); prop('bench', 8.6, 0, 5, 1); prop('bench', -3, 0, 6.8, 0); prop('hoop', 9.9, 2.9, -3, 1); prop('snowman', 1.5, 0, 5.6, 0);
  // Corridors
  for (const [y, z] of [[0, -20], [0, 18], [4, 20], [4, -9], [4, 9]]) prop('lockers', 14.95, y, z, 1, y ? 0x3d7a62 : 0x34609a); prop('vending', 14.8, 0, -9.4, 1, 0xb5342a); prop('bench', 14.8, 0, 8.4, 1); prop('bin', 11.2, 0, 9.2); prop('lockers', 21.9, 0, -9.95, 2, 0xb8862c); prop('planter', 21.6, 0, -4.8, 1); prop('piano', 21.8, 0, 9.4, 2); prop('trophies', 22.9, 4, 1, 1); prop('bench', 21.8, 4, -4, 1);
  // Classrooms: rows of desks, the teacher's desk, the board
  const room = (x0, z0, cols, rows, y, tx, tz, tr) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) prop('desk', x0 + i * 2.5, y, z0 + j * 2.4, 0); prop('teacher', tx, y, tz, tr); };
  room(18.4, 15.6, 3, 3, 0, 22, 12.8, 2); prop('board', 22, 1, 10.74, 2); prop('shelf', 17, 0, 25.9, 0); prop('globe', 24.2, 0, 12.4);
  room(31.6, 16.4, 3, 3, 4, 34.5, 13.4, 2); prop('board', 34.5, 5, 10.74, 2); prop('shelf', 39.8, 4, 21, 1);
  room(18.4, 15.6, 3, 3, 4, 20, 12.6, 2); prop('board', 18.4, 5, 10.74, 2); prop('shelf', 26, 4, 25.9, 0);
  room(29.8, -21, 3, 3, 4, 33.5, -24.6, 0); prop('board', 33.5, 5, -26.24, 2); prop('shelf', 39.8, 4, -15, 1);
  // Changing rooms and equipment store, science room
  for (const x of [31, 34.4, 37.8]) prop('lockers', x, 0, 25.9, 0, 0xb8862c); prop('bench', 33, 0, 22.6); prop('bench', 37, 0, 22.6); prop('mats', 38.6, 0, 13, 0, 0x2f62a8); prop('mats', 38.6, 0, 16, 0, 0xa83a30); prop('crate', 30, 0, 12.2); prop('mats', 34.6, 0, 17.4, 1, 0x2f62a8);
  prop('bar', 23.4, 0, -14.6, 0); prop('bar', 23.4, 0, -19.4, 0); prop('bar', 23.4, 0, -23.6, 0); prop('shelf', 27, 0, -13, 1); prop('globe', 20.4, 0, -12); prop('board', 21, 1, -26.24, 2);
  for (const [x, z, r] of [[30.4, -26, 2], [33, -26, 2], [35.6, -26, 2], [39.8, -23, 1], [39.8, -14, 1], [32, -21.6, 0], [35, -21.6, 0], [32, -14.6, 0]]) prop('shelf', x, 0, z, r, 0x8a6a42); prop('table', 35.6, 0, -17.6); prop('table', 33, 0, -18); prop('sofa', 29.4, 0, -13.2, 2);
  // Canteen below, library and music room above
  for (const [x, z] of [[-7, 12], [-2.4, 12], [4, 13.4], [-7, 15.6], [7.6, 16.6], [-6, 21.6], [0, 21.6], [6, 21.6]]) prop('canteen', x, 0, z); prop('bar', 0, 0, 25.6); prop('bar', 5.4, 0, 25.6); prop('vending', -9.7, 0, 25.4, 0, 0x2f7a6a);
  for (const [x, z, r] of [[-7, 21, 0], [-7, 23.6, 0], [-2.6, 21, 0], [-2.6, 23.6, 0], [2.6, 21.4, 1], [5, 25.9, 0], [-9.9, 13, 3], [7.8, 25.9, 0]]) prop('shelf', x, 4, z, r, 0x8a6a42); prop('piano', -5, 4, 10.2, 2); prop('canteen', 5.6, 4, 14.4, 0); prop('canteen', 5.6, 4, 21.2, 0); prop('sofa', 0, 4, 15.6, 0);
  // Gym
  prop('hoop', 40.2, 3, -7.4, 1); prop('mats', 26, 0, 9.2, 0, 0x2f62a8); prop('mats', 26, .9, 9.2, 0, 0xa83a30); prop('mats', 30.4, 0, -4.8, 1, 0xa83a30); prop('bench', 36, 0, 9.4); prop('bars', 34.5, 0, 10.24, 0); prop('bars', 38, 0, 10.24, 0); prop('crate', 25, 0, -9.4); prop('piano', 38.8, 1, 3.4, 1); prop('tree', 38.6, 1, -3.2, 0, 3.2); prop('mats', 25.4, 4, 0, 1, 0x2f62a8);

  for (const y of [3.3, 7.6]) { for (const z of [-23, -16, -5, 5, 16, 23]) lamp(12.8, y, z, W, 2.6, 9); lamp(18.5, y, -5, W, 2.6, 10); for (const [x, z] of [[19, 15], [25, 15], [19, 23], [25, 23], [32, 14], [37, 14], [32, 23], [37, 23], [24, -14], [24, -22], [31, -14], [37, -14], [31, -23], [37, -23], [-6, 12.5], [0, 12.5], [6, 12.5], [-6, 22.5], [0, 22.5], [6, 22.5]]) lamp(x, y, z, y > 4 ? WARM : W, 2.8, 9); }
  lamp(18, 7.6, 5, W, 2.6, 10); lamp(18, 7.6, -13.6, W, 2.4, 8); for (const x of [30, 36]) for (const z of [-6, 0, 6]) lamp(x, 7.6, z, 0xffe6c0, 4.2, 13); lamp(25.8, 3.3, 0, W, 2.4, 8); lamp(8, 3.2, 0, WARM, 3, 9, 'bulb'); lamp(3, 3.2, 0, WARM, 3, 9, 'bulb');
  for (const z of [-22, -17, 15, 20, 24]) for (const y of [1.1, 5.1]) K.windows('z', 40.27, z, z, y, 9, 2.4, 1.7, [0x24406a, 0x1e3357]); for (const x of [-30, -22, -5, 5, 20, 33]) K.windows('x', 26.27, x, x, 5.1, 9, 2.4, 1.7, [0x24406a, 0x1e3357]);
  sign(['PALESTRA'], 0xffc070, 23.26, 3.2, 0, -Math.PI / 2, 3.4, .42); sign(['CHIUSO FINO AL 7 GENNAIO'], 0xff6aa8, 10.26, 7.5, 0, -Math.PI / 2, 4.6, .42); sign(['1ª A'], 0x7ee0b0, 15.26, 3.2, 13, -Math.PI / 2, 1.2, .36); sign(['SCIENZE'], 0x9fd0ff, 15.26, 3.2, -13, -Math.PI / 2, 1.6, .36); sign(['MENSA', 'OGGI: AVANZI'], 0xffc070, 10.74, 3.2, 12.5, Math.PI / 2, 2, .5); sign(['BIBLIOTECA'], 0xffc070, 10.74, 7.2, 17.5, Math.PI / 2, 2.6, .42); sign(['RECITA DI NATALE', 'ANNULLATA'], 0xff6aa8, 39.86, 4.2, 0, -Math.PI / 2, 5.4, 1.3);
  K.garland([10, 7.4, -6], [-10, 7.4, -7.6], 1.6); K.garland([10, 7.4, 3], [-10, 7.4, 6], 1.6); K.garland([24, 7.6, -10], [40, 7.6, -2], 1); K.garland([24, 7.6, 10], [40, 7.6, 2], 1); K.garland([15.2, 3.4, -9], [15.2, 3.4, 10], .3); K.garland([-9, 3.4, 9], [9, 3.4, 18], .4);

  item('power', 0, 4, 0); item('maglio', 13, 0, -17); item('maglio', 25.6, 4, 9); item('maglio', 0, 0, 24); item('ago', 37, 4, 24.4); item('ago', 2, 4, 24.6);
  item('hp', 26.6, 0, 20.4); item('hp', 25.4, 0, -21.6); item('hp', 13, 4, 14.4); item('hp', 24, 4, -20); item('hp', 7.5, 0, -2); item('ar', 37, 0, -19.4); item('ar', -8, 4, 19.2); item('ammo', 21.7, 0, 3); item('ammo', 13, 4, -20); item('ammo', 30, 4, -13);
  spawn(37, 1, -2, 1.4); spawn(30.4, 0, 7.4, 1.2); spawn(25.6, 4, -4, 1.6); spawn(30.4, 0, 20.4, 1); spawn(36.6, 0, 20, 1); spawn(30, 0, -16.5, 2); spawn(37, 0, -12, 2.4); spawn(38.4, 4, 24.6, 1); spawn(30, 4, -23.6, 2); spawn(21, 4, -13.6, 2); spawn(13, 0, 24.6, .6);
  K.pad(8.4, 0, -6.4, [4, 4, 0], [-4, 4, 0]); K.pad(30.6, 0, 1, [26, 4, 4.2], [26.4, 4, -4.8]);
  K.done({ cam: [9, 6, 7, .9, -.3], bases: [[37.5, 1, 0], [-37.5, 1, 0]], look: {
    sky: 0x0d1732, fog: [0x1b2236, 50, 150], sun: [0xa9c4ff, 1.5, [10, 40, 8]], ambient: [0xc0d0f0, 0x5c5040, .3], skyLight: [.52, .64, 1, 1.2], snow: 500, falls: 12,
    mats: { lino: ['lino', '#8f9a94', 4], lino2: ['lino', '#a08d74', 4], snow: ['snow', '#dfe8f4', 5], brick: ['brick', '#94503c', 3], ceiling: ['ceiling', '#8a8d90', 3], steel: ['iron', '#5c656e', 2], blue: ['dado', '#4a6f9c', 4], green: ['dado', '#4f8068', 4], yellow: ['dado', '#b08a3c', 4], gym: ['dado', '#9a5a3a', 4], plaster: ['dado', '#8a8578', 4], step: ['bigtile', '#8d8a84', 2], court: ['court', '#b9813f', 8], stage: ['planks', '#7a4e30', 3], curtain: ['curtain', '#8a1c28', 2], rail: ['bars', '#2f6a8a', 1], frame: ['cloth', '#6a4a30', 2] } } });
})();
