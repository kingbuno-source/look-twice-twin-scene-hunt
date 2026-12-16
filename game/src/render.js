// Composing a frame: the two pictures with their frames and labels, found
// markers mirrored on both sides, the hint pulse, particles, floaters, the
// magnifier lens, then HUD, bottom bar and whichever overlay is up.

import {
  STAGE_W, STAGE_H, PANEL_W, PANEL_H, PANEL_Y,
  PANEL_LEFT_X, PANEL_RIGHT_X, COLORS, FONT,
} from './config.js';
import { rr, circle, label } from './paint-helpers.js';
import { drawPicture } from './render-scene.js';
import { drawHud, drawBottomBar } from './hud.js';
import { drawOverlay } from './overlays.js';
import { game, remainingCount } from './state.js';

function panelOrigin(panel) {
  return panel === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X;
}

function drawMarker(ctx, diff, now, index) {
  const pop = diff.pop > 0 && diff.pop < 1 ? diff.pop : 1;
  const ease = 1 + Math.sin(pop * Math.PI) * 0.45;
  const r = 26 * ease;
  circle(ctx, diff.x, diff.y, r);
  ctx.fillStyle = 'rgba(55,214,122,0.18)';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.stroke();
  circle(ctx, diff.x, diff.y, r);
  ctx.strokeStyle = COLORS.good;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  // Numbered badge at the ring's shoulder: found 1..n at a glance.
  const bx = Math.min(PANEL_W - 15, Math.max(15, diff.x + r * 0.72));
  const by = Math.min(PANEL_H - 15, Math.max(15, diff.y - r * 0.72));
  circle(ctx, bx, by, 13);
  ctx.fillStyle = COLORS.good;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  label(ctx, String((index || 0) + 1), bx, by + 1, 15, '#0d3b21');
  void now;
}

