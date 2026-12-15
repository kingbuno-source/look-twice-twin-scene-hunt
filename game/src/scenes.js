// The eight scenes. Each builder lays out a dense little diorama from the
// shared prop painters, seeded so both panels start pixel-identical.
// Props that can hide a difference carry a `mut` tag saying how they may
// change in the right-hand picture (see differences.js); `what` is the
// plain-words name the game announces when that difference is found.

import { makeRng } from './rng.js';

export const SCENES = [
  { id: 'harbour', name: 'Harbour Market', sub: 'Stalls, sails and gulls at noon', difficulty: 'Easy', diffs: 5, time: 150, par: 75, hints: 3, seed: 1103,
    sky: ['#6ec6e8', '#dff6ff'], far: '#8fb8d8', ground: '#e8c48a', groundY: 392, floor: 'planks', sun: [528, 62], night: false },
  { id: 'bakery', name: 'Bakery Lane', sub: 'Warm windows and cake stands', difficulty: 'Easy', diffs: 6, time: 150, par: 85, hints: 3, seed: 2207,
    sky: ['#f7c98b', '#fff1d6'], far: '#d9a06b', ground: '#c9a37e', groundY: 408, floor: 'cobble', sun: [70, 58], night: false },
  { id: 'garden', name: 'Garden Festival', sub: 'Tents, balloons and flower rows', difficulty: 'Medium', diffs: 7, time: 140, par: 90, hints: 3, seed: 3313,
    sky: ['#7fd4c1', '#eafff3'], far: '#5aa469', ground: '#79c25f', groundY: 356, floor: 'grass', sun: [540, 56], night: false },
  { id: 'lighthouse', name: 'Lighthouse Cove', sub: 'Dusk boats under the beam', difficulty: 'Medium', diffs: 8, time: 135, par: 95, hints: 3, seed: 4421,
    sky: ['#5b6fb8', '#f2a65a'], far: '#46538c', ground: '#3e7cb1', groundY: 372, floor: 'waves', sun: [86, 74], night: false },
  { id: 'station', name: 'Night Train Station', sub: 'Platform lamps and the 21:40', difficulty: 'Hard', diffs: 9, time: 130, par: 100, hints: 2, seed: 5531,
    sky: ['#1d2a5e', '#4a3a7d'], far: '#2c3566', ground: '#5a5470', groundY: 420, floor: 'tiles', sun: [548, 54], night: true },
  { id: 'lodge', name: 'Mountain Lodge', sub: 'Snow, pines and lamplight', difficulty: 'Hard', diffs: 10, time: 125, par: 105, hints: 2, seed: 6643,
    sky: ['#a8d8f0', '#ffffff'], far: '#7fa8c9', ground: '#eef6fb', groundY: 368, floor: 'snow', sun: [78, 60], night: false },
  { id: 'aquarium', name: 'Aquarium Hall', sub: 'Tanks of fish and bubbles', difficulty: 'Expert', diffs: 11, time: 120, par: 110, hints: 2, seed: 7757,
    sky: ['#123a5e', '#1d6f8e'], far: '#0e2c47', ground: '#274b63', groundY: 436, floor: 'tiles', sun: null, night: true },
  { id: 'observatory', name: 'Observatory Hill', sub: 'Star party above the town', difficulty: 'Expert', diffs: 12, time: 115, par: 110, hints: 2, seed: 8867,
    sky: ['#141b4d', '#3d2c7a'], far: '#232a5e', ground: '#2e5e4e', groundY: 400, floor: 'grass', sun: [552, 56], night: true },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs, 0);

function add(props, k, x, y, s, c, opts) {
  const p = Object.assign({ k, x, y, s, c, seed: props.length * 37 + 11, z: 2 }, opts || {});
  props.push(p);
  return p;
}

