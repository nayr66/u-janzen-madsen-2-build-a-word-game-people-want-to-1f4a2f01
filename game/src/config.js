// Dead Letters — every constant the game runs on: the field, the fuses,
// the round targets, the letter values and the colours. No rules live
// here, only numbers the other files read.

export const FIELD = { width: 960, height: 540 };

// The rack: nine tiles in one row, big enough to read at thumbnail size.
export const RACK = { tiles: 9, tileW: 84, tileH: 96, gap: 10, y: 356 };

// The twist in one number: every letter of the alphabet can be spent
// this many times in a whole run, then it is dead until the run ends.
export const FUSE_MAX = 3;

// Rounds: sixty seconds each, and the score target climbs every round.
export const ROUND_SECONDS = 60;
export const roundTarget = (round) => 50 + 40 * (round - 1);

// A word needs at least this many letters; longer words pay a bonus.
export const MIN_WORD = 3;
export const LONG_WORD_BONUS = 25;
export const LONG_WORD_LENGTH = 6;

// Letter values: common letters are cheap, rare ones pay for their risk.
export const LETTER_VALUE = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5,
  L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4,
  W: 4, X: 8, Y: 4, Z: 10,
};

// How often each letter is dealt into the rack (common letters more).
export const LETTER_WEIGHT = {
  A: 9, B: 2, C: 3, D: 4, E: 12, F: 2, G: 3, H: 3, I: 8, J: 1, K: 2,
  L: 5, M: 3, N: 7, O: 8, P: 3, Q: 1, R: 7, S: 6, T: 8, U: 4, V: 1,
  W: 2, X: 1, Y: 3, Z: 1,
};

export const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// The hint button costs points, so it is a decision, not a crutch.
export const HINT_COST = 15;

export const COLORS = {
  bg: '#101319',
  panel: '#1a1f2a',
  panelEdge: '#2c3446',
  tile: '#f2e7c9',
  tileEdge: '#c9b98a',
  tileInk: '#23202a',
  tileUsed: '#8f8672',
  tileDead: '#3a3f4c',
  deadInk: '#6b7284',
  deadX: '#e5484d',
  ink: '#eef1f8',
  dim: '#9aa5bd',
  accent: '#ffb454',
  good: '#57d977',
  bad: '#e5484d',
  fuseFull: '#57d977',
  fuseMid: '#ffb454',
  fuseLow: '#e5484d',
  fuseEmpty: '#454c5e',
  bar: '#3d8bff',
  barLow: '#e5484d',
};