function drawPanel(ctx, panel, props, title, now) {
  const ox = panelOrigin(panel);
  // Frame and drop shadow.
  rr(ctx, ox - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16);
  ctx.fillStyle = '#0d0820';
  ctx.fill();
  rr(ctx, ox - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16);
  ctx.strokeStyle = panel === 0 ? COLORS.teal : COLORS.gold;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  rr(ctx, ox, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.translate(ox, PANEL_Y);
  drawPicture(ctx, game.scene, props);
  let foundOrdinal = 0;
  for (const diff of game.diffs) {
    if (diff.found) drawMarker(ctx, diff, now, foundOrdinal++);
  }
  if (game.hintPulse) {
    const t = game.hintPulse.t;
    for (let ring = 0; ring < 3; ring++) {
      const phase = (t * 0.9 + ring / 3) % 1;
      circle(ctx, game.hintPulse.x, game.hintPulse.y, 26 + phase * 72);
      ctx.strokeStyle = 'rgba(255,183,3,' + (0.85 * (1 - phase)).toFixed(2) + ')';
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    circle(ctx, game.hintPulse.x, game.hintPulse.y, 10);
    ctx.fillStyle = 'rgba(255,183,3,0.9)';
    ctx.fill();
    label(ctx, '?', game.hintPulse.x, game.hintPulse.y + 1, 15, '#221a33');
  }
  // Particles and floaters that belong to this panel.
  for (const pt of game.particles) {
    if (pt.panel !== panel) continue;
    circle(ctx, pt.x, pt.y, pt.r);
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const f of game.floaters) {
    if (f.panel !== panel) continue;
    ctx.globalAlpha = Math.min(1, f.life / 0.5);
    ctx.font = '900 24px ' + FONT;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(20,12,40,0.85)';
    // Clamp inside the panel so a score floater never clips at an edge.
    const fx = Math.min(PANEL_W - 52, Math.max(52, f.x));
    const fy = Math.min(PANEL_H - 24, Math.max(30, f.y));
    ctx.strokeText(f.text, fx, fy);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, fx, fy);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Corner tag naming the picture, plus the remaining count on the right one.
  const tag = panel === 0 ? '◀ ORIGINAL' : 'TWIN ▶ · ' + remainingCount() + ' LEFT';
  ctx.font = '900 15px ' + FONT;
  const w = ctx.measureText(tag).width + 26;
  const tx = panel === 0 ? ox + 10 : ox + PANEL_W - w - 10;
  rr(ctx, tx, PANEL_Y + 10, w, 28, 14);
  ctx.fillStyle = 'rgba(20,12,40,0.82)';
  ctx.fill();
  ctx.strokeStyle = panel === 0 ? COLORS.teal : COLORS.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, tag, tx + w / 2, PANEL_Y + 25, 15, COLORS.paper);
  void title;
}

function drawMagnifier(ctx) {
  if (!game.magnifier || game.mouse.panel < 0 || game.screen !== 'play') return;
  const panel = game.mouse.panel;
  const ox = panelOrigin(panel);
  const mx = game.mouse.x;
  const my = game.mouse.y;
  const localX = mx - ox;
  const localY = my - PANEL_Y;
  const lensR = 92;
  const zoom = 1.9;
  ctx.save();
  circle(ctx, mx, my, lensR);
  ctx.clip();
  ctx.fillStyle = '#141021';
  ctx.fillRect(mx - lensR, my - lensR, lensR * 2, lensR * 2);
  ctx.translate(mx, my);
  ctx.scale(zoom, zoom);
  ctx.translate(-localX, -localY);
  drawPicture(ctx, game.scene, panel === 0 ? game.left : game.right);
  let lensOrdinal = 0;
  for (const diff of game.diffs) {
    if (diff.found) drawMarker(ctx, diff, 0, lensOrdinal++);
  }
  ctx.restore();
  circle(ctx, mx, my, lensR);
  ctx.strokeStyle = COLORS.teal;
  ctx.lineWidth = 5;
  ctx.stroke();
  circle(ctx, mx, my, lensR + 4);
  ctx.strokeStyle = 'rgba(255,247,232,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Labelled pill so the lens reads as a named system, not a glitch.
  const pillY = Math.min(STAGE_H - 132, my + lensR - 14);
  rr(ctx, mx - 74, pillY - 14, 148, 28, 14);
  ctx.fillStyle = 'rgba(20,12,40,0.92)';
  ctx.fill();
  ctx.strokeStyle = COLORS.teal;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  label(ctx, '🔍 MAGNIFIER 1.9x', mx, pillY + 1, 15, COLORS.paper);
  // Crosshair at the exact inspected point.
  ctx.strokeStyle = 'rgba(46,196,182,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mx - 14, my); ctx.lineTo(mx + 14, my);
  ctx.moveTo(mx, my - 14); ctx.lineTo(mx, my + 14);
  ctx.stroke();
}

export function drawFrame(ctx, now) {
  game.buttons = [];
  ctx.fillStyle = '#141021';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.save();
  if (game.shake > 0) {
    const amp = game.shake * 16;
    ctx.translate(Math.sin(now * 90) * amp, Math.cos(now * 113) * amp * 0.6);
  }
  drawPanel(ctx, 0, game.left, 'ORIGINAL', now);
  drawPanel(ctx, 1, game.right, 'TWIN', now);
  // Centre spine with the versus badge.
  circle(ctx, STAGE_W / 2, PANEL_Y + PANEL_H / 2, 27);
  ctx.fillStyle = COLORS.violet;
  ctx.fill();
  ctx.strokeStyle = COLORS.paper;
  ctx.lineWidth = 3;
  ctx.stroke();
  label(ctx, 'VS', STAGE_W / 2, PANEL_Y + PANEL_H / 2 + 1, 19, COLORS.paper);
  ctx.restore();
  drawMagnifier(ctx);
  drawHud(ctx);
  drawBottomBar(ctx);
  drawOverlay(ctx);
}
