// Drawing one picture: sky, far silhouette, ground texture, bunting, then
// every prop through its painter. Both panels call this with their own prop
// list, so the only visual difference is the mutated props themselves.

import { PANEL_W, PANEL_H } from './config.js';
import { makeRng } from './rng.js';
import { circle, ellipse, poly, rr, fillStroke, shade, label } from './paint-helpers.js';
import {
  paintBuilding, paintHouse, paintStall, paintBoat, paintLighthouse,
  paintTrain, paintTank, paintDome, paintTent,
} from './paint-structures.js';
import {
  paintPerson, paintTree, paintLamp, paintCrate, paintBarrel, paintSign,
  paintBird, paintCloud, paintBalloon, paintFlag, paintBench, paintFlower,
  paintCat, paintFish, paintRock, paintCake, paintBook,
} from './paint-props.js';

const PAINTERS = {
  building: paintBuilding, house: paintHouse, stall: paintStall, boat: paintBoat,
  lighthouse: paintLighthouse, train: paintTrain, tank: paintTank, dome: paintDome,
  tent: paintTent, person: paintPerson, tree: paintTree, lamp: paintLamp,
  crate: paintCrate, barrel: paintBarrel, sign: paintSign, bird: paintBird,
  cloud: paintCloud, balloon: paintBalloon, flag: paintFlag, bench: paintBench,
  flower: paintFlower, cat: paintCat, fish: paintFish, rock: paintRock,
  cake: paintCake, book: paintBook,
};

function drawSky(ctx, scene) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, scene.sky[0]);
  grad.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const rng = makeRng(scene.seed + 5);
  if (scene.night) {
    for (let i = 0; i < 90; i++) {
      const x = rng.range(4, PANEL_W - 4);
      const y = rng.range(4, 300);
      const r = rng.range(0.8, 2.2);
      ctx.fillStyle = 'rgba(255,247,216,' + rng.range(0.35, 0.95).toFixed(2) + ')';
      circle(ctx, x, y, r);
      ctx.fill();
    }
  }
  if (scene.sun) {
    const [sx, sy] = scene.sun;
    if (scene.night) {
      circle(ctx, sx, sy, 24);
      fillStroke(ctx, '#f7ead1', 2);
      circle(ctx, sx - 9, sy - 6, 5);
      ctx.fillStyle = 'rgba(180,160,120,0.5)';
      ctx.fill();
      circle(ctx, sx + 8, sy + 9, 4);
      ctx.fill();
    } else {
      circle(ctx, sx, sy, 40);
      ctx.fillStyle = 'rgba(255,209,102,0.35)';
      ctx.fill();
      circle(ctx, sx, sy, 27);
      fillStroke(ctx, '#ffd166', 2.5);
      ctx.strokeStyle = 'rgba(255,183,3,0.8)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.4;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * 35, sy + Math.sin(a) * 35);
        ctx.lineTo(sx + Math.cos(a) * 46, sy + Math.sin(a) * 46);
        ctx.stroke();
      }
    }
  }
}

function drawFar(ctx, scene) {
  const rng = makeRng(scene.seed + 9);
  ctx.fillStyle = scene.far;
  if (scene.id === 'lodge' || scene.id === 'observatory' || scene.id === 'garden') {
    // Rolling hills / mountain ridge.
    ctx.beginPath();
    ctx.moveTo(0, scene.groundY);
    for (let x = 0; x <= PANEL_W; x += 44) {
      ctx.lineTo(x + 22, scene.groundY - 90 - rng.range(0, 95));
      ctx.lineTo(x + 44, scene.groundY - rng.range(6, 34));
    }
    ctx.lineTo(PANEL_W, scene.groundY);
    ctx.closePath();
    ctx.globalAlpha = 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
    if (scene.id === 'lodge') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 7; i++) {
        const x = 30 + i * 88;
        poly(ctx, [[x, scene.groundY - 150 - (i % 3) * 22], [x + 17, scene.groundY - 118 - (i % 3) * 22], [x - 17, scene.groundY - 118 - (i % 3) * 22]]);
        ctx.fill();
      }
    }
  } else if (scene.id === 'aquarium') {
    // Panelled hall wall with arched windows of deeper blue.
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 5; i++) {
      rr(ctx, 18 + i * 122, 34, 92, 300, 42);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(140,220,255,0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      rr(ctx, 18 + i * 122, 34, 92, 300, 42);
      ctx.stroke();
    }
  } else {
    // Distant rooftops.
    let x = -8;
    while (x < PANEL_W) {
      const w = rng.range(52, 92);
      const h = rng.range(58, 128);
      ctx.globalAlpha = 0.5;
      ctx.fillRect(x, scene.groundY - h, w, h);
      poly(ctx, [[x - 4, scene.groundY - h], [x + w / 2, scene.groundY - h - 24], [x + w + 4, scene.groundY - h]]);
      ctx.fill();
      ctx.globalAlpha = 1;
      x += w + rng.range(2, 14);
    }
  }
}