function cloudsAndBirds(props, rng, night, birdColor) {
  for (let i = 0; i < 4; i++) {
    add(props, 'cloud', 78 + i * 148 + rng.range(-16, 16), 44 + (i % 2) * 38, rng.range(24, 34),
      night ? 'rgba(70,80,140,0.85)' : 'rgba(255,255,255,0.92)', { z: 0 });
  }
  const spots = [[120, 108], [238, 82], [352, 118], [468, 88], [548, 132]];
  spots.forEach(([x, y], i) => {
    add(props, 'bird', x, y, 13, birdColor, {
      z: 1, flip: i % 2 === 0,
      mut: i === 1 ? 'remove' : i === 3 ? 'recolor' : null,
      alt: '#ff8fab', what: i === 1 ? 'a bird vanished from the sky' : 'a bird changed colour',
    });
  });
}

function crowd(props, rng, y, count, palette, mutEvery) {
  for (let i = 0; i < count; i++) {
    const x = 52 + i * (512 / Math.max(1, count - 1)) + rng.range(-13, 13);
    const tagged = i % mutEvery === 1;
    add(props, 'person', x, Math.min(y, 476) + rng.range(-6, 6), rng.range(19, 23), palette[i % palette.length], {
      z: 4, flip: rng.chance(0.3), lit: i % 3 === 0, alt: '#ffd166',
      mut: tagged ? (i % 2 ? 'recolor' : 'hat') : null,
      what: i % 2 ? 'a shirt changed colour' : 'a hat appeared or vanished',
    });
  }
}

function foreground(props, rng, y, crates) {
  y = Math.min(y, 490);
  crates.forEach(([x, label], i) => {
    add(props, 'crate', x, y, 20, ['#c98d54', '#a9714b', '#d9a05b'][i % 3], {
      z: 4, label,
      mut: i === 1 ? 'remove' : i === 3 ? 'label' : null,
      altLabel: '9', what: i === 1 ? 'a crate went missing' : 'a crate number changed',
    });
  });
  add(props, 'barrel', 96, y + 2, 20, '#8a5a3b', { z: 4, mut: 'recolor', alt: '#2ec4b6', what: 'a barrel turned teal' });
  add(props, 'cat', 512, y + 8, 16, '#f4a259', { z: 5, flip: false, mut: 'flip', what: 'the cat turned around' });
}

function lamps(props, xs, y, lit, color) {
  xs.forEach((x, i) => {
    add(props, 'lamp', x, y, 34, color || '#33415c', {
      z: 3, lit,
      mut: i === 0 ? 'lit' : null, what: 'a lamp switched on or off',
    });
  });
}

function buildHarbour(rng) {
  const p = [];
  cloudsAndBirds(p, rng, false, '#ffffff');
  const houses = ['#f2d5a7', '#e8a2a2', '#a7c8e8', '#b5d99c', '#f7e3b0'];
  houses.forEach((c, i) => add(p, 'house', 66 + i * 122, 238, 46, c, {
    z: 1, alt: ['#c75146', '#6c4bd8', '#2a9d8f', '#e76f51', '#457b9d'][i], seed: 40 + i * 13,
    mut: i === 2 ? 'recolor' : null, what: 'a house wall changed colour',
  }));
  add(p, 'boat', 128, 348, 47, '#e63946', { z: 2, label: '7', alt: '#fff7e8', mut: 'label', altLabel: '3', what: 'the boat number changed' });
  add(p, 'boat', 318, 362, 54, '#2a9d8f', { z: 2, label: '12', alt: '#ffd166', flip: true, mut: 'recolor', alt2: true, what: 'a sail changed colour' });
  add(p, 'boat', 498, 344, 43, '#457b9d', { z: 2, label: '5', alt: '#ff8fab', mut: 'move', dx: 34, what: 'a boat drifted sideways' });
  add(p, 'stall', 104, 448, 52, '#e63946', { z: 3, label: 'FISH 12', mut: 'recolor', alt: '#2ec4b6', what: 'the fish stall awning turned teal' });
  add(p, 'stall', 308, 456, 56, '#ffb703', { z: 3, label: 'FRUIT 8', mut: 'label', altLabel: 'FRUIT 3', what: 'the fruit price changed' });
  add(p, 'stall', 508, 448, 52, '#6c4bd8', { z: 3, label: 'BREAD 5', mut: 'remove', what: 'a whole stall vanished' });
  add(p, 'flag', 308, 356, 26, '#ff5d5d', { z: 3, mut: 'recolor', alt: '#37d67a', what: 'the market flag changed colour' });
  add(p, 'sign', 206, 404, 30, '#2a9d8f', { z: 4, label: 'PIER 4', mut: 'label', altLabel: 'PIER 9', what: 'the pier sign changed' });
  lamps(p, [36, 584], 430, false);
  crowd(p, rng, 486, 6, ['#e63946', '#2ec4b6', '#ffb703', '#6c4bd8', '#ff8fab', '#457b9d'], 2);
  foreground(p, rng, 492, [[168, '4'], [428, '6'], [566, '2'], [250, '8']]);
  return p;
}

