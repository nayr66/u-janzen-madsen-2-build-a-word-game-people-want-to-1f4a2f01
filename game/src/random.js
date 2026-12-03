// A tiny seeded random source (mulberry32). One seed, one stream: the
// same seed always deals the same racks, which is what makes the
// screenshot scenes in shots.js reproducible frame for frame.

export function makeRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [0, n) from the seeded stream. */
export function nextInt(next, n) {
  return Math.floor(next() * n);
}

/** Shuffle a copy of `items` with the seeded stream (Fisher-Yates). */
export function shuffled(next, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = nextInt(next, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