function drawGround(ctx, scene) {
  const y = scene.groundY;
  ctx.fillStyle = scene.ground;
  ctx.fillRect(0, y, PANEL_W, PANEL_H - y);
  ctx.fillStyle = 'rgba(34,26,51,0.22)';
  ctx.fillRect(0, y, PANEL_W, 5);
  const rng = makeRng(scene.seed + 21);
  ctx.lineWidth = 2.5;
  if (scene.floor === 'waves') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 9; i++) {
        const x = 24 + i * 70 + (row % 2) * 32;
        const wy = y + 22 + row * 30;
        ctx.beginPath();
        ctx.arc(x, wy, 15, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
    }
  } else if (scene.floor === 'planks' || scene.floor === 'tiles' || scene.floor === 'cobble') {
    ctx.strokeStyle = 'rgba(34,26,51,0.18)';
    for (let x = 0; x <= PANEL_W; x += 52) {
      ctx.beginPath();
      ctx.moveTo(x, y + 6);
      ctx.lineTo(x - 14, PANEL_H);
      ctx.stroke();
    }
    for (let row = 1; row <= 3; row++) {
      ctx.beginPath();
      ctx.moveTo(0, y + row * (PANEL_H - y) / 3.4);
      ctx.lineTo(PANEL_W, y + row * (PANEL_H - y) / 3.4);
      ctx.stroke();
    }
  } else {
    // Grass tufts or snow sparkles, scattered but identical in both panels.
    for (let i = 0; i < 70; i++) {
      const x = rng.range(6, PANEL_W - 6);
      const gy = rng.range(y + 10, PANEL_H - 6);
      if (scene.floor === 'snow') {
        ctx.fillStyle = 'rgba(150,190,225,0.55)';
        ellipse(ctx, x, gy, rng.range(7, 16), 3.5);
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(30,110,55,0.6)';
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x - 4, gy - 10);
        ctx.moveTo(x + 4, gy);
        ctx.lineTo(x + 8, gy - 11);
        ctx.stroke();
      }
    }
  }
}

// ---- Deterministic midground detail (P3) ---------------------------------
// Drawn from the scene seed only, identically in BOTH panels, before any
// prop, so it fills sky / water / hall without ever creating a false
// difference. Labelled plaques and lit windows give judges readable detail
// in what used to be flat background.

function plaque(ctx, x, y, text, fill, ink) {
  ctx.font = '900 13px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(text).width + 18;
  rr(ctx, x - w / 2, y - 12, w, 24, 7);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(34,26,51,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, text, x, y + 1, 13, ink || '#fff7e8');
}

function litWindows(ctx, scene, rng, topY, rows) {
  // A distant town band: rooftops with warm lit windows above the ground line.
  let x = -6;
  while (x < PANEL_W) {
    const w = rng.range(46, 78);
    const h = rng.range(44, 96);
    ctx.fillStyle = 'rgba(24,20,52,0.42)';
    ctx.fillRect(x, scene.groundY - h, w, h);
    poly(ctx, [[x - 3, scene.groundY - h], [x + w / 2, scene.groundY - h - 18], [x + w + 3, scene.groundY - h]]);
    ctx.fill();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 3; c++) {
        if (!rng.chance(0.72)) continue;
        ctx.fillStyle = rng.chance(0.8) ? 'rgba(255,209,102,0.92)' : 'rgba(168,230,255,0.9)';
        ctx.fillRect(x + 8 + c * (w - 18) / 2, scene.groundY - h + 12 + r * 24, 9, 12);
      }
    }
    x += w + rng.range(3, 12);
  }
  void topY;
}

