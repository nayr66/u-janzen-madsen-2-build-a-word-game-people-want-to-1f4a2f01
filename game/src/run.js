// The run: all game state and rules in one place, no drawing and no
// input. A run is rounds of sixty seconds; every accepted word spends
// one fuse from each letter it uses, and a letter at zero fuses is
// dead for the rest of the run. Reach the round target to advance.

import {
  ALPHABET, FUSE_MAX, HINT_COST, LETTER_VALUE, LONG_WORD_BONUS,
  LONG_WORD_LENGTH, MIN_WORD, ROUND_SECONDS, roundTarget,
} from './config.js';
import { findWord, isWord } from './dictionary.js';
import { dealRack, refillTiles } from './rack.js';
import { makeRandom, shuffled } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A fresh run: full fuses, round one, empty history. */
export function newRun(seed) {
  const next = makeRandom(seed);
  const fuses = {};
  for (const l of ALPHABET) fuses[l] = FUSE_MAX;
  const run = {
    next,
    fuses,
    tiles: [],
    picked: [], // rack indexes in the order the player picked them
    score: 0,
    roundScore: 0,
    round: 1,
    timeLeft: ROUND_SECONDS,
    history: [], // { word, points } newest first
    bestWord: null,
    message: null, // { text, kind: 'good'|'bad'|'info', until }
    popup: null, // { word, points, at }
    deadFlash: null, // letter that just died, for the banner
    hint: null,
    screen: SCREEN_TITLE,
    overReason: null,
    elapsed: 0,
  };
  run.tiles = dealRack(next, aliveLetters(run));
  return run;
}

/** Letters with at least one fuse left. */
export function aliveLetters(run) {
  return new Set(ALPHABET.filter((l) => run.fuses[l] > 0));
}

/** The word currently picked from the rack. */
export function currentWord(run) {
  return run.picked.map((i) => run.tiles[i]).join('');
}

/** What a word would score right now (before it is accepted). */
export function wordScore(word) {
  let sum = 0;
  for (const ch of word) sum += LETTER_VALUE[ch] || 1;
  const scaled = Math.round(sum * (1 + 0.3 * Math.max(0, word.length - MIN_WORD)));
  return scaled + (word.length >= LONG_WORD_LENGTH ? LONG_WORD_BONUS : 0);
}

function say(run, text, kind) {
  run.message = { text, kind, until: run.elapsed + 2.2 };
}

/** Start (or restart) the run from the title or game-over screen. */
export function startRun(run) {
  const fresh = newRun(Math.floor(Math.random() * 1e9));
  Object.assign(run, fresh, { screen: SCREEN_PLAY });
  say(run, `Round 1 — reach ${roundTarget(1)} points`, 'info');
}

/**
 * Try to submit the picked word. Returns a result object describing
 * what happened so the caller can play sounds and announce it:
 * { ok, reason, points, died: [letters that just died] }.
 */
export function submitWord(run) {
  const word = currentWord(run);
  if (word.length < MIN_WORD) {
    say(run, `Words need at least ${MIN_WORD} letters`, 'bad');
    return { ok: false, reason: 'short' };
  }
  const deadUsed = [...new Set(word.split(''))].filter((l) => run.fuses[l] <= 0);
  if (deadUsed.length > 0) {
    say(run, `${deadUsed.join(', ')} is dead — it cannot be used`, 'bad');
    return { ok: false, reason: 'dead' };
  }
  if (!isWord(word)) {
    say(run, `${word} is not in the dictionary`, 'bad');
    return { ok: false, reason: 'notaword' };
  }
  const points = wordScore(word);
  const died = [];
  for (const ch of word) {
    run.fuses[ch] -= 1;
    if (run.fuses[ch] === 0) died.push(ch);
  }
  run.score += points;
  run.roundScore += points;
  run.history.unshift({ word, points });
  if (!run.bestWord || points > run.bestWord.points) {
    run.bestWord = { word, points };
  }
  run.popup = { word, points, at: run.elapsed };
  run.tiles = refillTiles(run.next, run.tiles, run.picked, aliveLetters(run));
  run.picked = [];
  run.hint = null;
  if (died.length > 0) {
    run.deadFlash = died[died.length - 1];
    say(run, `${died.join(', ')} just died — gone for this run`, 'bad');
  } else {
    say(run, `+${points}  ${word}`, 'good');
  }
  return { ok: true, points, died };
}

/** Pick or unpick rack tile `i` (clicking a picked tile unpicks it). */
export function toggleTile(run, i) {
  if (run.screen !== SCREEN_PLAY) return;
  const at = run.picked.indexOf(i);
  if (at >= 0) run.picked.splice(at, 1);
  else run.picked.push(i);
  run.hint = null;
}

/** Pick the first unpicked tile showing `letter` (keyboard typing). */
export function typeLetter(run, letter) {
  if (run.screen !== SCREEN_PLAY) return false;
  for (let i = 0; i < run.tiles.length; i += 1) {
    if (run.tiles[i] === letter && !run.picked.includes(i)) {
      run.picked.push(i);
      run.hint = null;
      return true;
    }
  }
  return false;
}

/** Remove the last picked tile (Backspace). */
export function unpickLast(run) {
  run.picked.pop();
}

/** Clear the whole pick (Escape / Clear button). */
export function clearPick(run) {
  run.picked = [];
  run.hint = null;
}

/** Shuffle the rack order (S key / Shuffle button). When no word can
 *  be built from the rack at all, shuffle deals a fresh rack instead,
 *  so the player is never stuck watching the clock. */
export function shuffleRack(run) {
  const usable = run.tiles.filter((l) => run.fuses[l] > 0);
  if (!findWord(usable)) {
    run.tiles = dealRack(run.next, aliveLetters(run));
    run.picked = [];
    say(run, 'No word was possible — fresh rack dealt', 'info');
    return;
  }
  const order = shuffled(run.next, run.tiles.map((_, i) => i));
  run.tiles = order.map((i) => run.tiles[i]);
  run.picked = run.picked.map((i) => order.indexOf(i));
}

/** Buy a hint: the longest word still buildable, for HINT_COST points. */
export function buyHint(run) {
  if (run.screen !== SCREEN_PLAY) return;
  const usable = run.tiles.filter((l) => run.fuses[l] > 0);
  const word = findWord(usable);
  if (!word) {
    say(run, 'No word can be built — shuffle or wait for the round', 'bad');
    return;
  }
  run.score = Math.max(0, run.score - HINT_COST);
  run.roundScore = Math.max(0, run.roundScore - HINT_COST);
  run.hint = word;
  say(run, `Hint: try ${word} (−${HINT_COST})`, 'info');
}

/** Advance the clock; ends the round (and maybe the run) at zero. */
export function tick(run, dt) {
  run.elapsed += dt;
  if (run.screen !== SCREEN_PLAY) return;
  run.timeLeft -= dt;
  if (run.timeLeft > 0) return;
  const target = roundTarget(run.round);
  if (run.roundScore >= target) {
    run.round += 1;
    run.roundScore = 0;
    run.timeLeft = ROUND_SECONDS;
    run.tiles = dealRack(run.next, aliveLetters(run));
    run.picked = [];
    run.hint = null;
    say(run, `Round ${run.round} — reach ${roundTarget(run.round)} points`, 'info');
  } else {
    run.screen = SCREEN_OVER;
    run.overReason = `Round ${run.round} target missed: ${run.roundScore} of ${target}`;
  }
}
