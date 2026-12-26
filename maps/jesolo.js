// PROTOTYPE - NOT FOR PRODUCTION
// Map 5: Jesolo beach on 26 December, at sunset. One open arena, as the first factory was: the sea on one side, the hotels on the other, a pier across the middle.
(function () {
  'use strict';
  const K = mapKit('jesolo', 'Spiaggia di Jesolo', [38, 24]), { M, one, two, stairs, prop, item, spawn, rail, sign } = K, WARM = 0xffb870;
  const far = (kind, x, y, z, r = 0, c) => M.props.push({ kind, p: [x, y, z], r, c }), back = (x0, y0, z0, x1, y1, z1, mat) => M.deco.push({ min: [x0, y0, z0], max: [x1, y1, z1], mat }); // seen, never reached: no twin
  one(-38, -1, -20, 38, 0, 20, 'sand'); one(-38, -1, 20, 38, 0, 24, 'water'); one(-38, -1, -24, 38, 0, -20, 'paving');
  two(-39, 0, 24, 39, 16, 25, null); two(38.4, 0, -25, 39.4, 16, 25, null); // the edge: nothing to see, nothing to pass

  // The pier, on poles, with stairs at both ends
  one(-2, 3.7, -18, 2, 4, 18, 'wood'); for (const z of [-12, -4, 4, 12]) two(1.5, 0, z - .2, 1.9, 3.7, z + .2, 'pole');
  stairs(2, 14, 10, 18, '-x', 0, 'wood'); rail(1.92, -18, 1.92, -2.5, 4); rail(-2, 17.92, 2, 17.92, 4);
  // The bases: the terrace of a closed beach bar
  two(28, 0, -8, 38.4, 2, 8, 'deck'); stairs(24, -4, 28, 4, '+x', 0, 'deck'); stairs(33, 8, 37, 12, '-z', 0, 'deck');
  two(38, 2, -8, 38.4, 5.2, 8, 'cabins'); rail(28.1, -8, 28.1, -4, 2); rail(28.1, 4, 28.1, 8, 2); rail(28, 7.9, 33, 7.9, 2); rail(28, -7.9, 38, -7.9, 2);
  prop('bar', 37.2, 2, -4.6, 1); prop('umbrella', 30.4, 2, 6, 0, 0); prop('umbrella', 30.4, 2, -6, 0, 0); prop('table', 31.8, 2, 6.2); prop('tree', 36.6, 2, 6, 0, 2.8);
  // Cover on the sand: two dunes, cabins, the lifeguard's tower, boats, sand sculptures
  two(12, 0, -6, 20, .5, 2, 'sand'); two(13, .5, -5, 19, 1, 1, 'sand'); two(14, 1, -4, 18, 1.5, 0, 'sand'); prop('castle', 16, 1.5, -2);
  for (const [i, x] of [15, 17.1, 19.2].entries()) prop('cabin', x, 0, -14, 0, i); for (const [i, z] of [6.4, 8.5].entries()) prop('cabin', 21.4, 0, z, 1, i + 1);
  for (const [x0, z0, x1, z1] of [[10.6, -9.6, 10.8, -5.4], [21.8, -8.6, 22, -3.8], [11.8, 4.4, 16.4, 4.6], [22.6, 2, 22.8, 5], [5.4, 3, 5.6, 7.4], [12.4, -17, 12.6, -12.4], [25, -11, 29, -10.8], [-.1, 2, .1, 9.4], [20.4, 10.6, 24.6, 10.8], [17, -10, 20.6, -9.8], [6.4, -17.6, 6.6, -13.4], [6, 13, 6.2, 17]]) { two(x0, 0, z0, x1, 2.2, z1, 'screen'); } // windbreaks, higher than a head: they break the long lines of fire
  prop('tower', 9.4, 0, 9.4, 0); prop('pedalo', 27, 0, -15.6, 1, 0xd8a33a); prop('pedalo', 26.6, 0, 11.4, 0, 0x3569a8); prop('boat', 13.4, 0, 21.2, 0); prop('castle', 6, 0, -11, 1); prop('bench', 29, 0, -22.6, 2); prop('bin', 24.6, 0, -21.4); prop('snowman', 34, 0, -14.6, 0);
  // Rows of umbrellas nobody has put away, with their sunbeds
  for (const z of [14, 17.6]) for (let x = 15; x <= 33; x += 3) { prop('umbrella', x, 0, z, 0, (x + (z > 15 ? 3 : 0)) % 4 ? 1 : 2); if (x % 2) prop('lounger', x + 1, 0, z, 0, x % 9 ? 0x3569a8 : 0xc23b30); }

  rail(38.3, 8, 38.3, 24, 0); rail(38.3, -24, 38.3, -8, 0); back(-39, 0, -24.5, 39, .8, -24.1, 'pole'); // where the beach is fenced off

  // Beyond the edge: sea, more beach, hotels, the lighthouse
  back(-150, -1.2, 24, 150, -.06, 150, 'sea'); back(-150, -1.2, 20, -38, -.02, 24, 'water'); back(38, -1.2, 20, 150, -.02, 24, 'water'); back(-150, -1.2, -20, -38, 0, 20, 'sand'); back(38, -1.2, -20, 150, 0, 20, 'sand'); back(-150, -1.2, -60, 150, -.02, -24, 'paving'); back(-150, -1.2, -24, -38, 0, -20, 'paving'); back(38, -1.2, -24, 150, 0, -20, 'paving');
  for (const [i, [x, w, h, mat]] of [[-84, 20, 21, 'hotelA'], [-58, 22, 27, 'hotelB'], [-33, 19, 18, 'hotelC'], [-10, 20, 30, 'hotelA'], [14, 21, 22, 'hotelB'], [38, 19, 34, 'hotelC'], [62, 20, 24, 'hotelA'], [86, 20, 19, 'hotelB']].entries()) {
    back(x - w / 2, 0, -46, x + w / 2, h, -34, mat);
    for (let y = 3.4, f = 0; y < h - 1.5; y += 3.2, f++) { back(x - w / 2 + .6, y - .25, -34, x + w / 2 - .6, y, -32.6, 'hotelB'); back(x - w / 2 + .6, y + .9, -32.7, x + w / 2 - .6, y + 1, -32.6, 'pole'); for (let k = 0; k < 6; k++) M.glows.push({ min: [x - w / 2 + 1.4 + k * (w - 3.4) / 5.4, y + .1, -34.05], max: [x - w / 2 + 2.9 + k * (w - 3.4) / 5.4, y + 2.2, -33.95], mat: (k * 5 + f * 3 + i) % 7 < 2 ? 0xff9a3c : 0x39415c }); }
  }
  for (let x = -90; x <= 90; x += 12) far('palm', x, 0, -28 - (x % 24 ? 1.6 : 0)); for (let x = 48; x < 84; x += 4) for (const z of [8, 12, 16]) { far('umbrella', x, 0, z, 0, x % 8 ? 1 : 2); far('umbrella', -x, 0, z, 0, x % 8 ? 2 : 1); }
  for (const [i, z] of [-14, -11, -8, 11].entries()) { far('cabin', 43, 0, z, 1, i % 3); far('cabin', -43, 0, z, 3, (i + 1) % 3); } far('lighthouse', -88, 0, 26); far('boat', 30, -.3, 44, 1); far('pedalo', -18, -.25, 34, 1, 0xc23b30); for (let x = -60; x <= 60; x += 10) far('buoy', x, -.1, 31);
  K.lamp(30.4, 4.3, 0, WARM, 3.4, 12, 'bulb'); K.lamp(36.6, 4.4, -5, WARM, 3, 9, 'bulb'); K.lamp(0, 3.3, 8, WARM, 3, 9, 'bulb');
  sign(['BAGNO NATALE', 'RIAPRE A MAGGIO, FORSE'], 0xffd080, 37.96, 4.2, 0, -Math.PI / 2, 6.4, 1.2); sign(['LIDO DI JESOLO'], 0xffd080, 2.02, 3.85, 0, Math.PI / 2, 3, .26);
  K.garland([28.2, 4.8, -8], [28.2, 4.8, 8], .7); K.garland([1.9, 5.8, -17], [1.9, 5.8, -3], .8); K.garland([2, 5.8, -17], [15, 2.6, -14], .8);

  item('power', 0, 4, 0); item('maglio', 23.4, 0, -12); item('maglio', 5.4, 0, 20.4); item('ago', 1, 4, 15); item('ago', 35.5, 2, 2.6);
  item('hp', 16, 0, 5); item('hp', 6, 0, -5); item('hp', 28, 0, 20.6); item('ar', 31, 0, -11.4); item('ammo', 22.5, 0, 0); item('ammo', 9.4, 0, -20.4);
  spawn(35.4, 2, -2, 1.5); spawn(31, 2, 3.4, 1.4); spawn(35, 0, -20.6, 2.2); spawn(30, 0, 21.4, .8); spawn(21, 0, -18, 2); spawn(35.5, 0, 15.6, 1); spawn(12, 0, -10.4, 2.4); spawn(24, 0, 5.8, 1.4);
  K.pad(8.6, 0, -2, [0, 4, -4], [31, 2, -3]); K.pad(24.5, 0, -17.4, [0, 4, -10], [30.6, 2, -2]);
  K.done({ cam: [21, 6.5, 15, .95, -.2], bases: [[33.6, 2, 0], [-33.6, 2, 0]], look: {
    sky: 0xd98a63, skyTop: 0x5a6ea6, fog: [0xd98a63, 45, 170], sun: [0xffb070, 2.6, [-30, 17, 30]], disc: 0xffd9a0, ambient: [0xffd0b0, 0x8a7a8c, .7], skyLight: [.98, .74, .72, 1.1], snow: 0, falls: 12,
    mats: { sand: ['sand', '#d3b98a', 6], water: ['sea', '#6d9a98', 6], sea: ['sea', '#3a6f80', 10], paving: ['bigtile', '#a59a8c', 4], wood: ['planks', '#8f6b4a', 3], deck: ['planks', '#a88762', 3], pole: ['cloth', '#d8d2c4', 2], cabins: ['stripes', '#3f86b8', 3], screen: ['stripes', '#d07a3c', 2], hotelA: ['plaster', '#d8c9b0', 6], hotelB: ['plaster', '#e6ded0', 6], hotelC: ['plaster', '#c9988a', 6], rail: ['bars', '#e4ded0', 1], frame: ['cloth', '#6b4c33', 2] } } });
})();