function buildBakery(rng) {
  const p = [];
  cloudsAndBirds(p, rng, false, '#8d6e63');
  const shops = [['#f7d6b5', 'BAKE'], ['#f2b8c6', 'CAFE 9'], ['#bfe3d0', 'BOOKS'], ['#f7e3b0', 'TEA 4']];
  shops.forEach(([c, label], i) => add(p, 'building', 84 + i * 150, 252, 56, c, {
    z: 1, label, seed: 90 + i * 29, lit: i % 2 === 0,
    mut: i === 1 ? 'label' : i === 3 ? 'recolor' : null,
    altLabel: 'CAFE 6', alt: '#9fc7e8', what: i === 1 ? 'the cafe sign changed' : 'a shopfront changed colour',
  }));
  add(p, 'stall', 150, 420, 54, '#e76f51', { z: 3, label: 'CAKES 6', mut: 'recolor', alt: '#2a9d8f', what: 'the cake stall awning changed' });
  add(p, 'stall', 462, 420, 54, '#f4a259', { z: 3, label: 'PIES 4', mut: 'label', altLabel: 'PIES 9', what: 'the pie price changed' });
  [104, 196, 416, 508].forEach((x, i) => add(p, 'cake', x, 392 + (i % 2) * 14, 22,
    ['#ff8fab', '#ffd166', '#c77dff', '#7bd88f'][i], {
      z: 4, mut: i === 2 ? 'remove' : i === 0 ? 'recolor' : null, alt: '#4cc9f0',
      what: i === 2 ? 'a cake went missing' : 'a cake changed flavour colour',
    }));
  add(p, 'tree', 306, 392, 44, '#5aa469', { z: 2, lit: true, alt: '#ff5d5d', mut: 'fruit', what: 'the tree grew or lost fruit' });
  add(p, 'sign', 306, 452, 30, '#c75146', { z: 4, label: 'OPEN 7', mut: 'label', altLabel: 'OPEN 9', what: 'the opening hour changed' });
  add(p, 'bench', 306, 486, 34, '#a9714b', { z: 3, mut: 'move', dx: -36, what: 'the bench slid sideways' });
  add(p, 'balloon', 556, 300, 20, '#ff5d5d', { z: 3, mut: 'recolor', alt: '#37d67a', what: 'a balloon changed colour' });
  add(p, 'balloon', 52, 316, 18, '#4cc9f0', { z: 3, mut: 'remove', what: 'a balloon floated away' });
  lamps(p, [36, 584], 428, true, '#7a4a2b');
  crowd(p, rng, 486, 6, ['#e76f51', '#2a9d8f', '#f4a259', '#9d4edd', '#ef476f', '#118ab2'], 2);
  foreground(p, rng, 494, [[216, '3'], [398, '5'], [566, '1'], [66, '7']]);
  return p;
}