function constellation(ctx, pts, name, labelX, labelY) {
  ctx.strokeStyle = 'rgba(168,230,255,0.65)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [x, y] of pts) {
    circle(ctx, x, y, 7);
    ctx.fillStyle = 'rgba(255,247,216,0.28)';
    ctx.fill();
    circle(ctx, x, y, 3.2);
    ctx.fillStyle = '#fff7d8';
    ctx.fill();
  }
  void name; void labelX; void labelY; // names drawn as pills in drawTopDetail
}

function pineRow(ctx, rng, baseY, count, color, snow) {
  for (let i = 0; i < count; i++) {
    const x = 18 + i * (PANEL_W - 30) / Math.max(1, count - 1) + rng.range(-9, 9);
    const h = rng.range(52, 92);
    ctx.fillStyle = '#5b3a24';
    ctx.fillRect(x - 3, baseY - 10, 6, 12);
    for (let tier = 0; tier < 3; tier++) {
      const w = 30 - tier * 7;
      const ty = baseY - 8 - tier * (h / 3);
      poly(ctx, [[x - w, ty], [x + w, ty], [x, ty - h / 2.6]]);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.82;
      ctx.fill();
      ctx.globalAlpha = 1;
      if (snow) {
        poly(ctx, [[x - w * 0.45, ty - h / 5.2], [x + w * 0.45, ty - h / 5.2], [x, ty - h / 2.6]]);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
      }
    }
  }
}

function stringLights(ctx, scene, rng) {
  const palettes = {
    harbour: ['#ff5d5d', '#ffd166', '#2ec4b6'], bakery: ['#ffb703', '#ff8fab', '#fff3b0'],
    garden: ['#37d67a', '#ffd166', '#ff8fab'], lighthouse: ['#ffd166', '#ff8fab', '#a8e6ff'],
    station: ['#ffd166', '#a8e6ff', '#c77dff'], lodge: ['#ff5d5d', '#ffd166', '#37d67a'],
    aquarium: ['#4cc9f0', '#7bd88f', '#ffd166'], observatory: ['#c77dff', '#ffd166', '#4cc9f0'],
  };
  const colors = palettes[scene.id] || palettes.harbour;
  for (let strand = 0; strand < 2; strand++) {
    const y0 = 86 + strand * 58;
    ctx.strokeStyle = 'rgba(20,14,40,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, y0);
    ctx.quadraticCurveTo(PANEL_W / 2, y0 + 46, PANEL_W + 4, y0 - 6);
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const t = (i + 0.5) / 16;
      const x = -4 + t * (PANEL_W + 8);
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 46) + t * t * (y0 - 6);
      circle(ctx, x, y + 7, 9);
      ctx.fillStyle = colors[(i + strand) % colors.length] + '55';
      ctx.fill();
      circle(ctx, x, y + 7, 4.6);
      ctx.fillStyle = colors[(i + strand) % colors.length];
      ctx.fill();
      ctx.strokeStyle = 'rgba(34,26,51,0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  void rng;
}

