// Painters for the big structures: buildings, stalls, boats, the train, the
// lighthouse, aquarium tanks and the observatory dome. A prop is
// { k, x, y, s, c, alt, label, flip, lit, seed } with x,y at its centre and
// s roughly its half-width in panel pixels.

import { rr, circle, ellipse, poly, fillStroke, shade, label } from './paint-helpers.js';

function windows(ctx, x, y, cols, rows, litSeed, warm) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + c * 22;
      const wy = y + r * 26;
      const lit = ((litSeed >> (r * cols + c)) & 1) === 1;
      rr(ctx, wx, wy, 13, 16, 3);
      fillStroke(ctx, lit ? (warm || '#ffd166') : '#9fc7e8', 1.5);
      ctx.strokeStyle = 'rgba(34,26,51,0.25)';
      ctx.beginPath();
      ctx.moveTo(wx + 6.5, wy);
      ctx.lineTo(wx + 6.5, wy + 16);
      ctx.stroke();
    }
  }
}

export function paintBuilding(ctx, p) {
  const w = p.s * 1.7;
  const h = p.s * 2.6;
  const x = p.x - w / 2;
  const y = p.y - h / 2;
  rr(ctx, x, y, w, h, 5);
  fillStroke(ctx, p.c, 2.5);
  rr(ctx, x - 4, y - 9, w + 8, 13, 5);
  fillStroke(ctx, shade(p.c, -0.3), 2);
  windows(ctx, x + 11, y + 14, Math.max(2, Math.floor(w / 24)), Math.max(2, Math.floor(h / 30)), p.seed, p.lit ? '#ffe29a' : null);
  rr(ctx, p.x - 10, p.y + h / 2 - 30, 20, 30, 8);
  fillStroke(ctx, shade(p.c, -0.45), 2);
  if (p.label) {
    rr(ctx, p.x - 24, y + 4, 48, 17, 8);
    fillStroke(ctx, '#fff7e8', 1.5);
    label(ctx, p.label, p.x, y + 13, 11, '#221a33');
  }
}

export function paintHouse(ctx, p) {
  const w = p.s * 1.9;
  const h = p.s * 1.5;
  const x = p.x - w / 2;
  const y = p.y - h / 2 + 12;
  rr(ctx, x, y, w, h, 5);
  fillStroke(ctx, p.c, 2.5);
  poly(ctx, [[x - 8, y + 4], [p.x, y - p.s * 0.85], [x + w + 8, y + 4]]);
  fillStroke(ctx, p.alt || '#c75146', 2.5);
  rr(ctx, p.x + w * 0.22, y - p.s * 0.62, 13, 26, 3);
  fillStroke(ctx, '#8d6e63', 2);
  windows(ctx, x + 12, y + 16, 1, 1, p.seed);
  windows(ctx, x + w - 25, y + 16, 1, 1, p.seed >> 3);
  rr(ctx, p.x - 11, y + h - 34, 22, 34, 9);
  fillStroke(ctx, shade(p.c, -0.4), 2);
  circle(ctx, p.x + 6, y + h - 17, 2.6);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
}

export function paintStall(ctx, p) {
  const w = p.s * 2.1;
  const x = p.x - w / 2;
  const top = p.y - p.s * 0.95;
  // Counter and the goods piled on it.
  rr(ctx, x + 4, p.y + 8, w - 8, p.s * 0.85, 4);
  fillStroke(ctx, '#a9714b', 2.5);
  const goods = ['#ff5d5d', '#ffb703', '#37d67a', '#ff8fab', '#4cc9f0'];
  for (let i = 0; i < 5; i++) {
    circle(ctx, x + 16 + i * (w - 32) / 4, p.y + 2 - (i % 2) * 7, 9);
    fillStroke(ctx, goods[(i + p.seed) % goods.length], 1.5);
  }
  // Posts and the striped awning: the awning colour is a favourite hiding spot.
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(x + 3, top + 14, 6, p.s * 1.5);
  ctx.fillRect(x + w - 9, top + 14, 6, p.s * 1.5);
  for (let i = 0; i < 6; i++) {
    const ax = x - 4 + i * (w + 8) / 6;
    poly(ctx, [[ax, top + 18], [ax + 7, top], [ax + (w + 8) / 6 + 4, top], [ax + (w + 8) / 6, top + 18]]);
    fillStroke(ctx, i % 2 ? '#fff7e8' : p.c, 1.5);
  }
  if (p.label) {
    // The price pill hangs on the awning, clear of the crowd in front.
    const pillW = Math.max(56, p.label.length * 8.5);
    rr(ctx, p.x - pillW / 2, top - 11, pillW, 19, 9);
    fillStroke(ctx, '#fff7e8', 1.5);
    label(ctx, p.label, p.x, top - 1, 11.5, '#221a33');
  }
}

