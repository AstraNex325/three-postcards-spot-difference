// Difference engine: picks fair, well-spread elements from a postcard
// and mutates them into the right-hand panel. Difficulty rises by
// subtlety, not just count — level 1 removes and recolours boldly,
// level 3 mostly nudges colours, sizes, counts and patterns.

export const LEVELS = [
  { count: 8, seconds: 180, hints: 3, spacing: 86,
    kinds: ['remove', 'add', 'recolor', 'move', 'resize', 'remove', 'recolor', 'flip'] },
  { count: 11, seconds: 210, hints: 3, spacing: 76,
    kinds: ['remove', 'recolor', 'count', 'flip', 'add', 'move', 'resize',
      'recolor', 'count', 'remove', 'flip'] },
  { count: 14, seconds: 240, hints: 2, spacing: 66,
    kinds: ['recolor', 'count', 'resize', 'flip', 'recolor', 'move', 'count',
      'add', 'resize', 'recolor', 'flip', 'count', 'remove', 'move'] },
];

// Kinds whose picture visibly mirrors, so a flip is a real difference.
const FLIPPABLE = new Set(['flag', 'kite', 'cat', 'camel', 'palm', 'cactus',
  'sign', 'umbrella', 'rug', 'banner', 'stall', 'tent', 'bird', 'person', 'house']);
// Kinds carrying a countable detail `n`.
const COUNTABLE = new Set(['house', 'tree', 'stall', 'lights', 'banner',
  'fence', 'basket', 'pond', 'bush', 'palm', 'reed', 'smoke', 'grass']);
// Big backdrop shapes: only a colour change stays fair on these.
const BACKDROP = new Set(['mountain', 'hill', 'dune', 'skyline', 'pond', 'rug', 'stones']);

const LABELS = {
  remove: 'something vanished', add: 'something appeared',
  recolor: 'a colour changed', move: 'something shifted',
  resize: 'something grew or shrank', flip: 'a pattern flipped',
  count: 'a count changed',
};

function canApply(kind, el) {
  if (el.mut === false) return false;
  if (kind === 'flip') return FLIPPABLE.has(el.kind);
  if (kind === 'count') return COUNTABLE.has(el.kind) && (el.n || 0) >= 2;
  if (kind === 'recolor') return Boolean(el.alt);
  // Never vanish a landmark (a whole stall or tent reads as a bug).
  if (kind === 'remove') return !BACKDROP.has(el.kind) && el.s >= 11 && el.s <= 52;
  if (kind === 'move' || kind === 'resize') return !BACKDROP.has(el.kind) && el.s >= 12;
  return false;
}

/** Apply one mutation; returns the mutated clone, or null for removal. */
function mutate(el, kind, rng, levelIndex) {
  const out = { ...el };
  const subtle = levelIndex; // 0 bold … 2 subtle
  if (kind === 'remove') return null;
  if (kind === 'recolor') out.c = el.alt;
  if (kind === 'flip') out.flip = !el.flip;
  if (kind === 'count') out.n = Math.max(1, (el.n || 2) + (rng.chance(0.5) ? 1 : -1));
  if (kind === 'resize') {
    const grow = [1.5, 1.36, 1.24][subtle];
    const shrink = [0.6, 0.7, 0.79][subtle];
    out.s = el.s * (rng.chance(0.5) ? grow : shrink);
  }
  if (kind === 'move') {
    const dist = [30, 22, 16][subtle];
    const a = rng.range(0, Math.PI * 2);
    out.x = Math.min(540, Math.max(20, el.x + Math.cos(a) * dist));
    out.y = Math.min(402, Math.max(24, el.y + Math.sin(a) * dist * 0.7));
  }
  return out;
}

/**
 * Build a level: returns the right-panel element list plus difference
 * records {x, y, r, kind, label, found} in panel coordinates.
 */
export function buildDifferences(scene, baseElements, levelIndex, rng) {
  const level = LEVELS[levelIndex];
  const wanted = rng.shuffle(level.kinds.slice()).map((kind) => ({ kind, done: false }));
  // Prefer big, interesting elements (a chalet, a stall, a camel) over
  // pebbles, with enough jitter that seeds still deal different puzzles.
  const candidates = baseElements
    .filter((el) => el.mut !== false)
    .map((el) => ({ el, score: Math.min(el.s, 58) + rng.range(0, 30) }))
    .sort((a, b) => b.score - a.score)
    .map(({ el }) => el);
  const spares = rng.shuffle(scene.spares.slice());
  const diffs = [];
  const mutated = new Map(); // element id -> clone | null
  const added = [];

  const farEnough = (x, y, spacing) =>
    diffs.every((d) => Math.hypot(d.x - x, d.y - y) >= spacing);

  for (let pass = 0; pass < 3 && diffs.length < level.count; pass++) {
    const spacing = level.spacing * [1, 0.82, 0.64][pass];
    for (const entry of wanted) {
      const kind = entry.kind;
      if (diffs.length >= level.count) break;
      if (entry.done) continue;
      if (kind === 'add') {
        const spare = spares.find((sp) => farEnough(sp.x, sp.y, spacing)
          && !added.some((a) => a.x === sp.x && a.y === sp.y));
        if (!spare) continue;
        added.push({ ...spare });
        diffs.push(makeDiff(spare, kind, pass));
        entry.done = true;
        continue;
      }
      const el = candidates.find((c) => !mutated.has(c.id)
        && canApply(kind, c) && farEnough(c.x, c.y, spacing));
      if (!el) continue;
      mutated.set(el.id, mutate(el, kind, rng, levelIndex));
      diffs.push(makeDiff(el, kind, pass));
      entry.done = true;
    }
  }
  // Last resort (should not happen with these scenes): any spare change
  // that keeps the promised count, spacing be damned.
  for (const el of candidates) {
    if (diffs.length >= level.count) break;
    if (mutated.has(el.id) || !canApply('remove', el)) continue;
    mutated.set(el.id, null);
    diffs.push(makeDiff(el, 'remove', 9));
  }

  const right = [];
  for (const el of baseElements) {
    if (!mutated.has(el.id)) right.push(el);
    else if (mutated.get(el.id)) right.push(mutated.get(el.id));
  }
  right.push(...added);
  return { right, diffs };
}

function makeDiff(el, kind, pass) {
  return {
    x: el.x, y: el.y,
    r: Math.min(48, Math.max(25, el.s * 1.05)),
    kind, planned: kind, pass,
    label: LABELS[kind],
    found: false,
  };
}

/** The unfound difference under a panel-space point, or null. */
export function hitTest(diffs, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of diffs) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}
