// Input: keyboard and pointer, translated into run actions. Typing a
// letter picks the first matching tile; Enter submits; Backspace
// undoes; S shuffles; H buys a hint; R restarts after game over.

import { FIELD, RACK } from './config.js';
import { tileX } from './rack.js';
import { BUTTONS } from './render.js';
import {
  buyHint, clearPick, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE,
  shuffleRack, startRun, submitWord, toggleTile, typeLetter, unpickLast,
} from './run.js';

/** Wire keyboard + pointer events on `canvas` to the run. `onEvent`
 *  receives 'submit-ok' | 'submit-bad' | 'pick' | 'dead' for sounds. */
export function attachInput(canvas, run, onEvent) {
  window.addEventListener('keydown', (e) => {
    if (run.screen === SCREEN_TITLE && (e.key === 'Enter' || e.key === ' ')) {
      startRun(run);
      return;
    }
    if (run.screen === SCREEN_OVER && (e.key === 'r' || e.key === 'R' || e.key === 'Enter')) {
      startRun(run);
      return;
    }
    if (run.screen !== SCREEN_PLAY) return;
    if (e.key === 'Enter') {
      const r = submitWord(run);
      onEvent(r.ok ? (r.died.length > 0 ? 'dead' : 'submit-ok') : 'submit-bad');
    } else if (e.key === 'Backspace') {
      unpickLast(run);
    } else if (e.key === 'Escape') {
      clearPick(run);
    } else if (e.key === 's' || e.key === 'S') {
      shuffleRack(run);
    } else if (e.key === 'h' || e.key === 'H') {
      buyHint(run);
    } else if (/^[a-zA-Z]$/.test(e.key)) {
      if (typeLetter(run, e.key.toUpperCase())) onEvent('pick');
    }
    if (e.key === 'Backspace' || e.key === ' ') e.preventDefault();
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * FIELD.width;
    const y = ((e.clientY - rect.top) / rect.height) * FIELD.height;
    if (run.screen === SCREEN_TITLE || run.screen === SCREEN_OVER) {
      startRun(run);
      return;
    }
    for (const [name, b] of Object.entries(BUTTONS)) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (name === 'submit') {
          const r = submitWord(run);
          onEvent(r.ok ? (r.died.length > 0 ? 'dead' : 'submit-ok') : 'submit-bad');
        } else if (name === 'clear') clearPick(run);
        else if (name === 'shuffle') shuffleRack(run);
        else if (name === 'hint') buyHint(run);
        return;
      }
    }
    for (let i = 0; i < run.tiles.length; i += 1) {
      const tx = tileX(i);
      if (x >= tx && x <= tx + RACK.tileW && y >= RACK.y - 14 && y <= RACK.y + RACK.tileH) {
        toggleTile(run, i);
        onEvent('pick');
        return;
      }
    }
  });
}