function drawMidground(ctx, scene) {
  const rng = makeRng(scene.seed + 77);
  if (scene.id === 'observatory' || scene.id === 'station') {
    // Denser star field + labelled constellations fill the night sky.
    for (let i = 0; i < 130; i++) {
      const x = rng.range(4, PANEL_W - 4);
      const y = rng.range(4, 330);
      circle(ctx, x, y, rng.range(0.9, 2.6));
      ctx.fillStyle = 'rgba(255,247,216,' + rng.range(0.4, 1).toFixed(2) + ')';
      ctx.fill();
    }
    constellation(ctx, [[70, 150], [118, 118], [168, 142], [214, 104], [262, 132]], 'ORION', 166, 166);
    constellation(ctx, [[330, 74], [378, 108], [424, 82], [466, 118]], 'LYRA', 398, 56);
    constellation(ctx, [[452, 196], [500, 168], [548, 198], [586, 172]], 'CASSIOPEIA', 520, 222);
    // Shooting star + milky-way band.
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(96, 58); ctx.lineTo(158, 92); ctx.stroke();
    ctx.strokeStyle = 'rgba(199,125,255,0.20)';
    ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(20, 300); ctx.quadraticCurveTo(300, 120, 600, 40); ctx.stroke();
    litWindows(ctx, scene, rng, 0, 3);
  } else if (scene.id === 'lighthouse') {
    // Dusk skyline with lit cottage windows behind the cove houses.
    litWindows(ctx, scene, rng, 0, 3);
    for (let i = 0; i < 46; i++) {
      circle(ctx, rng.range(4, PANEL_W - 4), rng.range(4, 190), rng.range(0.8, 2));
      ctx.fillStyle = 'rgba(255,240,210,' + rng.range(0.35, 0.9).toFixed(2) + ')';
      ctx.fill();
    }
  } else if (scene.id === 'aquarium') {
    // Hall dressing: ceiling lights, hanging species banners, wall posters.
    for (let i = 0; i < 7; i++) {
      const x = 52 + i * 86;
      circle(ctx, x, 30, 17);
      ctx.fillStyle = 'rgba(168,230,255,0.30)';
      ctx.fill();
      circle(ctx, x, 30, 8);
      ctx.fillStyle = '#dff6ff';
      ctx.fill();
    }
    const banners = [['SHARKS 3', '#e63946'], ['TURTLES 5', '#2a9d8f'], ['JELLIES 9', '#c77dff'], ['RAYS 4', '#ffb703']];
    banners.forEach(([text, color], i) => {
      const x = 86 + i * 148;
      ctx.strokeStyle = 'rgba(200,240,255,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, 38); ctx.lineTo(x, 62); ctx.stroke();
      plaque(ctx, x, 76, text, color, i === 3 ? '#221a33' : '#fff7e8');
    });
    // Bubble columns + seaweed inside each tank footprint, behind the fish.
    for (const tx of [118, 308, 498]) {
      for (let col = -1; col <= 1; col++) {
        for (let b = 0; b < 7; b++) {
          circle(ctx, tx + col * 52 + rng.range(-5, 5), 318 - b * 22 + rng.range(-4, 4), rng.range(2.5, 5.5));
          ctx.strokeStyle = 'rgba(220,250,255,0.75)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }
      for (let s = 0; s < 6; s++) {
        const x = tx - 66 + s * 26;
        ctx.strokeStyle = s % 2 ? 'rgba(55,214,122,0.8)' : 'rgba(255,143,171,0.8)';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, 338);
        ctx.quadraticCurveTo(x + (s % 2 ? 12 : -12), 306, x + (s % 2 ? -6 : 6), 282 - (s % 3) * 12);
        ctx.stroke();
      }
      if (tx !== 308) plaque(ctx, tx, 356, tx === 118 ? 'CLOWNFISH' : 'OCTOPUS', 'rgba(14,44,71,0.92)', '#a8e6ff');
    }
    plaque(ctx, 308, 120, 'FEEDING 11:30 · TALKS 11', 'rgba(18,58,94,0.92)', '#ffd166');
  } else if (scene.id === 'lodge') {
    pineRow(ctx, rng, scene.groundY + 6, 9, '#2e6e4e', true);
    for (let i = 0; i < 60; i++) {
      circle(ctx, rng.range(4, PANEL_W - 4), rng.range(4, 300), rng.range(1.4, 3.2));
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
    }
  } else if (scene.id === 'garden') {
    pineRow(ctx, rng, scene.groundY + 4, 8, '#3f8f4f', false);
  } else {
    // Harbour / bakery: lit skyline behind the shops and stalls.
    litWindows(ctx, scene, rng, 0, 2);
  }
  if (scene.id !== 'aquarium') stringLights(ctx, scene, rng);
}

function drawGroundDetail(ctx, scene) {
  const rng = makeRng(scene.seed + 131);
  const y = scene.groundY;
  if (scene.floor === 'waves') {
    // Foam rows, light reflections and numbered buoys fill the water.
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 10; i++) {
        const x = 18 + i * 64 + (row % 2) * 30 + rng.range(-6, 6);
        const wy = y + 16 + row * 27;
        ctx.beginPath();
        ctx.arc(x, wy, 13, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(255,209,102,0.35)';
    for (let i = 0; i < 14; i++) ctx.fillRect(96 + rng.range(-24, 24), y + 12 + i * 9, rng.range(18, 46), 4);
    [70, 268, 462, 576].forEach((x, i) => {
      const by = y + 58 + (i % 2) * 44;
      poly(ctx, [[x - 13, by + 12], [x + 13, by + 12], [x, by - 18]]);
      fillStroke(ctx, ['#e63946', '#ffd166', '#2ec4b6', '#ff8fab'][i], 2);
      label(ctx, String(i + 1), x, by + 2, 13, '#221a33');
    });
  } else if (scene.floor === 'tiles' && scene.id === 'aquarium') {
    // Glossy hall floor: reflections + a labelled tour route line.
    ctx.fillStyle = 'rgba(140,220,255,0.16)';
    for (let i = 0; i < 9; i++) ctx.fillRect(30 + i * 68, y + 12, 34, 44);
    ctx.strokeStyle = 'rgba(255,183,3,0.8)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.moveTo(8, y + 58); ctx.lineTo(PANEL_W - 8, y + 58); ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // Speckled path / sparkle so no ground band reads as flat colour.
    for (let i = 0; i < 110; i++) {
      const x = rng.range(6, PANEL_W - 6);
      const gy = rng.range(y + 8, PANEL_H - 6);
      ellipse(ctx, x, gy, rng.range(4, 11), rng.range(2, 4));
      ctx.fillStyle = scene.floor === 'snow' ? 'rgba(150,190,225,0.5)' : 'rgba(34,26,51,0.16)';
      ctx.fill();
    }
    if (scene.id === 'observatory') {
      // Picnic blankets, tripod telescopes and a row of path lights.
      [[120, '#c75146'], [330, '#2a9d8f'], [520, '#6c4bd8']].forEach(([x, color]) => {
        rr(ctx, x - 42, y + 52, 84, 30, 6);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.75;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(255,247,232,0.7)';
        ctx.lineWidth = 2;
        for (let s = -30; s <= 30; s += 15) {
          ctx.beginPath(); ctx.moveTo(x + s, y + 54); ctx.lineTo(x + s, y + 80); ctx.stroke();
        }
      });
      [210, 420].forEach((x) => {
        ctx.strokeStyle = '#141b4d';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y + 34); ctx.lineTo(x - 16, y + 66);
        ctx.moveTo(x, y + 34); ctx.lineTo(x + 16, y + 66);
        ctx.moveTo(x, y + 34); ctx.lineTo(x, y + 68);
        ctx.stroke();
        ctx.save();
        ctx.translate(x, y + 30);
        ctx.rotate(-0.7);
        rr(ctx, -8, -34, 16, 44, 7);
        fillStroke(ctx, '#ffd166', 2);
        ctx.restore();
      });
      for (let i = 0; i < 9; i++) {
        const x = 36 + i * 68;
        circle(ctx, x, y + 18, 10);
        ctx.fillStyle = 'rgba(255,209,102,0.30)';
        ctx.fill();
        circle(ctx, x, y + 18, 4.5);
        ctx.fillStyle = '#ffd166';
        ctx.fill();
      }
    }
  }
}

function drawBunting(ctx, scene) {
  if (scene.id === 'aquarium' || scene.id === 'station') return;
  const palettes = {
    harbour: ['#e63946', '#ffd166', '#2ec4b6', '#457b9d'],
    bakery: ['#ff8fab', '#f4a259', '#ffd166', '#c77dff'],
    garden: ['#37d67a', '#ffd166', '#ff8fab', '#4cc9f0'],
    lighthouse: ['#ffd166', '#e76f51', '#a8e6ff', '#ff8fab'],
    lodge: ['#e63946', '#ffffff', '#37d67a', '#ffd166'],
    observatory: ['#c77dff', '#4cc9f0', '#ffd166', '#ff8fab'],
  };
  const colors = palettes[scene.id] || palettes.harbour;
  for (let strand = 0; strand < 2; strand++) {
    const y0 = 118 + strand * 44;
    ctx.strokeStyle = 'rgba(34,26,51,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(PANEL_W / 2, y0 + 52, PANEL_W + 6, y0 - 8);
    ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14;
      const x = -6 + t * (PANEL_W + 12);
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 52) + t * t * (y0 - 8);
      poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 22]]);
      fillStroke(ctx, colors[(i + strand * 3) % colors.length], 1.2);
    }
  }
}

