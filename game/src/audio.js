// Sound: four tiny WebAudio blips, made on the spot — no audio files.
// A rising pair for an accepted word, a low buzz for a rejection, a
// soft tick for picking a tile, and a falling tone when a letter dies.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.08) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur);
}

/** Play the sound for a game event: 'pick' | 'submit-ok' | 'submit-bad' | 'dead'. */
export function playSound(event) {
  try {
    if (event === 'pick') tone(660, 0, 0.06, 'triangle', 0.05);
    else if (event === 'submit-ok') { tone(523, 0, 0.1); tone(784, 0.08, 0.14); }
    else if (event === 'submit-bad') tone(140, 0, 0.18, 'sawtooth', 0.06);
    else if (event === 'dead') { tone(392, 0, 0.16); tone(262, 0.14, 0.3); }
  } catch {
    // No audio available (autoplay policy, headless): the game plays on.
  }
}