function buildGarden(rng) {
  const p = [];
  cloudsAndBirds(p, rng, false, '#3d5a80');
  [92, 308, 524].forEach((x, i) => add(p, 'tree', x, 268, 58, ['#4e9a51', '#5aa469', '#3f8f4f'][i], {
    z: 1, lit: i !== 1, alt: '#ffd166', mut: i === 0 ? 'fruit' : i === 2 ? 'grow' : null,
    what: i === 0 ? 'a tree grew or lost fruit' : 'a tree suddenly grew',
  }));
  add(p, 'tent', 150, 392, 58, '#ff8fab', { z: 2, alt: '#ff5d5d', mut: 'recolor', altFlag: true, what: 'the tent flag changed colour' });
  add(p, 'tent', 466, 392, 58, '#4cc9f0', { z: 2, alt: '#ffd166', flip: true, mut: 'flip', what: 'the tent flag flipped sides' });
  add(p, 'stall', 308, 408, 54, '#ffb703', { z: 3, label: 'LEMON 3', mut: 'label', altLabel: 'LEMON 8', what: 'the lemonade price changed' });
  [70, 128, 238, 378, 488, 552].forEach((x, i) => add(p, 'balloon', x, 300 + (i % 3) * 26, 18,
    ['#ff5d5d', '#ffd166', '#37d67a', '#c77dff', '#ff8fab', '#4cc9f0'][i], {
      z: 3, mut: i === 3 ? 'remove' : i === 1 ? 'recolor' : null, alt: '#ff8fab',
      what: i === 3 ? 'a balloon floated away' : 'a balloon changed colour',
    }));
  for (let i = 0; i < 12; i++) {
    add(p, 'flower', 34 + i * 50 + rng.range(-8, 8), 478 + (i % 2) * 18, 13,
      ['#ff5d5d', '#ffd166', '#c77dff', '#ff8fab'][i % 4], {
        z: 4, mut: i === 6 ? 'remove' : i === 9 ? 'recolor' : null, alt: '#ffffff',
        what: i === 6 ? 'a flower was picked' : 'a flower turned white',
      });
  }
  add(p, 'sign', 308, 318, 30, '#2a9d8f', { z: 3, label: 'FAIR 10', mut: 'label', altLabel: 'FAIR 12', what: 'the fair sign changed' });
  add(p, 'bench', 150, 472, 32, '#8a5a3b', { z: 3, mut: 'move', dx: 34, what: 'the bench slid sideways' });
  lamps(p, [36, 584], 420, false, '#2e5e4e');
  crowd(p, rng, 458, 7, ['#ff5d5d', '#37d67a', '#ffd166', '#4cc9f0', '#c77dff', '#ff8fab', '#2ec4b6'], 2);
  foreground(p, rng, 500, [[250, '2'], [368, '4'], [566, '6'], [66, '8']]);
  return p;
}

function buildLighthouse(rng) {
  const p = [];
  cloudsAndBirds(p, rng, false, '#ffffff');
  add(p, 'lighthouse', 128, 252, 62, '#e63946', { z: 2, lit: true, mut: 'lit', what: 'the lighthouse beam switched off or on' });
  [300, 420, 532].forEach((x, i) => add(p, 'house', x, 300, 44, ['#f2d5a7', '#a7c8e8', '#f2b8c6'][i], {
    z: 1, alt: ['#6c4bd8', '#c75146', '#2a9d8f'][i], seed: 130 + i * 17,
    mut: i === 1 ? 'recolor' : null, altRoof: true, what: 'a cottage roof changed colour',
  }));
  add(p, 'boat', 210, 420, 50, '#ffb703', { z: 3, label: '9', alt: '#fff7e8', mut: 'label', altLabel: '6', what: 'the boat number changed' });
  add(p, 'boat', 420, 436, 56, '#2ec4b6', { z: 3, label: '21', alt: '#ff8fab', flip: true, mut: 'move', dx: -36, what: 'a boat drifted sideways' });
  add(p, 'boat', 552, 408, 40, '#e76f51', { z: 3, label: '4', alt: '#ffffff', mut: 'remove', what: 'a boat sailed away' });
  [52, 252, 352, 486].forEach((x, i) => add(p, 'rock', x, 478 + (i % 2) * 14, 30, '#7d8597', {
    z: 4, mut: i === 2 ? 'grow' : null, what: 'a rock grew bigger',
  }));
  add(p, 'sign', 128, 416, 30, '#33415c', { z: 4, label: 'COVE 2', mut: 'label', altLabel: 'COVE 7', what: 'the cove sign changed' });
  add(p, 'flag', 300, 392, 24, '#ffd166', { z: 3, mut: 'flip', what: 'the flag flipped sides' });
  add(p, 'tree', 566, 330, 40, '#2e6e4e', { z: 2, lit: false, alt: '#ffd166', mut: 'fruit', what: 'the pine grew fruit' });
  lamps(p, [206, 584], 452, true);
  crowd(p, rng, 492, 5, ['#ffd166', '#e63946', '#2ec4b6', '#ff8fab', '#4cc9f0'], 2);
  foreground(p, rng, 496, [[150, '5'], [322, '3'], [470, '8'], [66, '1']]);
  return p;
}

