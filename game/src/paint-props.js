// Painters for the smaller props that fill a scene: people, animals, lamps,
// signs, crates, balloons and the rest. Differences love to hide in these,
// so each one has a clear silhouette and one strong colour to swap.

import { rr, circle, ellipse, poly, fillStroke, shade, label } from './paint-helpers.js';

const SKIN = ['#f2c79b', '#c68642', '#8d5524', '#ffdbac', '#a9714b'];
const HAIR = ['#2b2440', '#6b4226', '#b5651d', '#e8e3d9', '#c75146'];

export function paintPerson(ctx, p) {
  const s = p.s;
  const skin = SKIN[p.seed % SKIN.length];
  const hair = HAIR[(p.seed >> 2) % HAIR.length];
  // Legs, then the shirt (the colour a difference usually swaps), then head.
  ctx.strokeStyle = shade(p.c, -0.45);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x - 3, p.y + s * 0.45);
  ctx.lineTo(p.x - 8, p.y + s * 1.05);
  ctx.moveTo(p.x + 3, p.y + s * 0.45);
  ctx.lineTo(p.x + 9, p.y + s * 1.05);
  ctx.stroke();
  rr(ctx, p.x - s * 0.52, p.y - s * 0.55, s * 1.04, s * 1.1, 9);
  fillStroke(ctx, p.c, 2);
  ctx.strokeStyle = skin;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(p.x - s * 0.5, p.y - s * 0.35);
  ctx.lineTo(p.x - s * 0.85, p.y + s * 0.3);
  ctx.moveTo(p.x + s * 0.5, p.y - s * 0.35);
  ctx.lineTo(p.x + s * 0.85, p.y + (p.flip ? -s * 0.75 : s * 0.3));
  ctx.stroke();
  circle(ctx, p.x, p.y - s * 0.92, s * 0.42);
  fillStroke(ctx, skin, 2);
  ctx.beginPath();
  ctx.arc(p.x, p.y - s * 0.98, s * 0.42, Math.PI * 1.02, Math.PI * 1.98);
  ctx.closePath();
  ctx.fillStyle = hair;
  ctx.fill();
  if (p.lit) { // a hat, worn by some and quietly removed by differences
    ellipse(ctx, p.x, p.y - s * 1.18, s * 0.62, s * 0.16);
    fillStroke(ctx, p.alt || '#ffd166', 1.5);
    rr(ctx, p.x - s * 0.34, p.y - s * 1.5, s * 0.68, s * 0.36, 6);
    fillStroke(ctx, p.alt || '#ffd166', 1.5);
  }
}

export function paintTree(ctx, p) {
  const s = p.s;
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(p.x - 5, p.y + s * 0.25, 10, s * 0.95);
  const blobs = [[0, -0.55, 0.95], [-0.62, -0.05, 0.7], [0.62, -0.05, 0.7], [0, 0.12, 0.8]];
  for (const [dx, dy, r] of blobs) {
    circle(ctx, p.x + dx * s, p.y + dy * s, r * s);
    fillStroke(ctx, shade(p.c, dx === 0 ? 0.08 : -0.08), 2);
  }
  // Fruit dots: countable, so one more or fewer is a fair difference.
  const fruit = p.lit ? 7 : 4;
  for (let i = 0; i < fruit; i++) {
    const a = (p.seed + i * 47) % 360 * Math.PI / 180;
    circle(ctx, p.x + Math.cos(a) * s * 0.62, p.y - s * 0.25 + Math.sin(a) * s * 0.55, 4.5);
    fillStroke(ctx, p.alt || '#ff5d5d', 1);
  }
}

export function paintLamp(ctx, p) {
  const s = p.s;
  ctx.strokeStyle = '#33415c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y + s);
  ctx.lineTo(p.x, p.y - s * 0.8);
  ctx.stroke();
  rr(ctx, p.x - 11, p.y + s - 4, 22, 8, 3);
  fillStroke(ctx, '#33415c', 1.5);
  if (p.lit) {
    circle(ctx, p.x, p.y - s * 0.95, s * 0.85);
    ctx.fillStyle = 'rgba(255,209,102,0.30)';
    ctx.fill();
  }
  circle(ctx, p.x, p.y - s * 0.95, 12);
  fillStroke(ctx, p.lit ? '#ffe66d' : '#aeb8c6', 2);
  poly(ctx, [[p.x - 15, p.y - s * 0.95 - 9], [p.x, p.y - s * 0.95 - 22], [p.x + 15, p.y - s * 0.95 - 9]]);
  fillStroke(ctx, p.c, 1.5);
}

