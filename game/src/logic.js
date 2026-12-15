// Meadow to Starlight — pure game logic for the spot-the-difference game.
// No DOM here: seeded scene generation, difference placement, hit testing
// and scoring, so Node tests can import the same code the browser plays.

export const LEVELS = [
  { name: 'Meadow Morning', differences: 5, seconds: 120, hearts: 5, seed: 1103,
    sky: ['#8fd8ff', '#dff6ff'], hill: '#7ec850', ground: '#4da33a', water: null,
    sun: '#ffd93b', sunX: 0.84, sunY: 0.16, night: false },
  { name: 'Village Noon', differences: 6, seconds: 110, hearts: 5, seed: 2207,
    sky: ['#5fc2ff', '#cdefff'], hill: '#69bd4e', ground: '#3f9434', water: null,
    sun: '#ffe14d', sunX: 0.5, sunY: 0.12, night: false },
  { name: 'Harbor Afternoon', differences: 7, seconds: 100, hearts: 4, seed: 3311,
    sky: ['#ffb36b', '#ffe3b3'], hill: '#5da860', ground: '#2e7d6b', water: '#2e8fc7',
    sun: '#ff9f2e', sunX: 0.14, sunY: 0.2, night: false },
  { name: 'Forest Dusk', differences: 8, seconds: 95, hearts: 4, seed: 4417,
    sky: ['#7a5fb0', '#f2a65a'], hill: '#3f6b4f', ground: '#274d38', water: null,
    sun: '#ff7b54', sunX: 0.78, sunY: 0.3, night: false },
  { name: 'Starlight Ridge', differences: 9, seconds: 90, hearts: 3, seed: 5521,
    sky: ['#101a3a', '#2b3a6b'], hill: '#24365e', ground: '#16263f', water: '#1d3a5f',
    sun: '#f4f1de', sunX: 0.85, sunY: 0.15, night: true },
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FLOWER_COLORS = ['#ff5d8f', '#ffd93b', '#ffffff', '#b388ff', '#ff8a3d', '#4dd0e1'];
const TREE_COLORS = ['#2e7d32', '#43a047', '#1b5e20', '#66bb6a', '#00897b'];

function buildElements(level, rng) {
  const els = [];
  let id = 0;
  const add = (kind, x, y, s, color, variant = 0) =>
    els.push({ id: id++, kind, x, y, s, color, variant });
  add('sun', level.sunX, level.sunY, 0.075, level.sun);
  for (let i = 0; i < 4; i++) add('cloud', 0.1 + rng() * 0.8, 0.08 + rng() * 0.16, 0.055 + rng() * 0.03, level.night ? '#3a4a7a' : '#ffffff');
  for (let i = 0; i < 3; i++) add('bird', 0.15 + rng() * 0.7, 0.14 + rng() * 0.2, 0.028, level.night ? '#cfd8ff' : '#33475b');
  if (level.night) for (let i = 0; i < 22; i++) add('star', rng(), rng() * 0.42, 0.008 + rng() * 0.008, '#fff9c4');
  add('house', 0.3, 0.62, 0.16, '#e8b04b', 1); // variant 1 = windows lit
  add('boat', 0.74, level.water ? 0.78 : 0.7, 0.11, '#c0392b');
  const treeXs = [0.07, 0.18, 0.52, 0.63, 0.92];
  for (const x of treeXs) add('tree', x + (rng() - 0.5) * 0.03, 0.6 + rng() * 0.08, 0.1 + rng() * 0.035, TREE_COLORS[Math.floor(rng() * TREE_COLORS.length)]);
  for (let i = 0; i < 14; i++) {
    add('flower', 0.04 + rng() * 0.92, 0.8 + rng() * 0.16, 0.02 + rng() * 0.012,
      FLOWER_COLORS[Math.floor(rng() * FLOWER_COLORS.length)]);
  }
  for (let i = 0; i < 3; i++) add('mushroom', 0.1 + rng() * 0.8, 0.86 + rng() * 0.1, 0.03, '#e74c3c');
  add('balloon', 0.62, 0.22, 0.045, '#ff5d8f');
  return els;
}

const MUTATIONS = ['remove', 'recolor', 'resize', 'move', 'toggle'];

function mutate(el, kind, rng) {
  const copy = { ...el };
  if (kind === 'remove') copy.removed = true;
  else if (kind === 'recolor') {
    const palette = el.kind === 'flower' ? FLOWER_COLORS : el.kind === 'tree' ? TREE_COLORS
      : ['#ff5d8f', '#ffd93b', '#4dd0e1', '#b388ff', '#ff8a3d', '#ffffff'];
    copy.color = palette[(palette.indexOf(el.color) + 2 + Math.floor(rng() * 3)) % palette.length] || '#ff5d8f';
    if (copy.color === el.color) copy.color = '#ff5d8f';
  } else if (kind === 'resize') copy.s = el.s * (rng() > 0.5 ? 1.55 : 0.55);
  else if (kind === 'move') { copy.x = Math.min(0.95, Math.max(0.05, el.x + (rng() > 0.5 ? 0.07 : -0.07))); copy.y = el.y + (rng() - 0.5) * 0.04; }
  else if (kind === 'toggle') copy.variant = el.variant ? 0 : 1;
  return copy;
}

/**
 * Generate one level: the original element list, the changed list, and the
 * differences (each naming the element and where to click, in 0..1 coords).
 * Differences sit at least 0.13 of the board width apart.
 */
export function generateLevel(levelIndex, seedOffset = 0) {
  const level = LEVELS[levelIndex];
  const rng = mulberry32(level.seed + seedOffset * 7919);
  const original = buildElements(level, rng);
  const candidates = original.filter((e) => e.kind !== 'star');
  // Shuffle candidates, then greedily keep well-separated ones.
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const picked = [];
  for (const el of candidates) {
    if (picked.length >= level.differences) break;
    if (picked.every((p) => Math.hypot(p.x - el.x, p.y - el.y) >= 0.16)) picked.push(el);
  }
  const changedById = new Map(original.map((e) => [e.id, { ...e }]));
  const differences = picked.map((el, i) => {
    let kind = MUTATIONS[Math.floor(rng() * MUTATIONS.length)];
    if (kind === 'toggle' && el.kind !== 'house') kind = 'recolor';
    if (kind === 'remove' && ['house', 'boat', 'sun'].includes(el.kind)) kind = el.kind === 'house' ? 'toggle' : 'recolor';
    if (el.kind === 'house' && i === 0) kind = 'toggle';
    const changed = mutate(el, kind, rng);
    changedById.set(el.id, changed);
    return { id: i, elementId: el.id, kind: el.kind, mutation: kind,
      x: (el.x + changed.x) / 2, y: (el.y + changed.y) / 2, found: false };
  });
  return { level, original, changed: [...changedById.values()], differences };
}

export const HIT_RADIUS = 0.075;

/** The unfound difference a click at (x, y) hits, or null. */
export function hitDifference(differences, x, y) {
  let best = null;
  let bestDist = HIT_RADIUS;
  for (const d of differences) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

export function findScore(levelIndex, secondsLeft) {
  return 100 + 25 * levelIndex + 5 * Math.floor(Math.max(0, secondsLeft) / 10);
}
export const HINT_COST = 75;
export const MISTAKE_COST = 25;
export function remainingCount(differences) {
  return differences.filter((d) => !d.found).length;
}
