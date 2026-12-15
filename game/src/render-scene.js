// Drawing one picture: sky, far silhouette, ground texture, bunting, then
// every prop through its painter. Both panels call this with their own prop
// list, so the only visual difference is the mutated props themselves.

import { PANEL_W, PANEL_H } from './config.js';
import { makeRng } from './rng.js';
import { circle, ellipse, poly, rr, fillStroke, shade } from './paint-helpers.js';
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

function drawBunting(ctx, scene) {
  if (scene.id === 'aquarium' || scene.id === 'station') return;
  const colors = ['#ff5d5d', '#ffd166', '#37d67a', '#4cc9f0', '#ff8fab', '#c77dff'];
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

export function drawPicture(ctx, scene, props) {
  drawSky(ctx, scene);
  drawFar(ctx, scene);
  drawGround(ctx, scene);
  drawBunting(ctx, scene);
  for (const p of props) {
    if (p.removed) continue;
    const painter = PAINTERS[p.k];
    if (painter) painter(ctx, p);
  }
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