export function paintCrate(ctx, p) {
  const w = p.s * 1.5;
  rr(ctx, p.x - w / 2, p.y - w / 2, w, w, 4);
  fillStroke(ctx, p.c, 2.5);
  ctx.strokeStyle = 'rgba(34,26,51,0.4)';
  ctx.lineWidth = 3;
  ctx.strokeRect(p.x - w / 2 + 5, p.y - w / 2 + 5, w - 10, w - 10);
  ctx.beginPath();
  ctx.moveTo(p.x - w / 2 + 5, p.y - w / 2 + 5);
  ctx.lineTo(p.x + w / 2 - 5, p.y + w / 2 - 5);
  ctx.moveTo(p.x + w / 2 - 5, p.y - w / 2 + 5);
  ctx.lineTo(p.x - w / 2 + 5, p.y + w / 2 - 5);
  ctx.stroke();
  if (p.label) label(ctx, p.label, p.x, p.y, 13, '#fff7e8');
}

export function paintBarrel(ctx, p) {
  const w = p.s * 1.25;
  const h = p.s * 1.7;
  rr(ctx, p.x - w / 2, p.y - h / 2, w, h, 12);
  fillStroke(ctx, p.c, 2.5);
  ctx.fillStyle = 'rgba(34,26,51,0.35)';
  ctx.fillRect(p.x - w / 2, p.y - h * 0.28, w, 6);
  ctx.fillRect(p.x - w / 2, p.y + h * 0.2, w, 6);
  ellipse(ctx, p.x, p.y - h / 2 + 4, w / 2 - 3, 7);
  fillStroke(ctx, shade(p.c, 0.25), 1.5);
}

export function paintSign(ctx, p) {
  const w = Math.max(72, p.s * 3.1, (p.label || '').length * 11.5);
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(p.x - 4, p.y + 8, 8, p.s * 1.15);
  rr(ctx, p.x - w / 2, p.y - 24, w, 38, 9);
  fillStroke(ctx, p.c, 2.5);
  rr(ctx, p.x - w / 2 + 5, p.y - 19, w - 10, 28, 7);
  ctx.strokeStyle = 'rgba(255,247,232,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, p.label || '?', p.x, p.y - 4, 17, '#fff7e8');
}

export function paintBird(ctx, p) {
  const s = p.s;
  const dir = p.flip ? -1 : 1;
  ellipse(ctx, p.x, p.y, s, s * 0.68);
  fillStroke(ctx, p.c, 2);
  circle(ctx, p.x + dir * s * 0.85, p.y - s * 0.45, s * 0.48);
  fillStroke(ctx, shade(p.c, 0.15), 2);
  poly(ctx, [[p.x + dir * s * 1.25, p.y - s * 0.45], [p.x + dir * s * 1.7, p.y - s * 0.32], [p.x + dir * s * 1.22, p.y - s * 0.2]]);
  fillStroke(ctx, '#ffb703', 1.5);
  circle(ctx, p.x + dir * s * 0.95, p.y - s * 0.55, 2.6);
  ctx.fillStyle = '#221a33';
  ctx.fill();
  ellipse(ctx, p.x - dir * s * 0.1, p.y - s * 0.08, s * 0.55, s * 0.34);
  fillStroke(ctx, shade(p.c, -0.22), 1.5);
  poly(ctx, [[p.x - dir * s * 0.9, p.y], [p.x - dir * s * 1.55, p.y - s * 0.42], [p.x - dir * s * 1.5, p.y + s * 0.3]]);
  fillStroke(ctx, shade(p.c, -0.15), 1.5);
}

export function paintCloud(ctx, p) {
  ctx.fillStyle = p.c;
  const puffs = [[-0.85, 0.18, 0.55], [-0.3, -0.22, 0.78], [0.38, -0.3, 0.88], [0.92, 0.14, 0.6], [0.1, 0.22, 0.72]];
  for (const [dx, dy, r] of puffs) {
    circle(ctx, p.x + dx * p.s, p.y + dy * p.s, r * p.s);
    ctx.fill();
  }
  ellipse(ctx, p.x, p.y + p.s * 0.34, p.s * 1.25, p.s * 0.34);
  ctx.fill();
}

