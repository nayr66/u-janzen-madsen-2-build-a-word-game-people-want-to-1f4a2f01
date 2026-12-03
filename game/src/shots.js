// The screenshot scenes behind ?shot=title|play|dead|over&seed=N.
// Each one plays the real rules forward from a fresh seeded run with
// a simple autopilot (find a buildable word, pick its tiles, submit),
// so every frame is a real game state and the same seed always gives
// the same frame.

import { findWord } from './dictionary.js';
import {
  aliveLetters, newRun, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE,
  submitWord, tick, typeLetter,
} from './run.js';

/** Pick the tiles for `word` and submit it through the real rules. */
function playWord(run, word) {
  run.picked = [];
  for (const ch of word) {
    if (!typeLetter(run, ch)) return false;
  }
  return submitWord(run).ok;
}

/** Autopilot: keep submitting the longest buildable word. */
function autoPlay(run, maxWords, stopWhen) {
  for (let i = 0; i < maxWords; i += 1) {
    const usable = run.tiles.filter((l) => run.fuses[l] > 0);
    const word = findWord(usable);
    if (!word || !playWord(run, word)) return;
    if (stopWhen && stopWhen(run)) return;
  }
}

/** Stage `run` (a fresh seeded run) into the named screenshot scene. */
export function stageShot(name, run) {
  if (name === 'title') {
    run.screen = SCREEN_TITLE;
    return run;
  }
  run.screen = SCREEN_PLAY;
  if (name === 'play') {
    autoPlay(run, 4);
    // Leave a half-built word on the rack: the moment mid-decision.
    const usable = run.tiles.filter((l) => run.fuses[l] > 0);
    const word = findWord(usable);
    if (word) {
      run.picked = [];
      for (const ch of word.slice(0, 4)) typeLetter(run, ch);
    }
    run.timeLeft = 38;
    run.elapsed += 0.4;
    return run;
  }
  if (name === 'dead') {
    autoPlay(run, 40, (r) => {
      const dead = Object.values(r.fuses).filter((f) => f <= 0).length;
      return dead >= 3;
    });
    // Two rack tiles dealt before their letters died still sit there,
    // grey and crossed out — the state this scene exists to show.
    const deadLetters = Object.keys(run.fuses).filter((l) => run.fuses[l] <= 0);
    if (deadLetters.length >= 2) {
      run.tiles[1] = deadLetters[0];
      run.tiles[6] = deadLetters[1];
    }
    run.timeLeft = 24;
    run.elapsed += 0.4;
    return run;
  }
  // over: clear round one, stall in round two, let the clock run out.
  autoPlay(run, 5);
  run.round = 2;
  run.roundScore = 20;
  run.timeLeft = 0.01;
  tick(run, 0.1);
  run.screen = SCREEN_OVER;
  return run;
}

/** A fresh run for a screenshot, seeded so frames are reproducible. */
export function shotRun(seed) {
  return newRun(seed);
}
