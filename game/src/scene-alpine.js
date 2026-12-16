// Postcard 1 — Alpine Village at Dawn.
// The picture is data: every drawable thing is one element record in a
// 560x420 panel space. paint.js turns records into pixels; the
// difference engine mutates records. `alt` is the colour a recolour
// difference swaps in, `n` is a countable detail (windows, apples…),
// `flip` mirrors asymmetric things, `mut:false` marks pure scenery.

const e = (kind, x, y, s, c, extra = {}) => ({ kind, x, y, s, c, layer: 2, ...extra });

export const alpineScene = {
  id: 'alpine',
  name: 'Alpine Village',
  when: 'Dawn',
  sky: ['#33497e', '#c96f63', '#ffd9a3'],
  ground: ['#8fbc74', '#5d8a52'],
  groundY: 292,
  build(rng) {
    const els = [
      // sky
      e('sun', 472, 76, 33, '#ffd76e', { layer: 0, alt: '#ff9d5c' }),
      e('cloud', 196, 50, 30, '#ffe9d6', { layer: 0, alt: '#ffc9b8' }),
      e('cloud', 300, 44, 26, '#fff3e2', { layer: 0, mut: false }),
      e('cloud', 405, 118, 22, '#ffdcc8', { layer: 0, alt: '#fff3e2' }),
      e('balloon', 76, 84, 25, '#d94f4f', { layer: 0, c2: '#fff1d6', alt: '#2e8b8b' }),
      e('kite', 352, 86, 19, '#f2b134', { layer: 0, c2: '#d94f4f', flip: false }),
      e('bird', 205, 84, 13, '#33415e', { layer: 0, flip: false }),
      e('bird', 238, 104, 10, '#33415e', { layer: 0, flip: true }),
      e('bird', 168, 118, 9, '#46587a', { layer: 0, mut: false }),
      e('bird', 520, 140, 11, '#33415e', { layer: 0, flip: true }),
      // far mountains and hills
      e('mountain', 96, 218, 118, '#5b6f9e', { layer: 1, c2: '#ffffff', mut: false }),
      e('mountain', 462, 208, 128, '#6478a8', { layer: 1, c2: '#ffffff', mut: false }),
      e('mountain', 282, 228, 84, '#778cba', { layer: 1, c2: '#ffe9d6', alt: '#8a7ab8' }),
      e('hill', 60, 312, 120, '#79a866', { layer: 1, mut: false }),
      e('hill', 512, 318, 118, '#6f9f5f', { layer: 1, mut: false }),
      // village
      e('tower', 246, 258, 42, '#e8dcc4', { layer: 2, c2: '#2e7d7b', alt: '#d9c8a8' }),
      e('house', 140, 302, 46, '#fff3da', { layer: 2, c2: '#b8452f', n: 3, alt: '#cfe8d8' }),
      e('house', 345, 320, 40, '#ffe3c2', { layer: 2, c2: '#7a4a8c', n: 2, alt: '#d6e6ff' }),
      e('house', 458, 302, 35, '#f7e8ff', { layer: 2, c2: '#2e7d7b', n: 3, alt: '#ffe9b8' }),
      e('smoke', 168, 248, 16, '#ffffff', { layer: 2, n: 3 }),
      e('flag', 140, 238, 17, '#d94f4f', { layer: 2, flip: false, alt: '#2e8b8b' }),
      e('lamp', 288, 342, 23, '#ffd76e', { layer: 3, alt: '#ffb35c' }),
      e('sign', 522, 336, 24, '#8a5a33', { layer: 3, c2: '#fff3da', flip: false }),
      // trees
      e('pine', 42, 292, 40, '#2f6b46', { layer: 2, alt: '#3f8a5a' }),
      e('pine', 196, 282, 30, '#35754e', { layer: 2, alt: '#2f6b46' }),
      e('pine', 398, 276, 34, '#2f6b46', { layer: 2, alt: '#4a9a66' }),
      e('pine', 528, 272, 30, '#35754e', { layer: 2, mut: false }),
      e('tree', 210, 332, 31, '#4a9a55', { layer: 3, c2: '#d94f4f', n: 5, alt: '#7ab648' }),
      e('tree', 66, 348, 25, '#5da862', { layer: 3, c2: '#f2b134', n: 4, alt: '#4a9a55' }),
      // foreground life
      e('snowman', 408, 362, 25, '#ffffff', { layer: 3, c2: '#d94f4f', alt: '#2e8bdb' }),
      e('fence', 108, 368, 42, '#a9743f', { layer: 3, n: 5 }),
      e('fence', 486, 372, 38, '#96662f', { layer: 3, n: 4 }),
      e('crate', 302, 366, 17, '#b07a3f', { layer: 3, alt: '#8a5a33' }),
      e('barrel', 330, 372, 15, '#96662f', { layer: 3, alt: '#b07a3f' }),
      e('bush', 258, 378, 20, '#4a8a52', { layer: 3, c2: '#ff8fab', n: 4, alt: '#5da862' }),
      e('bush', 160, 390, 17, '#5da862', { layer: 4, c2: '#ffd76e', n: 3 }),
      e('stones', 238, 402, 46, '#cfc4ae', { layer: 4, n: 5, mut: false }),
      e('rock', 452, 392, 16, '#9aa3ad', { layer: 4, alt: '#7d8791' }),
      e('rock', 30, 398, 13, '#aab3bc', { layer: 4, mut: false }),
      e('mushroom', 96, 398, 13, '#d94f4f', { layer: 4, alt: '#f2b134' }),
      e('mushroom', 368, 398, 11, '#e8734a', { layer: 4, alt: '#d94f4f' }),
    ];
    // scattered meadow detail (deterministic from the level seed)
    for (let i = 0; i < 16; i++) {
      els.push(e('flower', rng.range(18, 542), rng.range(356, 410), rng.range(6, 9),
        rng.pick(['#ff8fab', '#ffd76e', '#ffffff', '#c39bd3']),
        { layer: 4, mut: i % 5 !== 0 ? false : true, alt: '#ff6b6b' }));
    }
    for (let i = 0; i < 11; i++) {
      els.push(e('grass', rng.range(14, 546), rng.range(348, 412), rng.range(8, 13),
        '#4a8a52', { layer: 4, n: rng.int(3, 6), mut: false }));
    }
    return els;
  },
  // Things that may appear only in the right-hand panel ("added" diffs).
  spares: [
    e('pine', 312, 268, 24, '#35754e', { layer: 2 }),
    e('bird', 440, 58, 12, '#33415e', { layer: 0, flip: false }),
    e('mushroom', 520, 400, 14, '#d94f4f', { layer: 4 }),
    e('flower', 420, 404, 10, '#ff8fab', { layer: 4 }),
    e('lantern', 96, 330, 15, '#ffb35c', { layer: 3 }),
  ],
};
