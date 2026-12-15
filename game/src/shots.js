// Screenshot staging: ?shot=cover|hint|nearly|clear freezes a real,
// mid-hunt game state (real scene, real markers, real numbers) so the
// entry screenshots are honest renders of the game itself. The clock is
// held by flagging the state frozen; main.js skips updates when it is set.

import { game, startScene, burst } from './state.js';

function markFound(count) {
  let marked = 0;
  for (const diff of game.diffs) {
    if (marked >= count) break;
    diff.found = true;
    diff.pop = 1;
    marked++;
  }
}

function stage(sceneIndex, found, fields) {
  startScene(sceneIndex, false);
  markFound(found);
  Object.assign(game, fields);
  game.frozen = true;
}

export function applyShot(name) {
  if (name === 'cover') {
    // Hardest scene, half the differences ringed, half still hiding.
    stage(7, 6, {
      timeLeft: 47, elapsed: 68, score: 2840, streak: 4, bestStreak: 5,
      mistakes: 1, clicks: 7, lives: 4, hintsLeft: 1, hintsUsed: 1,
      message: 'Found it: the map stall awning turned teal! 6 to go · streak x4',
      messageKind: 'good',
    });
    const last = game.diffs[5];
    burst(last.x, last.y, 1, '#37d67a');
    game.floaters.push({ x: last.x, y: last.y - 34, panel: 1, text: '+175', color: '#37d67a', life: 1.2, maxLife: 1.25 });
  } else if (name === 'hint') {
    stage(3, 3, {
      timeLeft: 82, elapsed: 53, score: 1180, streak: 0, bestStreak: 3,
      mistakes: 2, clicks: 5, lives: 3, hintsLeft: 2, hintsUsed: 1,
      message: 'Hint: look inside the pulsing ring (-150 pts). 2 hints left.',
      messageKind: 'info',
    });
    const target = game.diffs.find((d) => !d.found);
    game.hintPulse = { x: target.x + 38, y: target.y - 30, t: 0.55, life: 3.2 };
    game.floaters.push({ x: 470, y: 150, panel: 0, text: '-5s ✗', color: '#ff5d5d', life: 1.1, maxLife: 1.25 });
  } else if (name === 'nearly') {
    stage(6, 9, {
      timeLeft: 31, elapsed: 89, score: 3425, streak: 6, bestStreak: 6,
      mistakes: 1, clicks: 10, lives: 4, hintsLeft: 0, hintsUsed: 2,
      message: 'Found it: a fish changed colour! Only 2 to go · streak x6',
      messageKind: 'good',
    });
    const last = game.diffs[8];
    burst(last.x, last.y, 0, '#37d67a');
    game.floaters.push({ x: last.x, y: last.y - 34, panel: 0, text: '+225', color: '#37d67a', life: 1.2, maxLife: 1.25 });
  } else if (name === 'clear') {
    stage(5, 10, {
      timeLeft: 38, elapsed: 87, score: 3980, totalScore: 3980, streak: 7,
      bestStreak: 8, mistakes: 1, clicks: 11, lives: 4, hintsLeft: 1,
      hintsUsed: 1, starsEarned: 3, timeBonus: 380, screen: 'win',
      message: 'Scene clear! All 10 differences found.',
      messageKind: 'good',
    });
  } else if (name === 'menu') {
    startScene(0, false);
    game.progress.unlocked = 8;
    game.progress.stars = [3, 3, 2, 3, 2, 2, 1, 0];
    game.progress.bestTotal = 12480;
    game.screen = 'menu';
    game.frozen = true;
  }
}
