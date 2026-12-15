// differences.js — the catalogue of mutable details in the glasshouse and
// the seeded choice of which ones differ on a given visit.
// Coordinates live in one panel's 580x580 space; scene.js draws every
// catalogue object twice, once per panel, asking variantFor() which
// version (0 = as drawn on the left, 1 = quietly altered) to paint.

import { makeRng, shuffleWith } from './rng.js';

export const PANEL_SIZE = 580;

// kind names the trick: recolour, vanish, recount, renumber, repattern.
export const DIFF_CATALOG = [
  { id: 'sign-number',   x: 290, y: 62,  r: 34, kind: 'renumber',  label: 'the fernery number on the sign' },
  { id: 'cloud',         x: 138, y: 74,  r: 34, kind: 'vanish',    label: 'a small cloud behind the glass' },
  { id: 'hanging-pot',   x: 372, y: 92,  r: 30, kind: 'recolour',  label: 'the hanging pot' },
  { id: 'clock',         x: 196, y: 116, r: 30, kind: 'renumber',  label: 'the wall clock hands' },
  { id: 'lantern-left',  x: 104, y: 140, r: 32, kind: 'recolour',  label: 'the left lantern glow' },
  { id: 'lantern-right', x: 476, y: 140, r: 32, kind: 'repattern', label: 'the right lantern stripes' },
  { id: 'banner-left',   x: 40,  y: 216, r: 30, kind: 'repattern', label: 'the left banner pattern' },
  { id: 'banner-right',  x: 540, y: 216, r: 30, kind: 'recount',   label: 'the right banner tassels' },
  { id: 'string-bulb',   x: 290, y: 184, r: 26, kind: 'vanish',    label: 'one bulb on the string lights' },
  { id: 'butterfly-a',   x: 216, y: 222, r: 28, kind: 'recolour',  label: 'the violet butterfly' },
  { id: 'butterfly-b',   x: 392, y: 196, r: 28, kind: 'vanish',    label: 'the amber butterfly' },
  { id: 'cage-bird',     x: 492, y: 238, r: 32, kind: 'recolour',  label: 'the bird in the cage' },
  { id: 'orchid-left',   x: 72,  y: 322, r: 32, kind: 'recolour',  label: 'the left orchid blooms' },
  { id: 'teapot',        x: 140, y: 356, r: 30, kind: 'recolour',  label: 'the teapot on the shelf' },
  { id: 'book-row',      x: 498, y: 348, r: 34, kind: 'recolour',  label: 'a book spine on the shelf' },
  { id: 'jar-row',       x: 436, y: 406, r: 30, kind: 'recount',   label: 'the seed jars' },
  { id: 'gnome-hat',     x: 290, y: 338, r: 32, kind: 'recolour',  label: 'the fountain gnome hat' },
  { id: 'bee',           x: 238, y: 398, r: 26, kind: 'vanish',    label: 'the bee over the flower bed' },
  { id: 'stool-plant',   x: 404, y: 438, r: 30, kind: 'vanish',    label: 'the plant on the step stool' },
  { id: 'tulips-left',   x: 148, y: 452, r: 36, kind: 'recolour',  label: 'one tulip in the left bed' },
  { id: 'tulips-right',  x: 472, y: 482, r: 36, kind: 'recount',   label: 'the tulips in the right bed' },
  { id: 'fountain-frog', x: 232, y: 462, r: 28, kind: 'vanish',    label: 'the frog on the fountain rim' },
  { id: 'koi',           x: 336, y: 496, r: 30, kind: 'recolour',  label: 'the koi in the fountain' },
  { id: 'cat',           x: 116, y: 522, r: 40, kind: 'repattern', label: 'the sleeping cat stripes' },
  { id: 'mushrooms',     x: 212, y: 542, r: 32, kind: 'recount',   label: 'the mushroom cluster' },
  { id: 'snail',         x: 384, y: 548, r: 28, kind: 'recolour',  label: 'the snail shell' },
  { id: 'watering-can',  x: 466, y: 528, r: 34, kind: 'recolour',  label: 'the watering can' },
  { id: 'hose-coil',     x: 532, y: 538, r: 30, kind: 'recolour',  label: 'the coiled garden hose' },
];

// Choose `count` differences for a visit: seeded shuffle, then a greedy
// spread pass so two tricks never crowd the same corner (a fair hunt
// sends the eye across the whole picture). Falls back to filling from
// the shuffled list if the spread rule starves the pick.
export function chooseDifferences(count, seed) {
  const rng = makeRng(seed);
  const shuffled = shuffleWith(rng, DIFF_CATALOG);
  const picked = [];
  for (const item of shuffled) {
    if (picked.length >= count) break;
    const crowded = picked.some((p) => Math.hypot(p.x - item.x, p.y - item.y) < 96);
    if (!crowded) picked.push(item);
  }
  for (const item of shuffled) {
    if (picked.length >= count) break;
    if (!picked.includes(item)) picked.push(item);
  }
  return picked.map((item) => ({ ...item, found: false, foundAt: 0 }));
}

// Which version of an object a panel paints: the right panel (side 1)
// shows the altered version of each chosen difference; everything else,
// and the whole left panel, paints version 0. That single rule is what
// guarantees the pictures differ in exactly the chosen places.
export function variantFor(differences, id, side) {
  if (side === 0) return 0;
  return differences.some((d) => d.id === id) ? 1 : 0;
}

// Nearest still-unfound difference within reach of a panel-local point.
export function hitTest(differences, x, y, clickRadius) {
  let best = null;
  let bestDist = Infinity;
  for (const d of differences) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    const reach = Math.max(clickRadius, d.r);
    if (dist <= reach && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

export function remainingCount(differences) {
  return differences.filter((d) => !d.found).length;
}

export function foundCount(differences) {
  return differences.filter((d) => d.found).length;
}

// Sanity for tests and the console: catalogue ids unique, points in panel.
export function catalogueIsSound() {
  const ids = new Set(DIFF_CATALOG.map((d) => d.id));
  return ids.size === DIFF_CATALOG.length
    && DIFF_CATALOG.every((d) => d.x >= 0 && d.x <= PANEL_SIZE && d.y >= 0 && d.y <= PANEL_SIZE);
}