export function paintBalloon(ctx, p) {
  const s = p.s;
  ctx.strokeStyle = 'rgba(34,26,51,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y + s * 0.95);
  ctx.quadraticCurveTo(p.x + 8, p.y + s * 1.5, p.x - 3, p.y + s * 2.05);
  ctx.stroke();
  ellipse(ctx, p.x, p.y, s * 0.82, s);
  fillStroke(ctx, p.c, 2);
  ellipse(ctx, p.x - s * 0.3, p.y - s * 0.38, s * 0.22, s * 0.36);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fill();
  poly(ctx, [[p.x - 6, p.y + s * 0.92], [p.x + 6, p.y + s * 0.92], [p.x, p.y + s * 1.12]]);
  fillStroke(ctx, shade(p.c, -0.25), 1.5);
}

export function paintFlag(ctx, p) {
  const s = p.s;
  ctx.strokeStyle = '#5b4a3f';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y + s * 1.25);
  ctx.lineTo(p.x, p.y - s * 1.25);
  ctx.stroke();
  const dir = p.flip ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - s * 1.25);
  ctx.quadraticCurveTo(p.x + dir * s * 0.95, p.y - s * 1.42, p.x + dir * s * 1.75, p.y - s * 1.08);
  ctx.quadraticCurveTo(p.x + dir * s * 0.95, p.y - s * 0.82, p.x, p.y - s * 0.62);
  ctx.closePath();
  fillStroke(ctx, p.c, 2);
  circle(ctx, p.x + dir * s * 0.72, p.y - s * 1.02, s * 0.24);
  ctx.fillStyle = '#fff7e8';
  ctx.fill();
  circle(ctx, p.x, p.y - s * 1.32, 5);
  fillStroke(ctx, '#ffd166', 1.5);
}

export function paintBench(ctx, p) {
  const w = p.s * 2.3;
  ctx.fillStyle = p.c;
  for (let i = 0; i < 3; i++) ctx.fillRect(p.x - w / 2, p.y - 22 + i * 11, w, 7);
  rr(ctx, p.x - w / 2 - 3, p.y + 10, w + 6, 10, 4);
  fillStroke(ctx, shade(p.c, -0.12), 2);
  ctx.fillStyle = '#33415c';
  ctx.fillRect(p.x - w / 2 + 8, p.y + 20, 8, 22);
  ctx.fillRect(p.x + w / 2 - 16, p.y + 20, 8, 22);
}

export function paintFlower(ctx, p) {
  const s = p.s;
  ctx.strokeStyle = '#2a9d6e';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y + s * 1.1);
  ctx.quadraticCurveTo(p.x + 5, p.y + s * 0.4, p.x, p.y);
  ctx.stroke();
  ellipse(ctx, p.x + s * 0.42, p.y + s * 0.55, s * 0.42, s * 0.2);
  fillStroke(ctx, '#37b06e', 1.5);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    circle(ctx, p.x + Math.cos(a) * s * 0.52, p.y - s * 0.25 + Math.sin(a) * s * 0.52, s * 0.42);
    fillStroke(ctx, p.c, 1.5);
  }
  circle(ctx, p.x, p.y - s * 0.25, s * 0.4);
  fillStroke(ctx, '#ffd166', 1.5);
}

export function paintCat(ctx, p) {
  const s = p.s;
  const dir = p.flip ? -1 : 1;
  ctx.strokeStyle = shade(p.c, -0.15);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x - dir * s * 0.95, p.y + s * 0.25);
  ctx.quadraticCurveTo(p.x - dir * s * 1.55, p.y - s * 0.35, p.x - dir * s * 1.25, p.y - s * 0.95);
  ctx.stroke();
  ellipse(ctx, p.x, p.y + s * 0.22, s * 1.05, s * 0.68);
  fillStroke(ctx, p.c, 2);
  circle(ctx, p.x + dir * s * 0.92, p.y - s * 0.42, s * 0.58);
  fillStroke(ctx, shade(p.c, 0.08), 2);
  poly(ctx, [[p.x + dir * s * 0.55, p.y - s * 0.85], [p.x + dir * s * 0.72, p.y - s * 1.3], [p.x + dir * s * 0.98, p.y - s * 0.92]]);
  fillStroke(ctx, p.c, 1.5);
  poly(ctx, [[p.x + dir * s * 1.05, p.y - s * 0.92], [p.x + dir * s * 1.34, p.y - s * 1.24], [p.x + dir * s * 1.42, p.y - s * 0.72]]);
  fillStroke(ctx, p.c, 1.5);
  circle(ctx, p.x + dir * s * 1.08, p.y - s * 0.48, 2.8);
  ctx.fillStyle = '#221a33';
  ctx.fill();
  ctx.strokeStyle = shade(p.c, -0.3);
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.4 + i * s * 0.4, p.y - s * 0.32);
    ctx.lineTo(p.x - s * 0.32 + i * s * 0.4, p.y + s * 0.05);
    ctx.stroke();
  }
}

