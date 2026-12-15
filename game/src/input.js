// Pointer and keyboard input. Clicks land either on a registered button
// (rebuilt each frame by the renderers) or inside one of the two pictures,
// where they become a mark attempt in panel-local coordinates.

import { STAGE_W, STAGE_H, PANEL_W, PANEL_H, PANEL_Y, PANEL_LEFT_X, PANEL_RIGHT_X } from './config.js';
import { game, startScene, markAt, useHint, togglePause, toggleSound } from './state.js';
import { SCENES } from './scenes.js';
import * as audio from './audio.js';

export function toStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) / rect.width * STAGE_W,
    y: (clientY - rect.top) / rect.height * STAGE_H,
  };
}

export function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return -1;
  if (x >= PANEL_LEFT_X && x <= PANEL_LEFT_X + PANEL_W) return 0;
  if (x >= PANEL_RIGHT_X && x <= PANEL_RIGHT_X + PANEL_W) return 1;
  return -1;
}

export function runAction(action) {
  audio.playClick();
  if (action.startsWith('scene:')) {
    startScene(Number(action.slice(6)), false);
  } else if (action === 'hint') {
    useHint();
  } else if (action === 'zoom') {
    game.magnifier = !game.magnifier;
  } else if (action === 'pause') {
    togglePause();
  } else if (action === 'menu') {
    game.screen = 'menu';
  } else if (action === 'sound') {
    toggleSound();
  } else if (action === 'replay') {
    startScene(game.sceneIndex, false);
  } else if (action === 'next') {
    startScene(Math.min(SCENES.length - 1, game.sceneIndex + 1), true);
  }
}

export function attachInput(canvas) {
  canvas.addEventListener('pointermove', (event) => {
    const pos = toStage(canvas, event.clientX, event.clientY);
    game.mouse.x = pos.x;
    game.mouse.y = pos.y;
    game.mouse.panel = panelAt(pos.x, pos.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const pos = toStage(canvas, event.clientX, event.clientY);
    // Buttons first, topmost last-registered wins.
    for (let i = game.buttons.length - 1; i >= 0; i--) {
      const b = game.buttons[i];
      if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
        runAction(b.action);
        return;
      }
    }
    const panel = panelAt(pos.x, pos.y);
    if (panel >= 0 && game.screen === 'play') {
      const originX = panel === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X;
      markAt(pos.x - originX, pos.y - PANEL_Y, panel);
    }
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') useHint();
    else if (key === 'z') game.magnifier = !game.magnifier;
    else if (key === 'p' || key === 'escape') togglePause();
    else if (key === 'r' && game.screen !== 'menu') startScene(game.sceneIndex, false);
    else if (key === 'm') game.screen = 'menu';
    else if (key === 'enter' && game.screen === 'win') runAction('next');
    else if (key >= '1' && key <= '8' && game.screen === 'menu') {
      const index = Number(key) - 1;
      if (index < game.progress.unlocked) startScene(index, false);
    }
  });
}
