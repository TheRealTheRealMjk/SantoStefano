// PROTOTYPE - NOT FOR PRODUCTION
// Map 3: a sports megastore after closing time. Inspired by the big ones with a climbing hall and a bike world inside; the name and the brand are invented.
(function () {
  'use strict';
  const K = mapKit('centro', 'Centro commerciale', [43, 29]), { one, two, wall, stairs, prop, item, spawn, lamp, rail, deco, glow, sign } = K, W = 0xfff0d8, COLD = 0xd6e6ff, RED = 0xff5a3c;
  one(-43, -1, -29, 43, 0, 29, 'tile');
  two(42.3, 0, -29, 43, 14, 29, 'white'); two(-43, 0, 28.3, 43, 14, 29, 'white');
  // Upper floor, with the atrium, the bike hall and the stairs cut out of it
  const holes = [[-14, -12, 14, 12]]; for (const [a, b, c, d] of [[30, -12, 42.3, 12], [38, 16, 41, 24], [38, -24, 41, -16]]) holes.push([a, b, c, d], [-c, -d, -a, -b]);
  K.slab(-42.4, -28.4, 42.4, 28.4, 3.6, 4, 'floor2', holes);
  const roofHole = [-14, -12, 14, 12]; K.slab(-43, -29, 43, 29, 8, 8.4, 'ceiling', [roofHole]);
  two(14, 8, -12.4, 14.4, 14, 12.4, 'white'); two(-14.4, 8, 12, 14.4, 14, 12.4, 'white'); K.slab(-14.4, -12.4, 14.4, 12.4, 14, 14.4, 'ceiling', [[-8, -6, 8, 6]]);

  // The climbing tower in the atrium: walk under it, stand inside it, look up at it
  two(2.5, 0, 2.5, 4, 8, 4, 'rock'); two(2.5, 0, -4, 4, 8, -2.5, 'rock'); one(-4, 3.6, -4, 4, 4, 4, 'rock'); one(-4, 7.2, -4, 4, 12.6, 4, 'rock');
  two(4, 3.6, -2, 14, 4, 2, 'floor2'); rail(4, -1.92, 14, -1.92, 4, 'glass'); rail(4, 1.92, 14, 1.92, 4, 'glass');
  K.M.props.push(...[0, 1, 2, 3].map(r => ({ kind: 'holds', p: [0, 7.2, 0], r, c: 5.4 })), ...[[3.25, 1], [-3.25, 1], [3.25, 0], [-3.25, 0], [3.25, 2], [-3.25, 2], [3.25, 3], [-3.25, 3]].map(([u, r]) => ({ kind: 'holdsThin', p: r % 2 ? [0, .4, r === 1 ? u : -u] : [r ? -u : u, .4, 0], r, c: 6.4 })));
  // Escalators from the atrium floor, railings around it
  stairs(6, 8, 14, 11, '+x', 0, 'escalator'); for (const z of [7.9, 11.1]) for (let i = 0; i < 4; i++) deco(6 + i * 2, i + .4, z - .06, 8 + i * 2, i + 2.05, z + .06, 'glass');
  rail(14.1, -12, 14.1, -2, 4, 'glass'); rail(14.1, 2, 14.1, 8, 4, 'glass'); rail(14.1, 11, 14.1, 12, 4, 'glass'); rail(-14, 12.1, 14, 12.1, 4, 'glass');

  // Ground floor. North: ski shop in the middle, clothing, stockroom. South: shoes, mountain hut. East: the bike hall (the base)
  wall('x', 12.5, -13.5, 13.5, 0, 3.6, 'white', [[-11, -6, 0, 3.1], [0, 4, 0, 3.1], [-4, -2, 1], [8, 12, 1]], 'steel'); wall('z', 13.5, 12.5, 28.5, 0, 3.6, 'panelR', [[18, 22, 0, 3]], 'steel');
  wall('x', 12.5, 13.5, 28.5, 0, 3.6, 'white', [[17, 23, 0, 3.1], [25, 27, 1]], 'steel'); wall('z', 28.5, 12.5, 28.5, 0, 3.6, 'panelG', [[20, 23]], 'steel'); wall('x', 12.5, 28.5, 42.5, 0, 3.6, 'panelG', [[32, 36, 0, 3.1]], 'steel');
  wall('z', 28.5, -12.5, 12.5, 0, 3.6, 'panelB', [[-9, -4, 0, 3.2], [4, 9, 0, 3.2], [-2, 2, 1]], 'steel');
  wall('x', -12.5, 13.5, 28.5, 0, 3.6, 'white', [[17, 23, 0, 3.1], [25, 27, 1]], 'steel'); wall('x', -12.5, 28.5, 42.5, 0, 3.6, 'woodwall', [[30, 34, 0, 3.1], [36, 40, 1]]); wall('z', 13.5, -28.5, -12.5, 0, 3.6, 'panelR', [[-22, -18, 0, 3]], 'steel'); wall('z', 28.5, -28.5, -12.5, 0, 3.6, 'woodwall', [[-18, -15]]);
  wall('x', 20.5, -8, 6, 0, 3.6, 'white', [[-6, -3], [2, 5]], 'steel'); wall('x', 21.5, 17, 25, 0, 2.6, 'white', []); wall('z', 21.5, -25, -17, 0, 2.6, 'white', []);
  // Stairs up from the bike hall, the stockroom and the hut
  stairs(30, 9, 38, 12, '-x', 0, 'steel'); stairs(38, 16, 41, 24, '+z', 0, 'steel'); stairs(38, -24, 41, -16, '-z', 0, 'woodwall');
  rail(29.9, -12.3, 29.9, 9, 4, 'glass'); rail(37.9, 16, 37.9, 24, 4); rail(38, 15.9, 42.3, 15.9, 4); rail(37.9, -24, 37.9, -16, 4); rail(38, -15.9, 42.3, -15.9, 4);
  two(33, 0, -4, 34, .5, 4, 'steel'); two(34, 0, -4, 41, 1, 4, 'deck'); K.mat(34, -.3, 41, .3, 1, 'line');
  // Upper floor: food court, camping, offices, terrace bar
  wall('x', 16.5, -13.5, 13.5, 4, 8, 'white', [[-11, -6, 0, 3.1], [3, 8, 0, 3.1], [-3, 0, 1]], 'steel'); wall('z', 13.5, 16.5, 28.5, 4, 8, 'panelG', [[20, 23]], 'steel'); wall('x', 16.5, 13.5, 28.5, 4, 8, 'white', [[18, 23, 0, 3.1]], 'steel');
  wall('x', 12.5, 28.5, 42.5, 4, 8, 'panelB', [[32, 35, 1], [37, 41, 1]], 'steel'); wall('z', 28.5, 12.5, 28.5, 4, 8, 'panelB', [[13, 16], [24, 27]], 'steel'); wall('z', 34.5, 16.5, 28.5, 4, 8, 'white', [[25, 28]], 'steel');
  wall('x', -16.5, 13.5, 28.5, 4, 8, 'white', [[18, 23, 0, 3.1]], 'steel'); wall('z', 13.5, -28.5, -16.5, 4, 8, 'panelR', [[-24, -21]], 'steel'); wall('x', -12.5, 28.5, 42.5, 4, 8, 'woodwall', [[32, 36, 1]]); wall('z', 28.5, -28.5, -12.5, 4, 8, 'woodwall', [[-16, -13], [-26, -23]]);
  for (const z of [-10, 10]) for (const x of [15.5, 26.5]) { two(x - .35, 0, z - .35, x + .35, 3.6, z + .35, 'white'); if (x > 20) two(x - .35, 4, z - .35, x + .35, 8, z + .35, 'white'); }

  // Atrium and galleries
  prop('tree', 11.6, 0, -5.2, 0, 6); for (const [x, z, r] of [[8.5, -5.5, 0], [11.5, 4.5, 1], [7, 5.6, 0]]) prop('bench', x, 0, z, r); prop('planter', 18, 0, 3, 1); prop('planter', 18, 0, -2.5, 1); prop('kiosk', 21.8, 0, 0, 0, 0x2f7a6a); prop('mats', 5.6, 0, 3.2, 1, 0x2f62a8); prop('rock', 11.8, 0, -10);
  prop('kiosk', 21.5, 4, 5.5, 0, 0xb5442e); prop('sofa', 21.5, 4, -4, 0); prop('sofa', 21.5, 4, -6.2, 2); prop('planter', 25, 4, 0, 1); prop('vending', 27.4, 4, 11.6, 0, 0xb5342a); prop('bench', 17, 4, 13.8);
  // Ski shop
  for (const x of [-10.5, -7.5, 9]) prop('skis', x, 0, 27.9, 0); prop('skis', 4.5, 0, 27.9, 0); prop('stand', -1.5, 0, 16, 0, 0x3569a8); prop('rack', 8.5, 0, 16.2, 1, 0x3569a8); prop('rack', 10.8, 0, 19.5, 1, 0xc23b30); prop('rack', -9.5, 0, 17.5, 0, 0x2d8a6b); prop('stand', -10.5, 0, 23.5, 1); prop('checkout', 1.5, 0, 23.6); prop('shelf', -4, 0, 27.9, 0, 0x9a9fa6); prop('mannequin', 5.5, 0, 14.4, 0, 0xc23b30); prop('rock', 9.8, 0, 25);
  // Clothing, shoes
  for (const [x, z, r, c] of [[16.5, 16, 1, 0xc23b30], [16.5, 24.8, 0, 0x2d8a6b], [20.5, 24.6, 0, 0x3569a8], [24.5, 24.6, 0, 0xd8a33a], [26.4, 16.4, 1, 0x8a4fa0], [19.8, 17.4, 0, 0x3569a8]]) prop('rack', x, 0, z, r, c); prop('checkout', 25.2, 0, 19.3, 1); prop('mannequin', 24, 0, 14.2, 0, 0x3569a8); prop('mannequin', 15.6, 0, 14, 0, 0xd8a33a);
  for (const [x, z, r] of [[15, -26.5, 1], [18, -27.9, 0], [24, -27.9, 0], [20.7, -19, 1], [22.4, -23, 3], [27.9, -23, 1]]) prop('shelf', x, 0, z, r, 0xb9bec6); prop('bench', 18, 0, -18.5, 1); prop('bench', 25, 0, -19.5, 1); prop('checkout', 25.4, 0, -14.6, 0); prop('mannequin', 15.4, 0, -14.6, 2, 0x2d8a6b);
  // Stockroom, mountain hut
  for (const [x, z, r] of [[30.3, 26.5, 1], [32.9, 26.5, 1], [35.6, 26.5, 1], [35.6, 19, 1], [32.4, 18.2, 1]]) prop('pallet', x, 0, z, r); prop('crate', 30, 0, 15); prop('crate', 37, 0, 14.2); prop('crate', 41.4, 0, 27.4);
  prop('bar', 34, 0, -25.8, 0); prop('shelf', 34, 0, -27.9, 2, 0x7a5638); for (const [x, z] of [[31, -20], [34.4, -20.4], [35.2, -16.4], [31.2, -23.6]]) prop('table', x, 0, z); prop('tree', 41, 0, -26.5, 0, 3); prop('bench', 36.4, 0, -22.4, 1);
  // Bike hall
  for (const [x, z, r, c] of [[31.5, -7.5, 1, 0xc23b30], [33.5, -7.5, 1, 0x3569a8], [35.5, -7.5, 1, 0x2d8a6b], [37.5, -7.5, 1, 0xd8a33a], [31.2, 3, 0, 0xd86a2a], [31.2, -2.5, 0, 0x8a4fa0]]) prop('bike', x, 0, z, r, c); prop('bike', 35.8, 1, -3.1, 0, 0xffc83a); prop('bike', 35.8, 1, 3.1, 0, 0xe04a8a); prop('stand', 40.6, 0, -10.4, 0); prop('checkout', 40.6, 0, 7.2, 1); prop('rack', 35, 0, -11.5, 0, 0xd86a2a); [30.4, 37.6, 40].forEach((x, i) => prop('bikehang', x, 5.2, -12.15, 0, [0xc23b30, 0x3569a8, 0xd8a33a][i]));
  // Upstairs
  for (const [x, z] of [[-9.5, 21], [-6, 24], [-2, 21], [2, 24.5], [6, 21], [10, 24.5], [10.4, 18.4]]) prop('table', x, 4, z); prop('bar', -7, 4, 27.4, 0); prop('bar', 5, 4, 27.4, 0); prop('vending', 12.8, 4, 26.5, 1, 0x2f7a6a); prop('planter', -.2, 4, 18, 0);
  prop('tent', 17.5, 4, 24.5, 0, 0xd86a2a); prop('tent', 24.5, 4, 25, 0, 0x2d8a6b); prop('rack', 25.8, 4, 19.5, 1, 0x3569a8); prop('shelf', 14.2, 4, 18.4, 3, 0x9a9fa6); prop('crate', 21, 4, 21);
  for (const [x, z, r] of [[31, 19.5, 0], [31, 23, 2], [36.4, 26.8, 1]]) prop('teacher', x, 4, z, r); prop('shelf', 33.8, 4, 20, 1); prop('wardrobe', 29.4, 4, 21, 3); prop('sofa', 33, 4, 14, 2);
  for (const [x, z] of [[17, -20], [20, -24], [24.5, -19.5], [25, -25.5]]) prop('table', x, 4, z); prop('shelf', 20.5, 4, -27.9, 2, 0xb9bec6); prop('rack', 15, 4, -26, 1, 0xc23b30); prop('sofa', 32, 4, -19, 1); prop('sofa', 34.6, 4, -19, 3); prop('table', 33.2, 4, -23.8); prop('shelf', 31.5, 4, -27.9, 2, 0x7a5638); prop('tree', 36.6, 4, -26.8, 0, 3);

  for (const [x, y, z] of [[-9, 3.3, 16], [0, 3.3, 16], [9, 3.3, 16], [-9, 3.3, 24.5], [0, 3.3, 24.5], [9, 3.3, 24.5], [17.5, 3.3, 16.5], [24.5, 3.3, 16.5], [17.5, 3.3, 25], [24.5, 3.3, 25], [17.5, 3.3, -16], [25, 3.3, -16], [17.5, 3.3, -24.5], [25, 3.3, -24.5], [18, 3.3, -6], [25, 3.3, -6], [18, 3.3, 6], [25, 3.3, 6], [17, 3.3, 0], [18, 7.6, -7], [25, 7.6, -7], [18, 7.6, 7], [25, 7.6, 7], [21, 7.6, 14.3], [21, 7.6, -14.3], [0, 7.6, 14.2], [-8, 7.6, 20], [0, 7.6, 20], [8, 7.6, 20], [-8, 7.6, 25.5], [8, 7.6, 25.5], [17.5, 7.6, 21], [24.5, 7.6, 21], [31.5, 7.6, 21], [38, 7.6, 26.5], [32, 7.6, 14.5], [17.5, 7.6, -21], [24.5, 7.6, -21]]) lamp(x, y, z, W, 3.2, 10);
  for (const [x, z] of [[32, 15.5], [32, 23], [40, 14.5]]) lamp(x, 3.3, z, 0xcfe8d0, 2.6, 10); for (const [x, y, z] of [[32, 2.9, -16], [35, 2.9, -22], [40.5, 2.9, -14.4], [32, 6.9, -16], [34, 6.9, -23.5], [40, 6.9, -26]]) lamp(x, y, z, 0xffb765, 3.8, 10, 'bulb');
  for (const x of [33, 39]) for (const z of [-7, 0, 7]) lamp(x, 7.6, z, COLD, 4.4, 13); for (const [x, z] of [[9, 9], [9, -9], [11, 0]]) lamp(x, 12.6, z, COLD, 7, 17); lamp(2, 6.6, 0, RED, 2.6, 8); lamp(6, 3, 0, 0xffc080, 2.4, 8, '');
  for (const z of [-11.95, 11.95]) glow(-13.8, 7.86, z - .04, 13.8, 7.96, z + .04, RED); glow(13.95, 3.7, -11.9, 13.99, 3.8, 11.9, RED); glow(28.2, 3.3, -11, 28.28, 3.42, 11, 0x5ab4ff);
  sign(['CIMABASSA', 'IL MONDO DELLO SPORT'], RED, 0, 10.6, -11.96, 0, 11, 2.6); sign(['MONDO BICI'], 0x5ab4ff, 42.26, 6, 0, -Math.PI / 2, 9, 1.6); sign(['SCI E NEVE'], 0x9fe0ff, 2, 3.4, 12.26, Math.PI, 3.4, .42); sign(['ABBIGLIAMENTO'], 0xffc070, 20, 3.4, 12.26, Math.PI, 5, .42); sign(['SCARPE'], 0xffc070, 20, 3.4, -12.26, 0, 4, .42); sign(['RIFUGIO: POLENTA ESAURITA'], 0xffb765, 32, 3.36, -12.26, 0, 4.6, .42); sign(['RISTORO'], 0x7ee0b0, 5.5, 7.5, 16.26, Math.PI, 4, .6); sign(['CAMPEGGIO'], 0x7ee0b0, 20.5, 7.5, 16.26, Math.PI, 4, .6);
  for (const z of [-9, 0, 9]) K.garland([14, 8.6, z], [0, 12, z * .4], 1.4); K.garland([28.8, 7, -11.5], [28.8, 7, 11.5], .8); K.garland([13, 7.3, 17], [-13, 7.3, 28], .8);
  for (const x of [-9, -3, 3, 9]) K.windows('x', 28.28, x, x, 5.4, 9, 3.4, 1.7, [0x24406a, 0x1e3357]);

  item('power', 0, 4, 0); item('maglio', 11.5, 0, 6.6); item('maglio', 20, 4, 19); item('maglio', 35, 0, -14.5); item('ago', 32.5, 4, 26.5); item('ago', 0, 0, 26);
  item('hp', 24, 0, 22.8); item('hp', 18, 0, -21.5); item('hp', -3.5, 4, 25.5); item('hp', 35.4, 4, -14); item('ar', 27.5, 4, -9); item('ar', 40, 1, 2.6); item('ammo', 24, 0, 9.6); item('ammo', 31, 0, -14); item('ammo', 16, 4, -18.5);
  spawn(39.5, 1, -2.5, 1.4); spawn(40.5, 0, -6, 1.8); spawn(29, 4, 3, 1.5); spawn(31, 0, 20.5, 1); spawn(37, 0, -26.5, 2.4); spawn(31, 4, 25.4, 1); spawn(40, 4, -27, 2.4); spawn(26.5, 0, -21, 2); spawn(22, 0, 23.4, .8); spawn(24, 4, -23, 2.2);
  K.pad(8.4, 0, -7.6, [17, 4, -7.6], [3, 4, -14], 6); K.pad(40.3, 0, -5.4, [27.2, 4, -5], [27.2, 4, 5], 6.1);
  K.done({ cam: [12.5, 6.2, 11, .85, -.12], bases: [[38, 1, 0], [-38, 1, 0]], look: {
    sky: 0x0a1226, fog: [0x1a1f2a, 50, 150], sun: [0xa9c4ff, 1.1, [8, 40, 6]], ambient: [0xc8d6f0, 0x6a5a48, .34], skyLight: [.5, .62, .95, .8], snow: 420, falls: 14,
    mats: { tile: ['bigtile', '#a9adb0', 4], floor2: ['parquet', '#9a7a56', 4], white: ['plaster', '#d4d2cc', 5], ceiling: ['ceiling', '#74787e', 3], rock: ['climb', '#a88f6c', 4], glass: ['glass', '#a8d4e0', 4], escalator: ['tread', '#5c626a', 2], panelR: ['plaster', '#9c3b30', 5], panelG: ['plaster', '#3f6b5c', 5], panelB: ['plaster', '#2f5580', 5], woodwall: ['planks', '#8a6040', 3], steel: ['iron', '#5a626c', 3], deck: ['parquet', '#b98a4e', 4], line: ['cloth', '#d8402c', 2], rail: ['bars', '#30353d', 1], frame: ['iron', '#3a3f47', 2] } } });
})();