function buildStation(rng) {
  const p = [];
  cloudsAndBirds(p, rng, true, '#cfd8dc');
  [96, 308, 520].forEach((x, i) => add(p, 'building', x, 218, 54, ['#5a4a7d', '#6c5a8f', '#4a5a8f'][i], {
    z: 1, label: ['HOTEL', 'CAFE 24', 'TAXI'][i], seed: 210 + i * 31, lit: true,
    mut: i === 1 ? 'label' : null, altLabel: 'CAFE 12', what: 'the cafe sign changed',
  }));
  add(p, 'train', 308, 372, 62, '#3a86ff', { z: 3, label: 'NIGHT 21:40', lit: true, mut: 'label', altLabel: 'NIGHT 22:40', what: 'the departure time changed' });
  add(p, 'sign', 84, 330, 30, '#221a33', { z: 4, label: 'PLAT 3', mut: 'label', altLabel: 'PLAT 8', what: 'the platform number changed' });
  add(p, 'sign', 532, 330, 30, '#221a33', { z: 4, label: 'EXIT >', mut: 'flip', what: 'the exit sign flipped' });
  add(p, 'bench', 140, 458, 34, '#7a4a2b', { z: 3, mut: 'move', dx: 36, what: 'the bench slid sideways' });
  add(p, 'bench', 476, 458, 34, '#7a4a2b', { z: 3, mut: 'remove', what: 'a bench vanished' });
  [210, 260, 356, 406].forEach((x, i) => add(p, 'crate', x, 466, 20, ['#c75146', '#2a9d8f', '#ffb703', '#6c4bd8'][i], {
    z: 4, label: String(i + 2), mut: i === 2 ? 'recolor' : null, alt: '#ff5d5d', what: 'a suitcase changed colour',
  }));
  add(p, 'balloon', 556, 268, 18, '#ffd166', { z: 3, mut: 'remove', what: 'a balloon floated away' });
  add(p, 'flag', 308, 282, 24, '#ff5d5d', { z: 2, mut: 'recolor', alt: '#37d67a', what: 'the station flag changed colour' });
  lamps(p, [36, 190, 426, 584], 430, true);
  crowd(p, rng, 490, 7, ['#ffd166', '#ff5d5d', '#37d67a', '#4cc9f0', '#ff8fab', '#c77dff', '#2ec4b6'], 2);
  foreground(p, rng, 500, [[96, '4'], [308, '6'], [520, '2'], [180, '9']]);
  return p;
}

