// Shared layout and scoring numbers for Look Twice! Twin-Scene Hunt.
// The stage is a fixed 1280x720 logical canvas; CSS scales it to the window
// and input.js maps pointer positions back into these coordinates.

export const STAGE_W = 1280;
export const STAGE_H = 720;

// The two pictures. They are the same size so a difference sits at the same
// local coordinates in both, which is what makes marking either side fair.
export const PANEL_W = 616;
export const PANEL_H = 512;
export const PANEL_Y = 104;
export const PANEL_LEFT_X = 16;
export const PANEL_RIGHT_X = 648;

// A click within this many logical pixels of a difference centre counts.
export const CLICK_RADIUS = 36;

export const START_LIVES = 5;      // hearts; a wrong click costs one
export const WRONG_TIME_COST = 5;  // seconds docked per wrong click
export const FIND_TIME_BONUS = 2;  // seconds handed back per find
export const HINT_SCORE_COST = 150;
export const BASE_FIND_SCORE = 100;
export const STREAK_STEP = 25;     // extra points per streak step, capped below
export const STREAK_CAP = 8;
export const TIME_BONUS_PER_SECOND = 10;

export const COLORS = {
  ink: '#221a33',
  paper: '#fff7e8',
  gold: '#ffb703',
  teal: '#2ec4b6',
  coral: '#ff5d5d',
  violet: '#6c4bd8',
  hudBg: '#1d1533',
  hudPanel: '#2a1f4d',
  hudLine: '#4a3a7d',
  good: '#37d67a',
  bad: '#ff5d5d',
};

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return m + ':' + String(rest).padStart(2, '0');
}
