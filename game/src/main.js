// Look Twice! Twin-Scene Hunt — boot, canvas sizing and the frame loop.
// Everything else lives in its own one-job module; this file only wires
// them together and keeps time.

import { STAGE_W, STAGE_H } from './config.js';
import { game, startScene, update } from './state.js';
import { drawFrame } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resize() {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  canvas.style.width = Math.floor(STAGE_W * scale) + 'px';
  canvas.style.height = Math.floor(STAGE_H * scale) + 'px';
  canvas.style.margin = 'auto';
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
}
window.addEventListener('resize', resize);
resize();

// Land on the scene menu with the first scene already drawn behind it.
startScene(0, false);
game.screen = 'menu';
game.message = 'Pick a scene and start hunting!';

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(shot);

attachInput(canvas);

// A small handle for automated play-testing in a headless browser.
window.__lookTwice = { game, startScene };

let last = performance.now();
function frame(nowMs) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!game.frozen) update(dt);
  drawFrame(ctx, nowMs / 1000);
}
requestAnimationFrame(frame);
