// The dense labelled HUD: every number a hunter needs stays on screen in
// every frame — scene, differences left, clock, score, streak, hearts,
// hints and accuracy — plus the bottom bar with pips, message and buttons.

import { STAGE_W, COLORS, FONT, formatClock, clamp } from './config.js';
import { rr, circle, label } from './paint-helpers.js';
import { game, foundCount, remainingCount, accuracy } from './state.js';

function box(ctx, x, y, w, h, accent) {
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = COLORS.hudPanel;
  ctx.fill();
  ctx.strokeStyle = accent || COLORS.hudLine;
  ctx.lineWidth = accent ? 3 : 2;
  ctx.stroke();
}

function caption(ctx, text, x, y, color) {
  ctx.font = 'bold 11px ' + FONT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color || '#b8a9e8';
  ctx.fillText(text, x, y);
}

function heart(ctx, x, y, size, filled) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.85);
  ctx.bezierCurveTo(x - size * 1.25, y + size * 0.1, x - size * 0.62, y - size * 0.95, x, y - size * 0.3);
  ctx.bezierCurveTo(x + size * 0.62, y - size * 0.95, x + size * 1.25, y + size * 0.1, x, y + size * 0.85);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff5d5d' : 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(34,26,51,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function drawHud(ctx) {
  ctx.fillStyle = COLORS.hudBg;
  ctx.fillRect(0, 0, STAGE_W, 96);
  const scene = game.scene;

  // Logo block.
  box(ctx, 14, 10, 196, 76);
  circle(ctx, 42, 38, 17);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  circle(ctx, 62, 38, 17);
  ctx.fillStyle = 'rgba(46,196,182,0.88)';
  ctx.fill();
  label(ctx, '?', 52, 39, 20, '#221a33');
  ctx.font = '900 18px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.paper;
  ctx.fillText('LOOK TWICE!', 84, 36);
  caption(ctx, 'TWIN-SCENE HUNT', 85, 58, COLORS.gold);
  caption(ctx, '8 SCENES · 68 DIFFS', 85, 74);

  // Scene block.
  box(ctx, 218, 10, 270, 76);
  caption(ctx, 'SCENE ' + (game.sceneIndex + 1) + ' OF 8 · ' + scene.difficulty.toUpperCase(), 234, 26, COLORS.teal);
  ctx.font = '900 27px ' + FONT;
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(scene.name, 233, 52);
  caption(ctx, scene.sub.toUpperCase(), 234, 74);

  // The counter the whole game turns on: how many still hide.
  const left = remainingCount();
  box(ctx, 496, 10, 158, 76, left <= 2 ? COLORS.coral : COLORS.gold);
  caption(ctx, 'STILL HIDING', 512, 26, COLORS.gold);
  ctx.font = '900 44px ' + FONT;
  ctx.fillStyle = left <= 2 ? COLORS.coral : COLORS.paper;
  ctx.fillText(String(left), 510, 60);
  ctx.font = 'bold 15px ' + FONT;
  ctx.fillStyle = '#b8a9e8';
  ctx.fillText('of ' + game.diffs.length + ' diffs', 512 + (left > 9 ? 56 : 34), 66);

  // Clock with a draining bar that reddens as time runs out.
  const frac = clamp(game.timeLeft / Math.max(1, game.timeTotal), 0, 1);
  const urgent = game.timeLeft <= 20 && game.screen === 'play';
  box(ctx, 662, 10, 208, 76, urgent ? COLORS.coral : null);
  caption(ctx, 'TIME LEFT · PAR ' + formatClock(scene.par), 678, 26, urgent ? COLORS.coral : '#b8a9e8');
  ctx.font = '900 36px ' + FONT;
  ctx.fillStyle = urgent ? COLORS.coral : COLORS.paper;
  ctx.fillText(formatClock(game.timeLeft), 676, 54);
  ctx.font = 'bold 14px ' + FONT;
  ctx.fillStyle = '#b8a9e8';
  ctx.fillText('/ ' + formatClock(game.timeTotal), 766, 58);
  rr(ctx, 678, 72, 176, 9, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  if (frac > 0) {
    rr(ctx, 678, 72, Math.max(9, 176 * frac), 9, 4);
    ctx.fillStyle = urgent ? COLORS.coral : frac < 0.45 ? COLORS.gold : COLORS.good;
    ctx.fill();
  }

  // Score and streak.
  box(ctx, 878, 10, 178, 76);
  caption(ctx, 'SCORE', 894, 26, COLORS.teal);
  ctx.font = '900 32px ' + FONT;
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(String(game.score), 892, 54);
  caption(ctx, 'STREAK x' + game.streak + ' · BEST x' + game.bestStreak, 894, 76, COLORS.gold);

  // Hearts, hints, accuracy.
  box(ctx, 1064, 10, 202, 76);
  caption(ctx, 'HEARTS', 1080, 25);
  for (let i = 0; i < 5; i++) heart(ctx, 1146 + i * 24, 26, 9, i < game.lives);
  caption(ctx, 'HINTS', 1080, 49);
  ctx.font = '900 19px ' + FONT;
  ctx.fillStyle = game.hintsLeft > 0 ? COLORS.gold : COLORS.coral;
  ctx.fillText('💡 x' + game.hintsLeft, 1132, 50);
  caption(ctx, 'ACCURACY', 1080, 73);
  ctx.font = '900 19px ' + FONT;
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(accuracy() + '%', 1152, 74);
  caption(ctx, 'MISS ' + game.mistakes, 1212, 74, COLORS.coral);
}