export function paintFish(ctx, p) {
  const s = p.s;
  const dir = p.flip ? -1 : 1;
  poly(ctx, [[p.x - dir * s * 0.75, p.y], [p.x - dir * s * 1.45, p.y - s * 0.62], [p.x - dir * s * 1.45, p.y + s * 0.62]]);
  fillStroke(ctx, shade(p.c, -0.2), 2);
  ellipse(ctx, p.x, p.y, s, s * 0.58);
  fillStroke(ctx, p.c, 2);
  ctx.strokeStyle = 'rgba(255,247,232,0.85)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.arc(p.x - dir * s * (0.05 + i * 0.42), p.y, s * 0.42, -1.1, 1.1, dir < 0);
    ctx.stroke();
  }
  circle(ctx, p.x + dir * s * 0.58, p.y - s * 0.14, 3.4);
  ctx.fillStyle = '#221a33';
  ctx.fill();
  poly(ctx, [[p.x - dir * s * 0.1, p.y - s * 0.5], [p.x + dir * s * 0.3, p.y - s * 0.95], [p.x + dir * s * 0.42, p.y - s * 0.42]]);
  fillStroke(ctx, shade(p.c, 0.25), 1.5);
}

export function paintRock(ctx, p) {
  const s = p.s;
  poly(ctx, [[p.x - s, p.y + s * 0.55], [p.x - s * 0.55, p.y - s * 0.5], [p.x + s * 0.15, p.y - s * 0.8], [p.x + s, p.y - s * 0.1], [p.x + s * 0.8, p.y + s * 0.55]]);
  fillStroke(ctx, p.c, 2.5);
  poly(ctx, [[p.x - s * 0.55, p.y - s * 0.5], [p.x + s * 0.15, p.y - s * 0.8], [p.x + s * 0.1, p.y + s * 0.55], [p.x - s * 0.45, p.y + s * 0.55]]);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();
}

export function paintCake(ctx, p) {
  const s = p.s;
  ellipse(ctx, p.x, p.y + s * 0.78, s * 1.25, s * 0.3);
  fillStroke(ctx, '#e8e3d9', 2);
  rr(ctx, p.x - s, p.y, s * 2, s * 0.8, 7);
  fillStroke(ctx, p.c, 2);
  rr(ctx, p.x - s * 0.72, p.y - s * 0.62, s * 1.44, s * 0.66, 7);
  fillStroke(ctx, shade(p.c, 0.3), 2);
  for (let i = 0; i < 4; i++) {
    circle(ctx, p.x - s * 0.55 + i * s * 0.37, p.y - s * 0.72, 6);
    fillStroke(ctx, '#ff5d5d', 1.5);
  }
  ctx.fillStyle = '#fff7e8';
  for (let i = 0; i < 5; i++) {
    circle(ctx, p.x - s * 0.8 + i * s * 0.4, p.y + 3, 7);
    ctx.fill();
  }
}

export function paintBook(ctx, p) {
  const w = p.s * 1.25;
  const h = p.s * 1.7;
  rr(ctx, p.x - w / 2, p.y - h / 2, w, h, 5);
  fillStroke(ctx, p.c, 2.5);
  ctx.fillStyle = shade(p.c, -0.35);
  ctx.fillRect(p.x - w / 2, p.y - h / 2, 9, h);
  rr(ctx, p.x - w / 2 + 14, p.y - h / 2 + 12, Math.max(6, w - 22), 12, 4);
  ctx.fillStyle = 'rgba(255,247,232,0.9)';
  ctx.fill();
  circle(ctx, p.x + 5, p.y + h * 0.16, 10);
  fillStroke(ctx, '#ffd166', 1.5);
  if (p.label) label(ctx, p.label, p.x + 5, p.y + h * 0.16, 12, '#221a33');
}
