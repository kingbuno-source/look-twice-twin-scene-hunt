// Full-screen overlays drawn over the live scene: the scene-select menu,
// pause, the star-rated clear panel and the out-of-time panel.

import { STAGE_W, STAGE_H, COLORS, FONT, formatClock } from './config.js';
import { rr, circle, label } from './paint-helpers.js';
import { panelShadow } from './render-scene.js';
import { drawButton } from './hud.js';
import { SCENES, TOTAL_DIFFS } from './scenes.js';
import { game, foundCount, remainingCount, accuracy } from './state.js';

function dim(ctx, alpha) {
  ctx.fillStyle = 'rgba(12,7,28,' + alpha + ')';
  ctx.fillRect(0, 96, STAGE_W, STAGE_H - 96);
}

function star(ctx, x, y, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? COLORS.gold : 'rgba(255,255,255,0.16)';
  ctx.fill();
  ctx.strokeStyle = filled ? '#9a6a00' : COLORS.hudLine;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawMenu(ctx) {
  dim(ctx, 0.72);
  panelShadow(ctx, 190, 122, 900, 478);
  ctx.font = '900 44px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.paper;
  ctx.fillText('LOOK TWICE!', STAGE_W / 2, 172);
  ctx.font = 'bold 18px ' + FONT;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('Two near-identical pictures. ' + SCENES.length + ' scenes · ' + TOTAL_DIFFS +
    ' differences · click either picture to mark one.', STAGE_W / 2, 202);
  const totalStars = game.progress.stars.reduce((a, b) => a + b, 0);
  ctx.font = '900 16px ' + FONT;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('★ ' + totalStars + ' / ' + SCENES.length * 3 + ' STARS   ·   BEST TOTAL ' +
    game.progress.bestTotal + ' PTS   ·   ' + game.progress.unlocked + ' / ' + SCENES.length +
    ' SCENES UNLOCKED   ·   5 → 12 DIFFS PER SCENE', STAGE_W / 2, 228);

  SCENES.forEach((scene, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 222 + col * 216;
    const y = 248 + row * 158;
    const unlocked = i < game.progress.unlocked;
    rr(ctx, x, y, 200, 142, 14);
    ctx.fillStyle = unlocked ? '#352763' : '#241a45';
    ctx.fill();
    ctx.strokeStyle = unlocked ? COLORS.teal : COLORS.hudLine;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.font = '900 15px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.gold;
    ctx.fillText('SCENE ' + (i + 1) + ' · ' + scene.difficulty.toUpperCase(), x + 14, y + 26);
    ctx.font = '900 ' + (scene.name.length > 16 ? 17 : 21) + 'px ' + FONT;
    ctx.fillStyle = unlocked ? COLORS.paper : '#8d7fc0';
    ctx.fillText(scene.name, x + 14, y + 52);
    ctx.font = 'bold 12px ' + FONT;
    ctx.fillStyle = '#9d8fd0';
    ctx.fillText(scene.sub, x + 14, y + 70);
    ctx.font = '900 15px ' + FONT;
    ctx.fillStyle = COLORS.teal;
    ctx.fillText(scene.diffs + ' differences', x + 14, y + 88);
    ctx.font = 'bold 13px ' + FONT;
    ctx.fillStyle = '#b8a9e8';
    ctx.fillText(formatClock(scene.time) + ' · par ' + formatClock(scene.par) + ' · ' + scene.hints + ' hints', x + 14, y + 102);
    // Difficulty ramp bar along the card foot: diffs out of the 12 finale.
    rr(ctx, x + 14, y + 134, 172, 5, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fill();
    rr(ctx, x + 14, y + 134, 172 * scene.diffs / 12, 5, 2);
    ctx.fillStyle = scene.diffs <= 6 ? COLORS.good : scene.diffs <= 9 ? COLORS.gold : COLORS.coral;
    ctx.fill();
    if (unlocked) {
      for (let s = 0; s < 3; s++) star(ctx, x + 28 + s * 34, y + 121, 11, s < game.progress.stars[i]);
      ctx.font = '900 14px ' + FONT;
      ctx.fillStyle = COLORS.good;
      ctx.fillText('PLAY ▶', x + 132, y + 122);
      game.buttons.push({ x, y, w: 200, h: 142, action: 'scene:' + i });
    } else {
      label(ctx, '🔒 LOCKED', x + 100, y + 118, 16, COLORS.gold);
      ctx.font = 'bold 11px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8d7fc0';
      ctx.fillText('clear scene ' + i + ' to unlock', x + 100, y + 130);
      ctx.textAlign = 'left';
    }
  });
}

function statRow(ctx, x, y, name, value, color) {
  ctx.font = 'bold 17px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b8a9e8';
  ctx.fillText(name, x, y);
  ctx.font = '900 19px ' + FONT;
  ctx.textAlign = 'right';
  ctx.fillStyle = color || COLORS.paper;
  ctx.fillText(value, x + 340, y);
}

function drawWin(ctx) {
  dim(ctx, 0.45);
  panelShadow(ctx, 420, 150, 440, 420);
  ctx.font = '900 40px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.good;
  ctx.fillText('SCENE CLEAR!', STAGE_W / 2, 202);
  ctx.font = 'bold 18px ' + FONT;
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(game.scene.name + ' — all ' + game.diffs.length + ' differences found', STAGE_W / 2, 232);
  for (let s = 0; s < 3; s++) star(ctx, STAGE_W / 2 - 62 + s * 62, 282, 30, s < game.starsEarned);
  const x = STAGE_W / 2 - 170;
  statRow(ctx, x, 338, 'Time left', formatClock(game.timeLeft) + '  (par ' + formatClock(game.scene.par) + ')');
  statRow(ctx, x, 368, 'Time bonus', '+' + game.timeBonus + ' pts', COLORS.gold);
  statRow(ctx, x, 398, 'Best streak', 'x' + game.bestStreak + ' · accuracy ' + accuracy() + '%');
  statRow(ctx, x, 428, 'Mistakes / hints', game.mistakes + ' / ' + game.hintsUsed);
  statRow(ctx, x, 462, 'Scene score', String(game.score), COLORS.good);
  statRow(ctx, x, 492, 'Run total', String(game.totalScore), COLORS.gold);
  const last = game.sceneIndex >= SCENES.length - 1;
  drawButton(ctx, 452, 512, 176, 44, last ? '★ MENU' : 'NEXT SCENE ▶', last ? 'menu' : 'next',
    { fill: '#14532d', stroke: COLORS.good, size: 17 });
  drawButton(ctx, 644, 512, 176, 44, '↻ REPLAY', 'replay', { size: 17 });
}

function drawLose(ctx) {
  dim(ctx, 0.55);
  panelShadow(ctx, 420, 170, 440, 360);
  ctx.font = '900 40px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.coral;
  ctx.fillText(game.lives <= 0 ? 'OUT OF HEARTS!' : "TIME'S UP!", STAGE_W / 2, 226);
  ctx.font = 'bold 18px ' + FONT;
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(game.scene.name + ': found ' + foundCount() + ' of ' + game.diffs.length +
    ' · ' + remainingCount() + ' stayed hidden', STAGE_W / 2, 260);
  const x = STAGE_W / 2 - 170;
  statRow(ctx, x, 308, 'Score', String(game.score));
  statRow(ctx, x, 338, 'Best streak', 'x' + game.bestStreak + ' · accuracy ' + accuracy() + '%');
  statRow(ctx, x, 368, 'Mistakes', String(game.mistakes), COLORS.coral);
  ctx.font = 'bold 15px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b8a9e8';
  ctx.fillText('The differences reshuffle their hiding spots each try. Go again!', STAGE_W / 2, 406);
  drawButton(ctx, 452, 432, 176, 46, '↻ TRY AGAIN', 'replay',
    { fill: '#14532d', stroke: COLORS.good, size: 17 });
  drawButton(ctx, 644, 432, 176, 46, '☰ SCENES', 'menu', { size: 17 });
}

function drawPaused(ctx) {
  dim(ctx, 0.6);
  panelShadow(ctx, 460, 240, 360, 240);
  ctx.font = '900 38px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.paper;
  ctx.fillText('⏸ PAUSED', STAGE_W / 2, 302);
  ctx.font = 'bold 17px ' + FONT;
  ctx.fillStyle = '#b8a9e8';
  ctx.fillText(game.scene.name + ' · ' + remainingCount() + ' of ' + game.diffs.length +
    ' still hiding · ' + formatClock(game.timeLeft) + ' left', STAGE_W / 2, 336);
  drawButton(ctx, 512, 364, 256, 48, '▶ RESUME (P)', 'pause',
    { fill: '#14532d', stroke: COLORS.good, size: 18 });
  drawButton(ctx, 512, 424, 256, 44, '☰ SCENE MENU', 'menu', { size: 16 });
  circle(ctx, 0, 0, 0);
}

export function drawOverlay(ctx) {
  if (game.screen === 'menu') drawMenu(ctx);
  else if (game.screen === 'win') drawWin(ctx);
  else if (game.screen === 'lose') drawLose(ctx);
  else if (game.screen === 'paused') drawPaused(ctx);
}