export function paintBoat(ctx, p) {
  const w = p.s * 2.2;
  const x = p.x - w / 2;
  // Sail first so the hull overlaps its foot.
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y + 6);
  ctx.lineTo(p.x, p.y - p.s * 1.75);
  ctx.stroke();
  const dir = p.flip ? -1 : 1;
  poly(ctx, [[p.x + 3 * dir, p.y - p.s * 1.7], [p.x + 3 * dir, p.y - 8], [p.x + dir * p.s * 0.95, p.y - 8]]);
  fillStroke(ctx, p.alt || '#fff7e8', 2);
  poly(ctx, [[p.x - 3 * dir, p.y - p.s * 1.35], [p.x - 3 * dir, p.y - 8], [p.x - dir * p.s * 0.62, p.y - 8]]);
  fillStroke(ctx, shade(p.c, 0.35), 2);
  poly(ctx, [[x, p.y + 4], [x + w, p.y + 4], [x + w - 18, p.y + p.s * 0.62], [x + 18, p.y + p.s * 0.62]]);
  fillStroke(ctx, p.c, 2.5);
  ctx.fillStyle = 'rgba(255,247,232,0.85)';
  ctx.fillRect(x + 8, p.y + 10, w - 16, 6);
  if (p.label) label(ctx, p.label, p.x, p.y + p.s * 0.44, 14, '#fff7e8');
}

export function paintLighthouse(ctx, p) {
  const w = p.s * 0.95;
  const h = p.s * 3.1;
  const x = p.x - w / 2;
  const y = p.y - h / 2;
  for (let i = 0; i < 5; i++) {
    const segY = y + 26 + i * (h - 26) / 5;
    const inset = i * 1.6;
    poly(ctx, [[x + inset, segY], [x + w - inset, segY], [x + w - inset - 1.6, segY + (h - 26) / 5], [x + inset + 1.6, segY + (h - 26) / 5]]);
    fillStroke(ctx, i % 2 ? '#fff7e8' : p.c, 2);
  }
  rr(ctx, p.x - 15, y + 6, 30, 24, 5);
  fillStroke(ctx, '#221a33', 2);
  circle(ctx, p.x, y + 18, 8);
  ctx.fillStyle = p.lit ? '#ffe66d' : '#8a93a6';
  ctx.fill();
  if (p.lit) {
    ctx.fillStyle = 'rgba(255,230,109,0.28)';
    poly(ctx, [[p.x + 8, y + 12], [p.x + p.s * 2.6, y - 12], [p.x + p.s * 2.6, y + 52], [p.x + 8, y + 25]]);
    ctx.fill();
  }
  poly(ctx, [[p.x - 19, y + 8], [p.x, y - 16], [p.x + 19, y + 8]]);
  fillStroke(ctx, shade(p.c, -0.25), 2);
  rr(ctx, p.x - 9, p.y + h / 2 - 28, 18, 28, 8);
  fillStroke(ctx, '#221a33', 2);
}

export function paintTrain(ctx, p) {
  const w = p.s * 3.4;
  const x = p.x - w / 2;
  const y = p.y - p.s * 0.75;
  rr(ctx, x, y, w, p.s * 1.15, 12);
  fillStroke(ctx, p.c, 2.5);
  rr(ctx, x, y, w, 16, 8);
  fillStroke(ctx, shade(p.c, -0.3), 2);
  for (let i = 0; i < 6; i++) {
    rr(ctx, x + 16 + i * (w - 40) / 6, y + 24, 26, 24, 6);
    fillStroke(ctx, p.lit ? '#ffe29a' : '#bfe3f2', 1.5);
  }
  ctx.fillStyle = shade(p.c, 0.3);
  ctx.fillRect(x + 6, y + p.s * 0.82, w - 12, 7);
  for (let i = 0; i < 4; i++) {
    circle(ctx, x + 34 + i * (w - 68) / 3, p.y + p.s * 0.52, 13);
    fillStroke(ctx, '#2b2440', 2);
    circle(ctx, x + 34 + i * (w - 68) / 3, p.y + p.s * 0.52, 5);
    ctx.fillStyle = '#cfd8dc';
    ctx.fill();
  }
  if (p.label) {
    rr(ctx, p.x - 44, y - 24, 88, 20, 9);
    fillStroke(ctx, '#221a33', 2);
    label(ctx, p.label, p.x, y - 14, 12, '#ffd166');
  }
}

