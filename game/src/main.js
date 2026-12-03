// Dead Letters — boot and main loop. Sizes the canvas to the window
// (the game itself is always 960x540), runs the clock, draws every
// frame, and keeps the screen-reader status line honest. With
// ?shot=<scene>&seed=<n> it stages one deterministic frame instead,
// which is how the entry's screenshots are taken.

import { playSound } from './audio.js';
import { FIELD } from './config.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { currentWord, newRun, tick } from './run.js';
import { shotRun, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${FIELD.width * scale}px`;
  canvas.style.height = `${FIELD.height * scale}px`;
  canvas.style.left = `${(window.innerWidth - FIELD.width * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - FIELD.height * scale) / 2}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

if (shot) {
  const seed = Number(params.get('seed') || 1);
  const run = stageShot(shot, shotRun(seed));
  draw(ctx, run);
  status.textContent = `Dead Letters screenshot scene: ${shot}`;
} else {
  const run = newRun(Math.floor(Math.random() * 1e9));
  attachInput(canvas, run, playSound);
  let last = performance.now();
  let lastStatus = '';
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    tick(run, dt);
    draw(ctx, run);
    const word = currentWord(run);
    const line = run.screen === 'play'
      ? `Score ${run.score}, round ${run.round}, ${Math.max(0, Math.ceil(run.timeLeft))} seconds left${word ? `, current word ${word}` : ''}`
      : run.screen === 'over'
        ? `Game over. Final score ${run.score}.`
        : 'Dead Letters. Press Enter to start.';
    if (line !== lastStatus) {
      status.textContent = line;
      lastStatus = line;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
