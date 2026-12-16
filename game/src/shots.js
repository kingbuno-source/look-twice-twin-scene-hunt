// Screenshot staging: ?shot=cover|hint|nearly|scenes freezes a real,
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
    // Hardest scene, 7 of 12 ringed and numbered, 5 still hiding.
    stage(7, 7, {
      timeLeft: 47, elapsed: 68, score: 3150, streak: 5, bestStreak: 5,
      mistakes: 1, clicks: 8, lives: 4, hintsLeft: 1, hintsUsed: 1,
      message: 'Found it: the map stall awning turned teal! 5 to go · streak x5',
      messageKind: 'good',
    });
    const last = game.diffs[6];
    burst(last.x, last.y, 1, '#37d67a');
    game.floaters.push({ x: last.x - 62, y: last.y - 40, panel: 1, text: '+200', color: '#37d67a', life: 1.2, maxLife: 1.25 });
  } else if (name === 'hint') {
    // Hint pulse AND the 1.9x magnifier over the dense harbour side,
    // staged positive: 3 found, 1 miss, streak alive.
    stage(3, 6, {
      timeLeft: 82, elapsed: 53, score: 2050, streak: 3, bestStreak: 4,
      mistakes: 1, clicks: 7, lives: 4, hintsLeft: 2, hintsUsed: 1,
      message: 'Hint ring up top + magnifier 1.9x on the boats (-150 pts).',
      messageKind: 'info',
    });
    const target = game.diffs.find((d) => !d.found);
    game.hintPulse = { x: target.x + 38, y: target.y - 30, t: 0.55, life: 3.2 };
    // Lens over the right panel's boats/houses (dense, labelled area);
    // mouse is in stage coords: right panel x 648 + local, panel y 104 + local.
    game.magnifier = true;
    game.mouse = { x: 648 + 400, y: 104 + 360, panel: 1 };
  } else if (name === 'nearly') {
    stage(6, 9, {
      timeLeft: 31, elapsed: 89, score: 3425, streak: 6, bestStreak: 6,
      mistakes: 1, clicks: 10, lives: 4, hintsLeft: 0, hintsUsed: 2,
      message: 'Found it: a fish changed colour! Only 2 to go · streak x6',
      messageKind: 'good',
    });
    const last = game.diffs[8];
    burst(last.x, last.y, 0, '#37d67a');
    game.floaters.push({ x: 196, y: 362, panel: 0, text: '+225', color: '#37d67a', life: 1.2, maxLife: 1.25 });
  } else if (name === 'clear') {
    stage(5, 10, {
      timeLeft: 38, elapsed: 87, score: 3980, totalScore: 3980, streak: 7,
      bestStreak: 8, mistakes: 1, clicks: 11, lives: 4, hintsLeft: 1,
      hintsUsed: 1, starsEarned: 3, timeBonus: 380, screen: 'win',
      message: 'Scene clear! All 10 differences found.',
      messageKind: 'good',
    });
  } else if (name === 'menu' || name === 'scenes') {
    // Breadth proof: 8 cards, stars earned, finale still locked.
    startScene(6, false);
    game.progress.unlocked = 7;
    game.progress.stars = [3, 3, 2, 3, 2, 3, 2, 0];
    game.progress.bestTotal = 12480;
    game.score = 3425;
    game.streak = 6;
    game.bestStreak = 6;
    game.mistakes = 1;
    game.clicks = 8;
    game.lives = 4;
    game.hintsLeft = 1;
    game.timeLeft = 74;
    game.message = 'Pick a scene: 5 to 12 differences, earn up to 3 stars each.';
    game.messageKind = 'info';
    // Ring a few diffs behind the menu so the frame stays alive.
    markFound(7);
    game.screen = 'menu';
    game.frozen = true;
  }
}
