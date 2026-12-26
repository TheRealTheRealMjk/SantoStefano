// PROTOTYPE - NOT FOR PRODUCTION
// Map 1: the gift factory. The press hall in the middle, departments on two floors around it, a loading dock at each end as base.
(function () {
  'use strict';
  const K = mapKit('fabbrica', 'Reparto Resi', [39, 25]), { one, two, wall, stairs, prop, item, spawn, lamp, rail, deco, glow, sign } = K, AMBER = 0xffb45a, W = 0xdfeaff;
  // Floor around the pit, the pit, the shell
  K.slab(-39, -25, 39, 25, -1, 0, 'floor', [[-7, -5, 7, 5]]);
  one(-8, -5, -6, 8, -4, 6, 'dark'); two(7, -4, -6, 8, -1, 6, 'dark'); two(-7, -4, 5, 7, -1, 6, 'dark');
  two(38.3, 0, -25, 39, 8, 25, 'wall'); two(-39, 0, 24.3, 39, 8, 25, 'wall');
  const holes = [[-15.3, -16.3, 15.3, 16.3]]; for (const [a, b, c, d] of [[30, -10.3, 38.4, 10.3], [31, 14, 38.4, 24.4], [16, 2, 18, 9], [36, -21, 38.4, -14]]) holes.push([a, b, c, d], [-c, -d, -a, -b]);
  K.slab(-38.4, -24.4, 38.4, 24.4, 3.6, 4, 'floor2', holes); K.slab(-39, -25, 39, 25, 7.6, 8, 'dark', [[-15.3, -16.3, 15.3, 16.3]]);
  // The press hall: higher than the rest, with the hole in its roof and the bridge over the pit
  two(15.3, 8, -16.7, 15.7, 11.6, 16.7, 'wall'); two(-15.3, 8, 16.3, 15.3, 11.6, 16.7, 'wall'); K.slab(-15.7, -16.7, 15.7, 16.7, 11.6, 12, 'dark', [[-9, -8, 9, 8]]);
  for (const x of [-9.4, 0, 9.4]) deco(x - .25, 10.8, -16.3, x + .25, 11.6, 16.3, 'pillar');
  wall('z', 15.5, -24.5, 24.5, 0, 3.6, 'wall', [[-23, -20], [-15.6, -11.8], [-6, -1], [11.8, 15.6], [19, 22]]); wall('z', 15.5, -24.5, 24.5, 4, 7.6, 'wall', [[-23, -20], [-15, -12, 1], [-9, -5, 1], [-2, 2, 0, 3.4], [11.8, 14.8, 1], [19, 22]]);
  wall('x', 16.5, -15.5, 15.5, 0, 3.6, 'wall', [[-11, -8], [-3, 3, 1], [8, 11]]); wall('x', 16.5, -15.5, 15.5, 4, 7.6, 'wall', [[-12, -8, 1], [-2, 2], [6, 12, 1]]);
  one(-2, 3.6, -16.7, 2, 4, 16.7, 'grate'); two(1.9, 4, 3, 2, 4.9, 16.3, 'trim'); two(-2, 4, 3, -1.9, 4.9, 16.3, 'trim'); two(1.5, 0, 7, 2, 3.6, 7.5, 'pillar'); two(-2, 0, 7, -1.5, 3.6, 7.5, 'pillar');
  two(10, 0, 6, 14, 2.8, 8.6, 'crateA', 'crateB'); two(8.4, 0, 6.6, 10, 1.2, 8.2, 'crateB', 'crateA'); two(9.5, 0, -9.6, 12, 1.4, -7.2, 'crateB', 'crateA'); two(-1.2, 0, 9, 1.2, 1.1, 10.4, 'machine');
  K.M.belts.push({ min: [-19, 12.2], max: [19, 15.2], dir: 1 }, { min: [-19, -15.2], max: [19, -12.2], dir: -1 });
  // Between hall and dock: packing, sorting (z > 0) and the droid workshop (z < 0); offices above
  wall('x', 10.5, 15.5, 27.5, 0, 3.6, 'green', [[21, 24]]); wall('x', -10.5, 15.5, 27.5, 0, 3.6, 'rust', [[18, 21]]); wall('x', 10.5, 15.5, 27.5, 4, 7.6, 'green', [[21, 24]]); wall('x', -10.5, 15.5, 27.5, 4, 7.6, 'rust', [[18, 21]]);
  stairs(16, 2, 18, 9, '+z', 0, 'step'); rail(18.1, 2, 18.1, 9, 4); rail(16, 1.9, 18, 1.9, 4);
  wall('z', 27.5, -24.5, -10.5, 0, 3.6, 'rust', [[-17, -14]]); wall('z', 27.5, 10.5, 24.5, 0, 3.6, 'green', [[17, 20]]); wall('z', 27.5, -24.5, -10.5, 4, 7.6, 'rust', [[-21, -18]]); wall('z', 27.5, 10.5, 24.5, 4, 7.6, 'green', [[19, 22]]);
  // The loading dock (the base), its catwalk and stairs
  wall('z', 27.5, -10.5, 10.5, 0, 3.6, 'dock', [[-7, -4], [3, 6]]); wall('z', 27.5, -10.5, 10.5, 4, 7.6, 'dock', [[-2, 1], [4, 7, 1]]);
  wall('x', 10.5, 27.5, 38.5, 0, 4, 'dock', [[32, 35]]); wall('x', 10.5, 27.5, 38.5, 4, 7.6, 'dock', [[28, 30]]); wall('x', -10.5, 27.5, 38.5, 0, 4, 'dock', []); wall('x', -10.5, 27.5, 38.5, 4, 7.6, 'dock', [[28, 30]]);
  stairs(30, -10.3, 37, -8, '-x', 0, 'step'); rail(29.9, -8, 29.9, -5.6, 4); rail(29.9, 5.6, 29.9, 10.3, 4);
  two(33, 0, -4.5, 34, .5, 4.5, 'step'); two(34, 0, -4.5, 38.3, 1, 4.5, 'deckA', 'deckB'); two(36.6, 1, -3.9, 37.8, 3.4, -2.7, null);
  // Corner rooms: the tall warehouse (z > 0), changing rooms with the director above (z < 0)
  stairs(36, 14, 38.3, 21, '-z', 0, 'step'); rail(31, 13.9, 36, 13.9, 4); rail(30.9, 14, 30.9, 24.3, 4);
  stairs(36, -21, 38.3, -14, '+z', 0, 'step'); rail(35.9, -21, 35.9, -14, 4); rail(36, -21.1, 38.3, -21.1, 4);
  // Long side rooms: canteen and changing room below, control room and returns office above
  wall('z', 4.5, 16.5, 24.5, 0, 3.6, 'green', [[19, 22]]); wall('z', -5.5, 16.5, 24.5, 4, 7.6, 'rust', [[19, 22]]);

  // Hall
  for (const [x, z] of [[14.4, 9.6], [13.6, 10.7], [-14.4, 5]]) prop('drum', x, 0, z, 0, 0xa8452f); prop('reel', -12.6, 0, 9.4); prop('reel', 13.8, 0, -8.2);
  // Packing
  prop('workbench', 24, 0, 9.7); prop('workbench', 21.4, 0, -2.4); prop('workbench', 21.4, 0, 1.6, 2); prop('pallet', 25.6, 0, -9.6); prop('crate', 26.4, 0, 0); prop('crate', 26.4, 1.15, 0); prop('crate', 25, 0, .4); prop('reel', 16.8, 0, -9.2);
  // Sorting
  for (const x of [18, 21]) prop('pallet', x, 0, 18); prop('pallet', 18, 0, 21.6); prop('pallet', 21, 0, 21.6); prop('checkout', 20.8, 0, 13.4, 1); prop('crate', 26.4, 0, 23.4); prop('crate', 25, 0, 23.4); prop('crate', 25.8, 1.15, 23.4);
  // Workshop
  prop('workbench', 17.4, 0, -23.7, 2); prop('workbench', 21, 0, -23.7, 2); prop('workbench', 21.4, 0, -18.2); prop('rack', 26.6, 0, -12.4, 1, 0x9aa3ad); prop('drum', 26.6, 0, -22.4, 0, 0x2e7d68); prop('drum', 25.7, 0, -23.4, 0, 0x2e7d68); prop('reel', 16.8, 0, -17.6); prop('shelf', 26.9, 0, -19.4, 1, 0x7c6a4c);
  // Quality control and archive above
  prop('console', 22.4, 4, -4, 1); prop('teacher', 24.4, 4, 6.6, 1); prop('shelf', 21, 4, 9.9, 0, 0x7c6a4c); prop('lockers', 24.6, 4, -9.9, 2, 0x8a3a30); prop('board', 27.2, 5, -5.4, 1); prop('sofa', 20.4, 4, 5, 3);
  for (const z of [13, 16.4, 23.4]) prop('shelf', 24, 4, z, 0, 0x7c6a4c); for (const z of [16.4, 23.4]) prop('shelf', 19.4, 4, z, 0, 0x7c6a4c); prop('crate', 26.4, 4, 13); prop('table', 17.6, 4, 12.2);
  for (const z of [-14, -17, -23.8]) prop('shelf', 23.4, 4, z, 0, 0x7c6a4c); prop('teacher', 18.4, 4, -15.4, 0); prop('shelf', 26.9, 4, -13.6, 1, 0x7c6a4c);
  // Dock
  prop('pallet', 29.4, 0, 9.5); prop('crate', 37.4, 0, 9.4); prop('crate', 37.4, 0, 8); prop('crate', 37.4, 1.15, 9); prop('drum', 28.4, 0, -9.6, 0, 0xa8452f); prop('crate', 37.4, 0, -6.4); prop('rack', 28.6, 4, 8.6, 1, 0xd8a33a);
  // Warehouse
  prop('van', 32.6, 0, 20.4, 1, 0xa8452f); two(28, 0, 11.4, 30.6, 2.6, 15.4, 'crateA', 'crateB'); prop('pallet', 29.6, 0, 23.4); prop('crate', 37.2, 0, 23.4); prop('drum', 35.6, 0, 23.6, 0, 0x2e7d68); prop('crate', 28.6, 4, 23.4);
  // Changing rooms, director
  for (const [x, z, r] of [[30, -10.95, 0], [33.4, -10.95, 0], [30.4, -24, 2], [33.6, -24, 2], [32.4, -17.4, 0], [32.4, -18, 2]]) prop('lockers', x, 0, z, r, 0x34609a); prop('bench', 31.6, 0, -13.6); prop('bench', 31.6, 0, -21.2); prop('bin', 28.2, 0, -23.8);
  prop('teacher', 32, 4, -15, 0); prop('sofa', 29.6, 4, -23.4, 2); prop('trophies', 33.4, 4, -24, 2); prop('shelf', 34, 4, -10.95, 0, 0x55361f); prop('tree', 37, 4, -23, 0, 2.6); prop('mannequin', 30.8, 4, -11.2, 2, 0xa8322c);
  // Canteen, changing room, control room, returns office (the side with z > 0)
  for (const x of [-12, -7.4, -2]) prop('canteen', x, 0, 21.4); prop('canteen', .6, 0, 18.6); prop('bar', -7, 0, 23.6); prop('bar', -2.8, 0, 23.6); prop('vending', 3.7, 0, 23.7, 0, 0xb5342a); prop('vending', 2.5, 0, 23.7, 0, 0x2f7a6a);
  for (const x of [6.6, 9.8, 13]) prop('lockers', x, 0, 24, 0, 0xb8862c); prop('bench', 7.6, 0, 20.6); prop('bench', 11.6, 0, 20.6); prop('lockers', 5, 0, 17.8, 3, 0xb8862c);
  prop('console', 9, 4, 17.6, 2); prop('console', 6, 4, 23.4); prop('console', 9.4, 4, 23.4); prop('teacher', 3, 4, 20.8, 1); prop('table', 13.6, 4, 23.2);
  for (const x of [-13, -10, -7.4]) prop('teacher', x, 4, 21.6, 0); prop('shelf', -13.4, 4, 24, 0, 0x7c6a4c); prop('shelf', -9.6, 4, 24, 0, 0x7c6a4c); prop('crate', -14.4, 4, 17.6); prop('crate', -6.6, 4, 17.6);

  for (const y of [3.2, 7.1]) { for (const [x, z] of [[21.5, -5], [22.5, 5], [19, 13], [24.5, 14], [19.5, 20], [24.5, 21], [19, -13], [24.5, -14], [19, -21], [24.5, -21], [30, -13], [33, -21], [-12, 20], [-6.8, 20], [0, 20], [8, 20], [13, 20]]) lamp(x, y, z, y > 4 ? AMBER : W, 3.3, 10); }
  for (const z of [-6, 0, 6]) lamp(34, 7.1, z, W, 4.4, 13); lamp(29, 3.2, 0, AMBER, 2.4, 8); lamp(29, 3.2, -6, AMBER, 2, 7); lamp(34.5, 7.1, 17, W, 4.2, 13); lamp(29.2, 7.1, 17, AMBER, 2.4, 8); lamp(29.2, 3.2, 20, AMBER, 2.4, 8); lamp(34.4, 7.1, 12, AMBER, 2.2, 8); lamp(34.4, 3.2, 12.3, AMBER, 2, 7);
  for (const x of [-11, 11]) for (const z of [6, 13]) lamp(x, 10.6, z, AMBER, 6.5, 17); lamp(5.5, -1.6, 0, 0xff2f86, 5, 11, ''); lamp(9, 3, -13.6, W, 2.6, 9, 'bulb');
  for (const x of [-10.5, 0, 10.5]) glow(x - 3, 8.6, 16.22, x + 3, 8.75, 16.3, 0xffa23a); for (const z of [-11, 0, 11]) glow(15.22, 8.6, z - 3, 15.3, 8.75, z + 3, 0xffa23a); glow(1.98, 3.7, 3, 2.05, 3.78, 16.2, 0xffa23a); glow(-2.05, 3.7, 3, -1.98, 3.78, 16.2, 0xffa23a);
  for (const z of [-7, 7]) { glow(38.2, 2, z - .08, 38.3, 6.6, z + .08, 0x7fb4ff); deco(38.2, 1, z - 1.6, 38.32, 1.2, z + 1.6, 'trim'); }
  sign(['REPARTO RESI'], 0xffa23a, 0, 10, -16.24, 0, 11, 1.7, ['GIORNI SENZA FESTE: 0']); sign(['LINEA 2', 'CHIUSA PER FERIE'], 0x3fe8ff, 15.24, 10, 0, -Math.PI / 2, 7, 1.7, ['NESSUN RIMBORSO']);
  sign(['SPEDIZIONI'], 0x3fe8ff, 27.24, 3.2, .5, -Math.PI / 2, 2.6, .42); sign(['IMBALLAGGIO'], 0xffa23a, 15.24, 3.2, -3.5, -Math.PI / 2, 3, .42); sign(['OFFICINA DROIDI'], 0xff2f86, 19.5, 3.2, -10.26, 0, 2.9, .42); sign(['SMISTAMENTO'], 0xffa23a, 22.5, 3.2, 10.26, Math.PI, 2.8, .42);
  sign(['MENSA', 'OGGI: AVANZI'], 0xffa23a, -9.5, 3.2, 16.26, Math.PI, 2.4, .52); sign(['SPOGLIATOIO'], 0x3fe8ff, 9.5, 3.2, 16.26, Math.PI, 2.6, .42); sign(['SALA CONTROLLO'], 0x3fe8ff, 0, 7.1, 16.26, Math.PI, 3, .42); sign(['DIREZIONE', 'NON DISTURBARE'], 0xff2f86, 27.26, 7.1, -19.5, -Math.PI / 2, 2.6, .55); sign(['MAGAZZINO'], 0xffa23a, 27.26, 3.2, 18.5, -Math.PI / 2, 2.6, .42); sign(['ARCHIVIO RECLAMI'], 0xffa23a, 22.5, 7.1, 10.26, Math.PI, 2.8, .42);
  K.garland([-15, 9.6, 15], [15, 8.4, 4], 2); K.garland([-14, 11, 9], [14, 11, 10], 2.6); K.garland([28, 7.2, -9], [38, 6.8, -1], 1); K.garland([28, 7.2, 9], [38, 6.8, 1], 1); K.garland([-14.6, 3.3, 17.4], [4, 3.3, 23.6], .4); K.garland([18, 3.3, -9.6], [27, 3.3, 9.6], .5); K.garland([31, 7, 24], [38, 7, 11], .8);

  item('power', 0, 4, 0);
  item('maglio', 23.6, 0, -15.6); item('maglio', 34.6, 0, 15.6); item('maglio', 12.6, 4, 20.6); item('ago', -9, 4, 18.4); item('ago', 33.6, 4, -19);
  item('hp', 9.5, 0, 2.5); item('hp', 23.6, 0, 6); item('hp', 29.4, 0, -19.6); item('hp', 22, 4, 21); item('hp', -4.6, 0, 18.4);
  item('ar', 25, 4, -4); item('ar', 13, 0, 18.6); item('ammo', 28.8, 4, -6.6); item('ammo', 23, 0, 20); item('ammo', 21.6, 4, -20); item('ammo', 0, 4, 21);
  spawn(36, 1, 2.6, 1.4); spawn(31.4, 0, 4.4, 1.6); spawn(28.8, 4, 2, .1); spawn(35, 0, 22, .8); spawn(30.4, 0, -15.4, 1.6); spawn(24, 0, 17, .8); spawn(24.6, 0, -20.6, 2.2); spawn(24.4, 4, 19.8, .8); spawn(30, 4, -20, 1.6); spawn(20.6, 4, -12.4, 2); spawn(11, 0, 22.4, .6);
  K.pad(11.5, 0, 1.4, [.3, 4, 0], [20, 4, 0], 5.2); K.pad(32.4, 0, 6.6, [28.8, 4, 2.6], [28.8, 4, -4], 5.7);
  K.done({ cam: [12.5, 7.4, 13, .85, -.3], bases: [[35.8, 1, 0], [-35.8, 1, 0]], hazards: [{ min: [-7, -4, -5], max: [7, -2.2, 5] }], look: {
    sky: 0x0a1020, fog: [0x141724, 40, 120], sun: [0xbcd2ff, 1.6, [9, 34, 7]], ambient: [0x9fb2dc, 0x5a3c22, .3], skyLight: [.5, .62, 1, 1.1], snow: 700, falls: 14,
    mats: { floor2: ['m-tread', '#6a5f54', 3], floor: ['m-tread', '#5a5d64', 3], dark: ['m-sheet', '#3a3d45', 4], wall: ['m-panel', '#5d5753', 4], dock: ['m-panel', '#4c5a6c', 4], green: ['m-panel', '#4c6a5c', 4], rust: ['m-panel', '#7a5142', 4], deckA: ['m-panel', '#2c5288', 4], deckB: ['m-panel', '#8a3a30', 4], step: ['m-tread', '#6d6a66', 4], trim: ['m-hazard', '#26272b', 1.5],
      grate: ['m-grate', '#6b6258', 4], crateA: ['m-rib', '#2e7d68', 4], crateB: ['m-rib', '#a8452f', 4], pillar: ['m-panel', '#7c6a4c', 4], machine: ['m-panel', '#8f7434', 4], rail: ['bars', '#c08a2c', 1], frame: ['m-sheet', '#a8752a', 2] } } });
})();