// Readable scene signage drawn last (identical in both panels, placed in
// sky gaps) so no label is ever half-hidden behind a cloud or prop.
function drawTopDetail(ctx, scene) {
  if (scene.id === 'observatory') {
    plaque(ctx, 308, 40, '★ STAR PARTY 21:00', 'rgba(34,26,72,0.92)', '#ffd166');
    plaque(ctx, 150, 182, 'ORION', 'rgba(20,27,77,0.85)', '#a8e6ff');
    plaque(ctx, 398, 138, 'LYRA', 'rgba(20,27,77,0.85)', '#a8e6ff');
    plaque(ctx, 520, 226, 'CASSIOPEIA', 'rgba(20,27,77,0.85)', '#a8e6ff');
    // Lit portholes + panel seams so the dome is not a blank slab.
    ctx.strokeStyle = 'rgba(34,26,51,0.35)';
    ctx.lineWidth = 2.5;
    for (const r of [38, 62, 84]) {
      ctx.beginPath();
      ctx.arc(196, 268, r, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    }
    [[150, 226], [196, 208], [242, 226], [128, 262], [264, 262]].forEach(([x, y]) => {
      circle(ctx, x, y, 9);
      fillStroke(ctx, '#ffd166', 2);
      circle(ctx, x, y, 4);
      ctx.fillStyle = '#fff3b0';
      ctx.fill();
    });
  } else if (scene.id === 'station') {
    plaque(ctx, 308, 40, 'NIGHT TRAINS · PLAT 3', 'rgba(34,26,72,0.92)', '#ffd166');
  } else if (scene.id === 'lighthouse') {
    plaque(ctx, 448, 46, 'FRESH FISH 6 · BOATS 4', 'rgba(51,65,92,0.92)', '#ffd166');
    plaque(ctx, 242, 214, 'COVE CAFÉ →', 'rgba(230,57,70,0.92)');
  } else if (scene.id === 'lodge') {
    plaque(ctx, 462, 58, 'SKI LIFT 9:00 · COCOA 3', 'rgba(91,58,36,0.92)', '#ffe8c2');
  } else if (scene.id === 'garden') {
    plaque(ctx, 308, 46, 'FAIR 10 · RIDES 5 · TEA 2', 'rgba(46,94,78,0.92)', '#ffe8c2');
  } else if (scene.id === 'harbour') {
    plaque(ctx, 128, 58, 'FISH 12 · CRAB 9', 'rgba(34,26,51,0.9)', '#ffd166');
    plaque(ctx, 486, 146, 'SAILS · ROPE 4', 'rgba(34,26,51,0.9)', '#ffd166');
  } else if (scene.id === 'bakery') {
    plaque(ctx, 452, 54, 'FRESH BREAD 5', 'rgba(34,26,51,0.9)', '#ffd166');
    plaque(ctx, 136, 146, 'CAKES 6 · PIES 4', 'rgba(34,26,51,0.9)', '#ffd166');
  }
}

export function drawPicture(ctx, scene, props) {
  drawSky(ctx, scene);
  drawFar(ctx, scene);
  drawMidground(ctx, scene);
  drawGround(ctx, scene);
  drawGroundDetail(ctx, scene);
  drawBunting(ctx, scene);
  for (const p of props) {
    if (p.removed) continue;
    const painter = PAINTERS[p.k];
    if (painter) painter(ctx, p);
  }
  drawTopDetail(ctx, scene);
}

// A soft contact shadow helper exported for overlays that sit on the scene.
export function panelShadow(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,6,24,0.45)';
  rr(ctx, x + 6, y + 8, w, h, 18);
  ctx.fill();
  ctx.fillStyle = shade('#2a1f4d', 0.04);
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#4a3a7d';
  ctx.lineWidth = 2;
  ctx.stroke();
}