export function paintTank(ctx, p) {
  const w = p.s * 2.0;
  const h = p.s * 1.7;
  const x = p.x - w / 2;
  const y = p.y - h / 2;
  rr(ctx, x, y, w, h, 14);
  fillStroke(ctx, p.c, 3);
  // Waterline shine and rising bubbles.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x + 8, y + 9, w - 16, 7);
  for (let i = 0; i < 7; i++) {
    const bx = x + 16 + ((p.seed * (i + 3) * 37) % Math.max(20, w - 32));
    const by = y + h - 16 - ((p.seed * (i + 5) * 23) % Math.max(20, h - 40));
    circle(ctx, bx, by, 3 + (i % 3));
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // Seaweed fronds along the tank floor.
  ctx.strokeStyle = '#2a9d6e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const sx = x + 18 + i * (w - 36) / 3;
    ctx.beginPath();
    ctx.moveTo(sx, y + h - 6);
    ctx.quadraticCurveTo(sx + 9, y + h - 30, sx - 4, y + h - 52 - (i % 2) * 14);
    ctx.stroke();
  }
  rr(ctx, x - 5, y + h, w + 10, 12, 5);
  fillStroke(ctx, '#33415c', 2);
  if (p.label) {
    rr(ctx, p.x - 34, y + h + 14, 68, 17, 8);
    fillStroke(ctx, '#fff7e8', 1.5);
    label(ctx, p.label, p.x, y + h + 23, 11, '#221a33');
  }
}

export function paintDome(ctx, p) {
  const w = p.s * 2.3;
  const x = p.x - w / 2;
  const baseY = p.y + p.s * 0.95;
  rr(ctx, x, p.y, w, p.s * 0.95, 6);
  fillStroke(ctx, p.c, 2.5);
  windows(ctx, x + 16, p.y + 16, 3, 1, p.seed, '#ffe29a');
  ctx.beginPath();
  ctx.arc(p.x, p.y + 2, w / 2, Math.PI, 0);
  ctx.closePath();
  fillStroke(ctx, shade(p.c, 0.25), 2.5);
  // Dome ribs and the open slit the telescope pokes through.
  ctx.strokeStyle = 'rgba(34,26,51,0.3)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(p.x, p.y + 2, Math.abs(i) * w / 5 + 8, Math.PI, 0);
    ctx.stroke();
  }
  // A painted constellation chart across the dome's blank belly.
  const chart = [[-0.62, -0.34], [-0.34, -0.58], [-0.05, -0.4], [0.3, -0.66], [0.58, -0.42], [-0.2, -0.16], [0.42, -0.18]];
  ctx.strokeStyle = 'rgba(255,247,232,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  chart.forEach(([dx, dy], i) => {
    const px = p.x + dx * p.s;
    const py = p.y + dy * p.s;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  for (const [dx, dy] of chart) {
    circle(ctx, p.x + dx * p.s, p.y + dy * p.s, 4);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
  }
  ctx.save();
  ctx.translate(p.x + 14, p.y - p.s * 0.55);
  ctx.rotate(-0.62);
  rr(ctx, -8, -p.s * 0.85, 17, p.s * 0.95, 7);
  fillStroke(ctx, p.alt || '#ffd166', 2);
  rr(ctx, -11, -p.s * 0.95, 23, 14, 6);
  fillStroke(ctx, '#221a33', 2);
  ctx.restore();
  rr(ctx, p.x - 11, baseY - 32, 22, 32, 9);
  fillStroke(ctx, shade(p.c, -0.45), 2);
  if (p.label) {
    rr(ctx, p.x - 40, baseY + 6, 80, 18, 8);
    fillStroke(ctx, '#fff7e8', 1.5);
    label(ctx, p.label, p.x, baseY + 15, 11, '#221a33');
  }
}

export function paintTent(ctx, p) {
  const w = p.s * 2.2;
  const x = p.x - w / 2;
  const baseY = p.y + p.s * 0.8;
  poly(ctx, [[x, baseY], [p.x, p.y - p.s * 1.05], [x + w, baseY]]);
  fillStroke(ctx, p.c, 2.5);
  for (let i = 1; i < 4; i++) {
    const t = i / 4;
    poly(ctx, [[x + w * t - 9, baseY], [p.x, p.y - p.s * 1.05], [x + w * t + 9, baseY]]);
    ctx.fillStyle = i % 2 ? 'rgba(255,247,232,0.75)' : 'rgba(34,26,51,0.12)';
    ctx.fill();
  }
  poly(ctx, [[p.x - 15, baseY], [p.x, p.y + p.s * 0.05], [p.x + 15, baseY]]);
  fillStroke(ctx, '#221a33', 2);
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - p.s * 1.05);
  ctx.lineTo(p.x, p.y - p.s * 1.38);
  ctx.stroke();
  poly(ctx, [[p.x, p.y - p.s * 1.38], [p.x + (p.flip ? -26 : 26), p.y - p.s * 1.27], [p.x, p.y - p.s * 1.14]]);
  fillStroke(ctx, p.alt || '#ff5d5d', 1.5);
  ellipse(ctx, p.x, baseY + 3, w / 2, 7);
  ctx.fillStyle = 'rgba(34,26,51,0.18)';
  ctx.fill();
}
