// Postcard 3 — Desert Oasis at Noon.
// The hardest card: bright sand, a turquoise pool and fourteen mostly
// subtle changes (nearby colours, small resizes, one coconut more or
// less, a flipped pattern). Same element-record format as the other
// postcards; see scene-alpine.js for the field meanings.

const e = (kind, x, y, s, c, extra = {}) => ({ kind, x, y, s, c, layer: 2, ...extra });

export const oasisScene = {
  id: 'oasis',
  name: 'Desert Oasis',
  when: 'Noon',
  sky: ['#2f9fd8', '#8fd8f2', '#fff3c4'],
  ground: ['#f2d492', '#dfae62'],
  groundY: 268,
  build(rng) {
    const els = [
      // midday sky
      e('sun', 82, 72, 36, '#ffd23f', { layer: 0, alt: '#ff9d3f' }),
      e('cloud', 250, 58, 30, '#ffffff', { layer: 0, alt: '#eaf6ff' }),
      e('cloud', 452, 84, 25, '#ffffff', { layer: 0, mut: false }),
      e('cloud', 360, 128, 19, '#f4fbff', { layer: 0, alt: '#ffffff' }),
      e('bird', 180, 104, 12, '#2b4a67', { layer: 0, flip: false }),
      e('bird', 214, 124, 9, '#2b4a67', { layer: 0, flip: true }),
      e('bird', 512, 150, 10, '#3a5f82', { layer: 0, flip: false }),
      e('kite', 148, 158, 16, '#e8483f', { layer: 0, c2: '#f2b134', flip: true }),
      e('cloud', 528, 196, 17, '#f4fbff', { layer: 0, mut: false }),
      // dunes behind everything
      e('dune', 70, 286, 150, '#e3ac5e', { layer: 1, mut: false }),
      e('dune', 500, 280, 160, '#d99f52', { layer: 1, mut: false }),
      e('dune', 286, 300, 170, '#f2d492', { layer: 1, alt: '#eec27e' }),
      // palms around the pool
      e('palm', 150, 262, 52, '#3f9a55', { layer: 2, c2: '#8a5a33', n: 3, flip: false, alt: '#57b06a' }),
      e('palm', 428, 252, 58, '#35914e', { layer: 2, c2: '#8a5a33', n: 4, flip: true, alt: '#3f9a55' }),
      e('palm', 316, 238, 40, '#4aa862', { layer: 2, c2: '#96662f', n: 3, flip: false }),
      e('palm', 66, 300, 38, '#3f9a55', { layer: 2, c2: '#8a5a33', n: 2, flip: true, mut: false }),
      // camp
      e('tent', 118, 322, 54, '#c2543a', { layer: 2, c2: '#fff1d6', flip: false, alt: '#a63d40' }),
      e('tent', 494, 290, 34, '#2e8b8b', { layer: 2, c2: '#ffe9b8', flip: true, alt: '#35914e' }),
      e('flag', 118, 262, 15, '#f2b134', { layer: 2, flip: false, alt: '#e8483f' }),
      e('camel', 392, 344, 42, '#c98d54', { layer: 3, c2: '#a63d40', flip: false, alt: '#b87a45' }),
      e('umbrella', 338, 298, 30, '#e8483f', { layer: 3, c2: '#fff1d6', flip: false, alt: '#f2b134' }),
      // the pool
      e('pond', 268, 356, 102, '#2ec4b6', { layer: 3, c2: '#ffffff', n: 6, alt: '#25a8c4' }),
      e('reed', 178, 344, 22, '#4a9a55', { layer: 3, n: 5 }),
      e('reed', 362, 350, 20, '#57b06a', { layer: 3, n: 4 }),
      e('reed', 232, 384, 16, '#4a9a55', { layer: 4, n: 4, mut: false }),
      // desert plants and clutter
      e('cactus', 44, 356, 30, '#3f8a52', { layer: 3, c2: '#ff8fab', flip: false, alt: '#35914e' }),
      e('cactus', 526, 362, 26, '#35914e', { layer: 3, c2: '#ffd76e', flip: true }),
      e('cactus', 218, 306, 19, '#4aa862', { layer: 3, c2: '#ff8fab', flip: true }),
      e('well', 196, 368, 25, '#b8a88e', { layer: 3, c2: '#8a5a33', alt: '#a3947a' }),
      e('jar', 160, 384, 16, '#c2543a', { layer: 3, c2: '#ffd76e', alt: '#b34a34' }),
      e('jar', 486, 384, 14, '#a63d40', { layer: 3, c2: '#ffe9b8', alt: '#c2543a' }),
      e('basket', 92, 392, 17, '#b07a3f', { layer: 3, c2: '#e8734a', n: 5 }),
      e('crate', 448, 392, 15, '#b07a3f', { layer: 3, alt: '#96662f' }),
      e('rug', 128, 404, 62, '#7a4a8c', { layer: 4, c2: '#f2b134', flip: false }),
      e('sign', 236, 298, 20, '#8a5a33', { layer: 3, c2: '#fff1d6', flip: true }),
      e('rock', 520, 404, 15, '#c9b18c', { layer: 4, alt: '#b89a6e' }),
      e('rock', 36, 404, 12, '#d6bd94', { layer: 4, mut: false }),
      e('bush', 252, 318, 16, '#7a9a4f', { layer: 3, c2: '#ffd76e', n: 3, alt: '#8aa85c' }),
      e('stones', 330, 406, 42, '#e3cda0', { layer: 4, n: 5, mut: false }),
      e('bush', 322, 330, 15, '#7a9a4f', { layer: 3, c2: '#ff8fab', n: 3, alt: '#8aa85c' }),
    ];
    // desert flowers and dry grass, a few mutable
    for (let i = 0; i < 13; i++) {
      els.push(e('flower', rng.range(16, 544), rng.range(366, 412), rng.range(6, 9),
        rng.pick(['#ff8fab', '#ffd76e', '#e8734a', '#ffffff']),
        { layer: 4, mut: i % 4 !== 0 ? false : true, alt: '#e8483f' }));
    }
    for (let i = 0; i < 9; i++) {
      els.push(e('grass', rng.range(14, 546), rng.range(340, 410), rng.range(8, 12),
        '#b8a04f', { layer: 4, n: rng.int(3, 5), mut: false }));
    }
    return els;
  },
  spares: [
    e('cactus', 262, 276, 20, '#3f8a52', { layer: 3, c2: '#ffd76e', flip: false }),
    e('jar', 404, 398, 14, '#c2543a', { layer: 3, c2: '#ffd76e' }),
    e('bird', 408, 66, 11, '#2b4a67', { layer: 0, flip: true }),
    e('flower', 470, 408, 10, '#ff8fab', { layer: 4 }),
    e('reed', 150, 372, 17, '#4a9a55', { layer: 3, n: 4 }),
  ],
};
