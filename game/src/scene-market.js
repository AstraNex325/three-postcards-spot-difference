// Postcard 2 — Night Market under Lanterns.
// Same element-record format as the alpine postcard (see scene-alpine.js)
// but a deep indigo night, warm lantern light and crowded stalls, so the
// second scene reads as a different place at a glance. Countable details
// (goods on a stall, bulbs on a string, flags on a banner) carry the
// subtler middle-level differences.

const e = (kind, x, y, s, c, extra = {}) => ({ kind, x, y, s, c, layer: 2, ...extra });

export const marketScene = {
  id: 'market',
  name: 'Night Market',
  when: 'Lanterns',
  sky: ['#10102e', '#372a5e', '#7a3b5e'],
  ground: ['#5a3d5e', '#3c2845'],
  groundY: 330,
  build(rng) {
    const els = [
      // night sky
      e('moon', 524, 50, 24, '#ffe9b8', { layer: 0, alt: '#ffd76e' }),
      e('star', 70, 52, 9, '#fff3c4', { layer: 0, alt: '#ffd76e' }),
      e('star', 210, 38, 7, '#ffffff', { layer: 0, mut: false }),
      e('star', 350, 56, 8, '#ffe9b8', { layer: 0, alt: '#ffffff' }),
      e('skyline', 280, 238, 300, '#241b45', { layer: 1, c2: '#ffd76e', n: 14, mut: false }),
      // bunting and bulb strings across the street
      e('banner', 140, 84, 96, '#d94f4f', { layer: 1, c2: '#f2b134', n: 7, flip: false }),
      e('banner', 402, 82, 92, '#2e8b8b', { layer: 1, c2: '#ff8fab', n: 7, flip: true }),
      e('lights', 280, 126, 170, '#ffd76e', { layer: 1, n: 9 }),
      e('lights', 120, 168, 104, '#ffb35c', { layer: 1, n: 6 }),
      e('lights', 452, 162, 104, '#ffd76e', { layer: 1, n: 6 }),
      // hanging lanterns
      e('lantern', 58, 150, 21, '#e8483f', { layer: 2, alt: '#f2b134' }),
      e('lantern', 196, 138, 18, '#f2b134', { layer: 2, alt: '#e8483f' }),
      e('lantern', 332, 146, 20, '#ff8fab', { layer: 2, alt: '#c39bd3' }),
      e('lantern', 512, 142, 19, '#2ec4b6', { layer: 2, alt: '#ffd76e' }),
      e('lantern', 262, 188, 15, '#e8734a', { layer: 2, alt: '#e8483f' }),
      e('lantern', 92, 212, 14, '#ffd76e', { layer: 2, alt: '#ff8fab' }),
      e('lantern', 470, 216, 14, '#f2b134', { layer: 2, alt: '#2ec4b6' }),
      // stalls
      e('stall', 104, 304, 60, '#d94f4f', { layer: 2, c2: '#fff1d6', n: 5, flip: false }),
      e('stall', 282, 318, 66, '#2e8b8b', { layer: 2, c2: '#ffe9b8', n: 6, flip: true }),
      e('stall', 458, 304, 60, '#7a4a8c', { layer: 2, c2: '#ffd9ec', n: 5, flip: false }),
      e('sign', 376, 232, 23, '#8a5a33', { layer: 2, c2: '#ffd76e', flip: false }),
      e('flag', 282, 232, 16, '#e8483f', { layer: 2, flip: true, alt: '#2ec4b6' }),
      // people browsing
      e('person', 196, 348, 27, '#3a6ea5', { layer: 3, c2: '#f2c49b', flip: false, alt: '#c2543a' }),
      e('person', 372, 356, 25, '#c2547a', { layer: 3, c2: '#e8b48c', flip: true, alt: '#4a7a4f' }),
      e('person', 512, 352, 24, '#4a7a4f', { layer: 3, c2: '#f2c49b', flip: false, alt: '#7a4a8c' }),
      // street clutter
      e('cat', 56, 336, 17, '#4a3a5e', { layer: 3, c2: '#ffd76e', flip: false }),
      e('crate', 52, 376, 18, '#b07a3f', { layer: 3, alt: '#8a5a33' }),
      e('crate', 84, 388, 14, '#96662f', { layer: 3, mut: false }),
      e('barrel', 416, 380, 16, '#7a4a2b', { layer: 3, alt: '#96662f' }),
      e('jar', 232, 384, 16, '#c2543a', { layer: 3, c2: '#ffd76e', alt: '#2e8b8b' }),
      e('jar', 258, 390, 13, '#2e8b8b', { layer: 3, c2: '#fff1d6', alt: '#c2543a' }),
      e('basket', 322, 386, 18, '#b07a3f', { layer: 3, c2: '#e8483f', n: 5 }),
      e('drum', 140, 392, 16, '#a63d40', { layer: 3, c2: '#fff1d6', alt: '#3a6ea5' }),
      e('rug', 282, 398, 68, '#a63d40', { layer: 4, c2: '#f2b134', flip: false }),
      e('pond', 96, 406, 44, '#4a5a9e', { layer: 4, c2: '#ffd76e', n: 4 }),
      e('lamp', 30, 300, 24, '#ffd76e', { layer: 3, alt: '#ffb35c' }),
      e('lamp', 534, 300, 24, '#ffd76e', { layer: 3, mut: false }),
      e('bush', 206, 398, 15, '#3f6b4f', { layer: 4, c2: '#ff8fab', n: 3 }),
      e('stones', 452, 406, 40, '#6b5570', { layer: 4, n: 4, mut: false }),
    ];
    // scattered stars, a few of them mutable so the sky can hide a change
    for (let i = 0; i < 20; i++) {
      els.push(e('star', rng.range(14, 546), rng.range(16, 150), rng.range(4, 7),
        rng.pick(['#ffffff', '#ffe9b8', '#cfe0ff']),
        { layer: 0, mut: i % 6 !== 0 ? false : true, alt: '#ffd76e' }));
    }
    return els;
  },
  spares: [
    e('lantern', 408, 196, 16, '#e8483f', { layer: 2 }),
    e('jar', 488, 390, 15, '#c2543a', { layer: 3, c2: '#ffd76e' }),
    e('star', 150, 96, 10, '#fff3c4', { layer: 0 }),
    e('basket', 36, 404, 16, '#b07a3f', { layer: 3, c2: '#f2b134', n: 4 }),
    e('cat', 330, 398, 16, '#4a3a5e', { layer: 3, c2: '#ffd76e', flip: true }),
  ],
};
