// The rack: dealing nine letter tiles the player can actually use.
// Tiles are drawn by letter weight from the letters still alive, with
// at least three vowels guaranteed while any vowel lives, so a round
// is never dead on arrival.

import { LETTER_WEIGHT, RACK, VOWELS } from './config.js';
import { nextInt, shuffled } from './random.js';

/** Pick one letter from `alive` (a Set) by LETTER_WEIGHT. */
function pickWeighted(next, alive) {
  let total = 0;
  for (const l of alive) total += LETTER_WEIGHT[l] || 1;
  let roll = next() * total;
  for (const l of alive) {
    roll -= LETTER_WEIGHT[l] || 1;
    if (roll <= 0) return l;
  }
  return [...alive][0];
}

/**
 * Deal a fresh rack of RACK.tiles letters from the alive set.
 * Guarantees three vowels when at least one vowel is alive.
 */
export function dealRack(next, alive) {
  const tiles = [];
  const vowelsAlive = [...alive].filter((l) => VOWELS.has(l));
  const consonantsAlive = [...alive].filter((l) => !VOWELS.has(l));
  const vowelCount = vowelsAlive.length > 0 ? 3 : 0;
  for (let i = 0; i < vowelCount; i += 1) {
    tiles.push(pickWeighted(next, new Set(vowelsAlive)));
  }
  while (tiles.length < RACK.tiles) {
    tiles.push(pickWeighted(next, alive));
  }
  return shuffled(next, tiles);
}

/** Replace the tiles at `usedIndexes` with fresh draws from alive,
 *  then rebalance the rack to three or four vowels (while both kinds
 *  live), so a refill can never leave the player with nothing to
 *  spell — neither all vowels nor none. */
export function refillTiles(next, tiles, usedIndexes, alive) {
  const out = tiles.slice();
  for (const i of usedIndexes) {
    out[i] = alive.size > 0 ? pickWeighted(next, alive) : out[i];
  }
  const vowelsAlive = [...alive].filter((l) => VOWELS.has(l));
  const consonantsAlive = [...alive].filter((l) => !VOWELS.has(l));
  let vowels = out.filter((l) => VOWELS.has(l)).length;
  for (let i = 0; i < out.length && vowels < 3 && vowelsAlive.length > 0; i += 1) {
    if (!VOWELS.has(out[i])) {
      out[i] = pickWeighted(next, new Set(vowelsAlive));
      vowels += 1;
    }
  }
  for (let i = 0; i < out.length && vowels > 4 && consonantsAlive.length > 0; i += 1) {
    if (VOWELS.has(out[i])) {
      out[i] = pickWeighted(next, new Set(consonantsAlive));
      vowels -= 1;
    }
  }
  return out;
}

/** The x position of tile `i`'s left edge, centred as one row. */
export function tileX(i) {
  const total = RACK.tiles * RACK.tileW + (RACK.tiles - 1) * RACK.gap;
  return (960 - total) / 2 + i * (RACK.tileW + RACK.gap);
}
