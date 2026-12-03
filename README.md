# Dead Letters — u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nayr66/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nayr66/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game where the alphabet is a depleting resource. Every letter
has only three fuses for the whole run: each word you play burns one
fuse from every letter in it, and a letter at zero fuses is dead —
crossed out on the strip, unusable on the rack — for the rest of the
run. Build words of 3+ letters from nine tiles against a 60-second
round clock and a climbing score target, and decide which letters
you can afford to spend.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). Type letters or tap tiles to build a word,
Enter submits, Backspace undoes, S shuffles, H buys a hint for 15
points. Reach the round target before the clock ends to advance;
miss it and the run is over, with the final score on screen.

## Layout

- `game/src/config.js` — field, fuses, round targets, letter values.
- `game/src/dictionary.js` — the accepted words and word lookups.
- `game/src/rack.js` — dealing and refilling the nine tiles.
- `game/src/run.js` — the rules: fuses, scoring, rounds, game over.
- `game/src/render.js` — tiles, fuse strip, HUD and the three screens.
- `game/src/input.js` — keyboard and pointer.
- `game/src/audio.js` — WebAudio blips, no audio files.
- `game/src/shots.js` — the deterministic screenshot scenes.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes the dossier with the vendored make.fun library.
- `screenshots/` — four real frames: mid-round cover, title with the
  rules, dead letters on the rack, and game over with the final score.