export function drawButton(ctx, x, y, w, h, text, action, opts) {
  const o = opts || {};
  rr(ctx, x, y, w, h, 11);
  ctx.fillStyle = o.fill || COLORS.hudPanel;
  ctx.fill();
  ctx.strokeStyle = o.stroke || COLORS.hudLine;
  ctx.lineWidth = o.active ? 3.5 : 2;
  ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 1, o.size || 16, o.color || COLORS.paper);
  game.buttons.push({ x, y, w, h, action });
}

export function drawBottomBar(ctx) {
  ctx.fillStyle = COLORS.hudBg;
  ctx.fillRect(0, 624, STAGE_W, 96);
  // Progress pips: one per difference, green once found.
  box(ctx, 14, 634, 252, 76);
  caption(ctx, 'FOUND ' + foundCount() + ' OF ' + game.diffs.length + ' · ' + remainingCount() + ' LEFT', 30, 652, COLORS.teal);
  game.diffs.forEach((diff, i) => {
    const x = 42 + i * 19;
    circle(ctx, x, 682, 8);
    ctx.fillStyle = diff.found ? COLORS.good : 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.strokeStyle = diff.found ? '#1d7a44' : COLORS.hudLine;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (diff.found) label(ctx, '✓', x, 683, 11, '#0d3b21');
  });

  // The running commentary line.
  box(ctx, 274, 634, 500, 76);
  const kindColor = game.messageKind === 'good' ? COLORS.good
    : game.messageKind === 'bad' ? COLORS.coral : COLORS.paper;
  ctx.font = 'bold 17px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillStyle = kindColor;
  wrapText(ctx, game.message, 292, 662, 466, 21, 2);
  caption(ctx, 'CLICK EITHER PICTURE · H HINT · Z MAGNIFIER · P PAUSE · R RESTART', 292, 698);

  // Action buttons.
  drawButton(ctx, 782, 634, 118, 76, '💡 HINT x' + game.hintsLeft, 'hint',
    { fill: game.hintsLeft > 0 ? '#6b4e00' : COLORS.hudPanel, stroke: COLORS.gold, size: 17 });
  drawButton(ctx, 908, 634, 104, 76, game.magnifier ? '🔍 ZOOM ON' : '🔍 ZOOM', 'zoom',
    { active: game.magnifier, stroke: game.magnifier ? COLORS.teal : COLORS.hudLine, size: 15 });
  drawButton(ctx, 1020, 634, 104, 76, game.screen === 'paused' ? '▶ RESUME' : '⏸ PAUSE', 'pause', { size: 15 });
  drawButton(ctx, 1132, 634, 62, 76, '☰', 'menu', { size: 24 });
  drawButton(ctx, 1202, 634, 64, 76, game.progress.sound ? '🔊' : '🔇', 'sound', { size: 22 });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      if (lines >= maxLines) return;
      line = word;
    } else {
      line = trial;
    }
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}