function buildLodge(rng) {
  const p = [];
  cloudsAndBirds(p, rng, false, '#3d5a80');
  [70, 170, 452, 552].forEach((x, i) => add(p, 'tree', x, 300 + (i % 2) * 26, 56, '#2e6e4e', {
    z: 1, lit: i === 1, alt: '#ff5d5d', mut: i === 2 ? 'fruit' : i === 0 ? 'grow' : null,
    what: i === 2 ? 'a pine grew red fruit' : 'a pine suddenly grew',
  }));
  add(p, 'house', 308, 326, 80, '#b07d4f', { z: 2, alt: '#8a4b2b', seed: 77, mut: 'recolor', altRoof: true, what: 'the lodge roof changed colour' });
  add(p, 'sign', 308, 446, 30, '#5b3a24', { z: 4, label: 'LODGE 6', mut: 'label', altLabel: 'LODGE 9', what: 'the lodge sign changed' });
  add(p, 'tent', 128, 442, 50, '#e76f51', { z: 3, alt: '#ffd166', mut: 'flip', what: 'the tent flag flipped sides' });
  add(p, 'tent', 488, 442, 50, '#2a9d8f', { z: 3, alt: '#ff5d5d', flip: true, mut: 'recolor', altFlag: true, what: 'the tent flag changed colour' });
  add(p, 'bench', 308, 492, 32, '#8a5a3b', { z: 3, mut: 'move', dx: -38, what: 'the bench slid sideways' });
  [206, 410].forEach((x, i) => add(p, 'balloon', x, 396, 17, ['#ff5d5d', '#4cc9f0'][i], {
    z: 3, mut: i === 0 ? 'remove' : 'recolor', alt: '#ffd166',
    what: i === 0 ? 'a balloon floated away' : 'a balloon changed colour',
  }));
  for (let i = 0; i < 8; i++) {
    add(p, 'rock', 40 + i * 76, 486 + (i % 2) * 16, 20, '#aebfd0', {
      z: 4, mut: i === 5 ? 'remove' : null, what: 'a snow rock vanished',
    });
  }
  lamps(p, [36, 584], 438, true, '#5b3a24');
  crowd(p, rng, 486, 6, ['#e63946', '#ffb703', '#2ec4b6', '#6c4bd8', '#ff8fab', '#37d67a'], 2);
  foreground(p, rng, 500, [[168, '3'], [448, '7'], [566, '5'], [66, '2']]);
  return p;
}

function buildAquarium(rng) {
  const p = [];
  const tanks = [
    { x: 118, label: 'REEF 12', c: '#1d7fa8' },
    { x: 308, label: 'KELP 8', c: '#1a8a7d' },
    { x: 498, label: 'DEEP 21', c: '#2a5aa8' },
  ];
  tanks.forEach((t, ti) => {
    add(p, 'tank', t.x, 242, 78, t.c, {
      z: 1, label: t.label, seed: 300 + ti * 47,
      mut: ti === 1 ? 'label' : ti === 2 ? 'recolor' : null,
      altLabel: 'KELP 3', alt: '#6c4bd8',
      what: ti === 1 ? 'the tank label changed' : 'a tank turned violet',
    });
    const fishColors = ['#ffb703', '#ff8fab', '#4cc9f0', '#ff5d5d', '#7bd88f'];
    for (let i = 0; i < 5; i++) {
      const fx = t.x - 44 + (i % 3) * 44 + rng.range(-6, 6);
      const fy = 204 + Math.floor(i / 3) * 62 + rng.range(-8, 8);
      add(p, 'fish', fx, fy, 17, fishColors[(i + ti) % fishColors.length], {
        z: 2, flip: (i + ti) % 2 === 0,
        mut: ti === 0 && i === 2 ? 'remove' : ti === 2 && i === 1 ? 'recolor' : ti === 1 && i === 4 ? 'flip' : null,
        alt: '#c77dff',
        what: ti === 0 ? 'a fish swam away' : ti === 2 ? 'a fish changed colour' : 'a fish turned around',
      });
    }
  });
  add(p, 'sign', 308, 376, 32, '#123a5e', { z: 3, label: 'TALKS 11', mut: 'label', altLabel: 'TALKS 2', what: 'the talk time changed' });
  add(p, 'bench', 128, 420, 34, '#274b63', { z: 3, mut: 'move', dx: 36, what: 'the bench slid sideways' });
  add(p, 'bench', 488, 420, 34, '#274b63', { z: 3, mut: 'remove', what: 'a bench vanished' });
  [64, 212, 404, 552].forEach((x, i) => add(p, 'book', x, 442, 20, ['#e63946', '#ffb703', '#2ec4b6', '#c77dff'][i], {
    z: 4, label: String(i + 3), mut: i === 1 ? 'label' : i === 3 ? 'recolor' : null,
    altLabel: '9', alt: '#37d67a', what: i === 1 ? 'a guidebook number changed' : 'a guidebook changed colour',
  }));
  add(p, 'balloon', 556, 116, 18, '#ff8fab', { z: 3, mut: 'remove', what: 'a balloon floated away' });
  add(p, 'balloon', 60, 116, 18, '#ffd166', { z: 3, mut: 'recolor', alt: '#37d67a', what: 'a balloon changed colour' });
  lamps(p, [36, 584], 392, true, '#123a5e');
  crowd(p, rng, 478, 7, ['#ffb703', '#ff5d5d', '#2ec4b6', '#c77dff', '#ff8fab', '#37d67a', '#4cc9f0'], 2);
  foreground(p, rng, 500, [[160, '4'], [308, '6'], [456, '2'], [566, '8']]);
  return p;
}

