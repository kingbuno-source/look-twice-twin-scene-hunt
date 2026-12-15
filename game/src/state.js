// Game state and rules: starting a scene, marking a difference, wrong
// clicks, hints, the clock, stars and winning or losing. Rendering reads
// this state; input and the shot-staging hooks drive it.

import { SCENES } from './scenes.js';
import { buildPair } from './differences.js';
import { loadProgress, saveProgress } from './storage.js';
import {
  START_LIVES, WRONG_TIME_COST, FIND_TIME_BONUS, HINT_SCORE_COST,
  BASE_FIND_SCORE, STREAK_STEP, STREAK_CAP, TIME_BONUS_PER_SECOND,
} from './config.js';
import * as audio from './audio.js';

export const game = {
  screen: 'menu', // menu | play | paused | win | lose
  sceneIndex: 0,
  scene: SCENES[0],
  left: [],
  right: [],
  diffs: [],
  timeLeft: 0,
  timeTotal: 0,
  elapsed: 0,
  score: 0,
  totalScore: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  clicks: 0,
  lives: START_LIVES,
  hintsLeft: 0,
  hintsUsed: 0,
  message: 'Pick a scene and start hunting!',
  messageKind: 'info',
  floaters: [],   // rising score / penalty text
  particles: [],  // burst sparks on a find
  hintPulse: null, // { x, y, t } region hint, panel-local coords
  shake: 0,
  magnifier: false,
  mouse: { x: -100, y: -100, panel: -1 },
  starsEarned: 0,
  timeBonus: 0,
  lastTickSecond: -1,
  progress: loadProgress(SCENES.length),
  buttons: [], // clickable rects rebuilt every frame by the renderers
};

audio.setMuted(!game.progress.sound);

export function foundCount() {
  return game.diffs.filter((d) => d.found).length;
}

export function remainingCount() {
  return game.diffs.length - foundCount();
}

export function accuracy() {
  if (game.clicks === 0) return 100;
  return Math.round((foundCount() / game.clicks) * 100);
}

function say(text, kind) {
  game.message = text;
  game.messageKind = kind || 'info';
  const status = document.getElementById('status');
  if (status) status.textContent = text;
}

export function startScene(index, keepTotal) {
  game.sceneIndex = index;
  game.scene = SCENES[index];
  const pair = buildPair(game.scene);
  game.left = pair.left;
  game.right = pair.right;
  game.diffs = pair.diffs;
  game.timeLeft = game.scene.time;
  game.timeTotal = game.scene.time;
  game.elapsed = 0;
  game.score = 0;
  if (!keepTotal) game.totalScore = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.mistakes = 0;
  game.clicks = 0;
  game.lives = START_LIVES;
  game.hintsLeft = game.scene.hints;
  game.hintsUsed = 0;
  game.floaters = [];
  game.particles = [];
  game.hintPulse = null;
  game.shake = 0;
  game.starsEarned = 0;
  game.timeBonus = 0;
  game.lastTickSecond = -1;
  game.screen = 'play';
  say('Scene ' + (index + 1) + ': ' + game.scene.name + ' — find ' + game.diffs.length + ' differences!', 'info');
}

export function burst(x, y, panel, color) {
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const speed = 55 + (i % 5) * 22;
    game.particles.push({
      x, y, panel,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 34,
      life: 0.65, maxLife: 0.65,
      color: i % 3 ? color : '#ffd166',
      r: 2.5 + (i % 3),
    });
  }
}

function floater(x, y, panel, text, color) {
  game.floaters.push({ x, y, panel, text, color, life: 1.25, maxLife: 1.25 });
}

// Mark a point in panel-local coordinates. Returns 'found' | 'wrong' | 'again'.
export function markAt(localX, localY, panel) {
  if (game.screen !== 'play') return 'again';
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of game.diffs) {
    const dx = diff.x - localX;
    const dy = diff.y - localY;
    const dist = Math.hypot(dx, dy);
    if (dist < nearestDist) { nearestDist = dist; nearest = diff; }
  }
  if (nearest && nearestDist <= nearest.r && nearest.found) {
    say('Already marked — ' + remainingCount() + ' still hiding.', 'info');
    return 'again';
  }
  game.clicks++;
  if (nearest && nearestDist <= nearest.r) {
    nearest.found = true;
    nearest.pop = 0.0001;
    game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const gained = BASE_FIND_SCORE + Math.min(game.streak - 1, STREAK_CAP) * STREAK_STEP;
    game.score += gained;
    game.timeLeft = Math.min(game.timeTotal, game.timeLeft + FIND_TIME_BONUS);
    burst(nearest.x, nearest.y, panel, '#37d67a');
    floater(nearest.x, nearest.y - 30, panel, '+' + gained, '#37d67a');
    audio.playFind(game.streak);
    if (remainingCount() === 0) {
      winScene();
    } else {
      say('Found it: ' + nearest.what + '! ' + remainingCount() + ' to go · streak x' + game.streak, 'good');
    }
    return 'found';
  }
  // Wrong click: time, a heart and the streak all pay for it.
  game.mistakes++;
  game.streak = 0;
  game.lives--;
  game.timeLeft = Math.max(0, game.timeLeft - WRONG_TIME_COST);
  game.shake = 0.32;
  floater(localX, localY - 18, panel, '-' + WRONG_TIME_COST + 's ✗', '#ff5d5d');
  burst(localX, localY, panel, '#ff5d5d');
  audio.playWrong();
  if (game.lives <= 0) {
    loseScene('Out of hearts! The last ' + remainingCount() + ' differences stay hidden… this time.');
  } else if (game.timeLeft <= 0) {
    loseScene('Time! ' + remainingCount() + ' differences were still hiding.');
  } else {
    say('Not there — minus ' + WRONG_TIME_COST + ' seconds and a heart. ' + remainingCount() + ' still hiding.', 'bad');
  }
  return 'wrong';
}

