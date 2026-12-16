# 🏮 Lantern Ledger — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/akbar9696/lantern-ledger-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/akbar9696/lantern-ledger-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference picture book built for the
[make.fun "best spot the difference game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Two near-identical paintings hang side by side. The copy quietly disagrees
with the original in exactly **7 places** — click each disagreement before
the ledger closes.

## The four paintings

1. **Harbour Dawn** — a striped sail, a lighthouse pennant, an extra gull…
2. **Night Market** — paper lanterns, bun-stall signage, a cat's tail curl…
3. **Alpine Cabin** — chimney smoke, an owl's eyelids, a snowman's scarf…
4. **Coral Reef** — a turtle's missing spot, a shrinking coral, popped bubbles…

Every scene is painted from scratch in code (`game/src/scenes.js`): each
painter receives the set of changed difference ids, so the twin pictures
differ at the declared hotspots and nowhere else.

## How to play

- **Mouse / touch:** click either painting where they disagree.
- **Keyboard:** arrow keys or WASD steer the brass crosshair (mirrored on
  both paintings), Enter/Space guesses, Shift for fine steps.
- **H** hint (3 per painting, pulsing ring, −50) · **L** magnifying loupe ·
  **P** pause · **M** mute · **R** restart · **1–4** jump to a painting.
- Streaks pay bonus points; wrong guesses cost 25. Found differences get a
  brass ring and a green tick on both paintings, and the big counter up top
  always shows how many are still hiding.

## Run it

Static files, no build step, no network: serve `game/` with any static
server and open `index.html`, or just open the file in a desktop browser.

The make.fun entrypoint is `main.ts` (Node 22+): it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library.

## Layout

- `game/index.html` — the page shell
- `game/src/main.js` — game state, input, HUD, loupe, screenshot staging
- `game/src/scenes.js` — the four scene painters and their 28 differences
- `game/src/paint.js` — shared canvas painting vocabulary
- `game/src/sound.js` — generated WebAudio chimes (no audio files)
- `screenshots/` — 4 captures, one per painting, mid-game
- `vendor/makefun-game.ts` — the kit's library, unchanged

MIT licensed. Original art, names, and code — no borrowed assets.
