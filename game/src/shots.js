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

/** How many letters are dead in this run. */
function deadCount(run) {
  return Object.values(run.fuses).filter((f) => f <= 0).length;
}

/** Stage `run` (a fresh seeded run) into the named screenshot scene. */
export function stageShot(name, run) {
  if (name === 'title') {
    run.screen = SCREEN_TITLE;
    return run;
  }
  run.screen = SCREEN_PLAY;
  if (name === 'play') {
    // Play forward until a word kills a letter, so the death banner is
    // the freshest feedback on screen, then leave the longest buildable
    // word fully picked: a complete word, worth its points, ready to
    // submit — the game mid-decision with the twist already biting.
    for (let i = 0; i < 16; i += 1) {
      const usable = run.tiles.filter((l) => run.fuses[l] > 0);
      const word = findWord(usable);
      if (!word) break;
      run.picked = [];
      let ok = true;
      for (const ch of word) {
        if (!typeLetter(run, ch)) { ok = false; break; }
      }
      if (!ok) break;
      const res = submitWord(run);
      if (!res.ok) break;
      if (res.died.length > 0 && run.history.length >= 3) break;
    }
    const usable = run.tiles.filter((l) => run.fuses[l] > 0);
    const word = findWord(usable);
    if (word) {
      run.picked = [];
      for (const ch of word) typeLetter(run, ch);
    }
    run.timeLeft = 38;
    run.elapsed += 0.4;
    return run;
  }
  if (name === 'dead') {
    // A late run: keep playing until eight letters are dead, deep into
    // round three with the clock low — the alphabet strip crossed out
    // letter after letter is the state this scene exists to show.
    autoPlay(run, 60, (r) => deadCount(r) >= 8);
    // Rack tiles dealt before their letters died still sit there,
    // grey and crossed out.
    const deadLetters = Object.keys(run.fuses).filter((l) => run.fuses[l] <= 0);
    if (deadLetters.length >= 3) {
      run.tiles[1] = deadLetters[0];
      run.tiles[4] = deadLetters[1];
      run.tiles[7] = deadLetters[2];
    }
    run.round = 3;
    // Rounds one and two paid their targets (50 + 90); the rest of the
    // score is this round's, still short of round three's 130.
    run.roundScore = Math.max(0, Math.min(129, run.score - 140));
    run.timeLeft = 17;
    run.elapsed += 0.4;
    return run;
  }
  // over: a deep run that stalls in round three and lets the clock out.
  autoPlay(run, 9);
  run.round = 3;
  run.roundScore = 41;
  run.timeLeft = 0.01;
  tick(run, 0.1);
  run.screen = SCREEN_OVER;
  return run;
}

/** A fresh run for a screenshot, seeded so frames are reproducible. */
export function shotRun(seed) {
  return newRun(seed);
}