function buildObservatory(rng) {
  const p = [];
  cloudsAndBirds(p, rng, true, '#e8e3d9');
  add(p, 'dome', 196, 268, 92, '#8f9bb3', { z: 2, label: 'STARS 21:00', alt: '#ffd166', seed: 501, mut: 'label', altLabel: 'STARS 23:00', what: 'the star-talk time changed' });
  [420, 532].forEach((x, i) => add(p, 'house', x, 316, 44, ['#f2d5a7', '#a7c8e8'][i], {
    z: 1, alt: ['#c75146', '#6c4bd8'][i], seed: 610 + i * 19,
    mut: i === 0 ? 'recolor' : null, altRoof: true, what: 'a cottage roof changed colour',
  }));
  [64, 356, 584].forEach((x, i) => add(p, 'tree', x, 356, 46, '#2e6e4e', {
    z: 2, lit: i === 1, alt: '#ffd166', mut: i === 2 ? 'fruit' : null, what: 'a tree grew golden fruit',
  }));
  add(p, 'stall', 88, 434, 50, '#6c4bd8', { z: 3, label: 'COCOA 4', mut: 'label', altLabel: 'COCOA 9', what: 'the cocoa price changed' });
  add(p, 'stall', 282, 440, 54, '#e63946', { z: 3, label: 'MAPS 7', mut: 'recolor', alt: '#2ec4b6', what: 'the map stall awning turned teal' });
  add(p, 'tent', 500, 436, 54, '#ffb703', { z: 3, alt: '#ff5d5d', mut: 'flip', what: 'the tent flag flipped sides' });
  [150, 262, 400, 540].forEach((x, i) => add(p, 'balloon', x, 150 + (i % 2) * 34, 17,
    ['#ff8fab', '#ffd166', '#4cc9f0', '#7bd88f'][i], {
      z: 3, mut: i === 1 ? 'remove' : i === 3 ? 'recolor' : null, alt: '#ff5d5d',
      what: i === 1 ? 'a balloon floated away' : 'a balloon changed colour',
    }));
  add(p, 'flag', 420, 404, 24, '#ffd166', { z: 3, mut: 'recolor', alt: '#37d67a', what: 'the flag changed colour' });
  add(p, 'sign', 196, 410, 30, '#221a33', { z: 4, label: 'HILL 5', mut: 'label', altLabel: 'HILL 8', what: 'the hill sign changed' });
  for (let i = 0; i < 10; i++) {
    add(p, 'flower', 36 + i * 60, 492 + (i % 2) * 14, 12, ['#c77dff', '#ff8fab', '#ffd166'][i % 3], {
      z: 4, mut: i === 7 ? 'remove' : null, what: 'a night flower was picked',
    });
  }
  lamps(p, [36, 584], 432, true);
  crowd(p, rng, 490, 7, ['#ffd166', '#ff5d5d', '#2ec4b6', '#c77dff', '#ff8fab', '#37d67a', '#4cc9f0'], 2);
  foreground(p, rng, 502, [[210, '3'], [404, '6'], [566, '1'], [66, '8']]);
  return p;
}

const BUILDERS = {
  harbour: buildHarbour,
  bakery: buildBakery,
  garden: buildGarden,
  lighthouse: buildLighthouse,
  station: buildStation,
  lodge: buildLodge,
  aquarium: buildAquarium,
  observatory: buildObservatory,
};

export function buildSceneProps(scene) {
  const rng = makeRng(scene.seed);
  const props = BUILDERS[scene.id](rng);
  // Paint back to front: sky first, foreground last; ties keep build order.
  return props
    .map((p, i) => [p, i])
    .sort((a, b) => (a[0].z - b[0].z) || (a[1] - b[1]))
    .map(([p]) => p);
}