export function useHint() {
  if (game.screen !== 'play') return false;
  if (game.hintsLeft <= 0) {
    say('No hints left in this scene — trust your eyes!', 'bad');
    return false;
  }
  const unfound = game.diffs.filter((d) => !d.found);
  if (!unfound.length) return false;
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  game.hintsLeft--;
  game.hintsUsed++;
  game.score = Math.max(0, game.score - HINT_SCORE_COST);
  // The pulse rings a neighbourhood, never the exact spot: the hunt stays yours.
  const angle = Math.random() * Math.PI * 2;
  game.hintPulse = {
    x: target.x + Math.cos(angle) * 42,
    y: target.y + Math.sin(angle) * 42,
    t: 0,
    life: 3.2,
  };
  audio.playHint();
  say('Hint: look inside the pulsing ring (-' + HINT_SCORE_COST + ' pts). ' + game.hintsLeft + ' hints left.', 'info');
  return true;
}

function starsForWin() {
  let stars = 1;
  if (game.mistakes <= 2 && game.hintsUsed <= 1) stars++;
  if (game.mistakes === 0 && game.hintsUsed === 0 && game.elapsed <= game.scene.par) stars++;
  else if (game.mistakes <= 1 && game.timeLeft >= game.timeTotal * 0.35) stars = Math.max(stars, 2);
  return Math.min(3, stars);
}

export function winScene() {
  game.timeBonus = Math.round(game.timeLeft) * TIME_BONUS_PER_SECOND;
  game.score += game.timeBonus;
  game.totalScore += game.score;
  game.starsEarned = starsForWin();
  game.screen = 'win';
  const i = game.sceneIndex;
  game.progress.stars[i] = Math.max(game.progress.stars[i], game.starsEarned);
  game.progress.unlocked = Math.max(game.progress.unlocked, Math.min(SCENES.length, i + 2));
  game.progress.bestTotal = Math.max(game.progress.bestTotal, game.totalScore);
  saveProgress(game.progress);
  audio.playWin();
  say('Scene clear! All ' + game.diffs.length + ' differences found.', 'good');
}

export function loseScene(reason) {
  game.screen = 'lose';
  audio.playLose();
  say(reason, 'bad');
}

export function togglePause() {
  if (game.screen === 'play') {
    game.screen = 'paused';
    say('Paused — the clock is holding its breath.', 'info');
  } else if (game.screen === 'paused') {
    game.screen = 'play';
    say('Back to the hunt: ' + remainingCount() + ' differences remain.', 'info');
  }
}

export function toggleSound() {
  game.progress.sound = !game.progress.sound;
  audio.setMuted(!game.progress.sound);
  saveProgress(game.progress);
  say('Sound ' + (game.progress.sound ? 'on' : 'off') + '.', 'info');
}

// Advance timers and effects by dt seconds. Called every animation frame.
export function update(dt) {
  for (const diff of game.diffs) {
    if (diff.pop > 0 && diff.pop < 1) diff.pop = Math.min(1, diff.pop + dt * 2.6);
  }
  game.floaters = game.floaters.filter((f) => (f.life -= dt) > 0);
  for (const f of game.floaters) f.y -= dt * 34;
  game.particles = game.particles.filter((pt) => (pt.life -= dt) > 0);
  for (const pt of game.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 260 * dt;
  }
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt);
  if (game.hintPulse) {
    game.hintPulse.t += dt;
    if (game.hintPulse.t > game.hintPulse.life) game.hintPulse = null;
  }
  if (game.screen !== 'play') return;
  game.elapsed += dt;
  game.timeLeft -= dt;
  const whole = Math.ceil(game.timeLeft);
  if (whole <= 10 && whole > 0 && whole !== game.lastTickSecond) {
    game.lastTickSecond = whole;
    audio.playTick();
  }
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    loseScene('Time! ' + remainingCount() + ' differences were still hiding in ' + game.scene.name + '.');
  }
}
