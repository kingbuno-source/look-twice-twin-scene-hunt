// The difference engine: picks a spread of tagged props from a scene and
// mutates their copies in the right-hand picture. Selection is seeded per
// scene, so a level always hides the same differences in the same places,
// spread across the whole picture instead of clumping in one corner.

import { buildSceneProps } from './scenes.js';
import { makeRng } from './rng.js';
import { CLICK_RADIUS } from './config.js';

function cloneProps(props) {
  return props.map((p) => Object.assign({}, p));
}

function applyMutation(p) {
  switch (p.mut) {
    case 'remove':
      p.removed = true;
      break;
    case 'recolor':
      if (p.altRoof) p.alt = p.alt === '#37d67a' ? '#ff5d5d' : '#37d67a';
      else if (p.altFlag) p.alt = p.alt === '#37d67a' ? '#ff5d5d' : '#37d67a';
      else if (p.k === 'boat') p.alt = '#ff5d5d'; // the sail, not the hull
      else p.c = p.alt && p.alt !== p.c ? p.alt : '#ff2e88';
      break;
    case 'label':
      p.label = p.altLabel || p.label;
      break;
    case 'lit':
    case 'hat':
    case 'fruit':
      p.lit = !p.lit;
      break;
    case 'move':
      p.x += p.dx || 34;
      break;
    case 'grow':
      p.s = Math.round(p.s * 1.38);
      break;
    case 'flip':
      p.flip = !p.flip;
      if (p.k === 'sign' && p.label) p.label = p.label.replace('>', '<');
      break;
    default:
      break;
  }
}

// Greedy spread: shuffle the candidates, then take ones far from those
// already chosen, relaxing the distance until the quota is filled.
function pickSpread(candidates, count, rng) {
  // Interleave mutation kinds first, so a level mixes recolors, removals,
  // label changes and flips instead of hiding five of the same trick.
  const byKind = new Map();
  for (const cand of candidates) {
    if (!byKind.has(cand.mut)) byKind.set(cand.mut, []);
    byKind.get(cand.mut).push(cand);
  }
  const groups = rng.shuffle([...byKind.values()].map((g) => rng.shuffle(g)));
  const shuffled = [];
  for (let round = 0; shuffled.length < candidates.length; round++) {
    for (const group of groups) {
      if (group[round]) shuffled.push(group[round]);
    }
  }
  const chosen = [];
  for (const minDist of [150, 118, 92, 68, 0]) {
    for (const cand of shuffled) {
      if (chosen.length >= count) return chosen;
      if (chosen.includes(cand)) continue;
      const farEnough = chosen.every((other) => {
        const dx = other.x - cand.x;
        const dy = other.y - cand.y;
        return dx * dx + dy * dy >= minDist * minDist;
      });
      if (farEnough) chosen.push(cand);
    }
  }
  return chosen;
}

export function buildPair(scene) {
  const left = buildSceneProps(scene);
  const right = cloneProps(left);
  const candidates = left.filter((p) => p.mut);
  const rng = makeRng(scene.seed * 7 + 13);
  const chosen = pickSpread(candidates, scene.diffs, rng);
  const diffs = chosen.map((cand) => {
    const index = left.indexOf(cand);
    applyMutation(right[index]);
    const moved = cand.mut === 'move' ? (cand.dx || 34) / 2 : 0;
    return {
      x: cand.x + moved,
      y: cand.y,
      r: CLICK_RADIUS,
      kind: cand.mut,
      what: cand.what || 'something changed',
      found: false,
      pop: 0, // marker pop animation, 0..1
    };
  });
  return { left, right, diffs, candidateCount: candidates.length };
}
