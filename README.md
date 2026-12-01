[![make.fun bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/gemarizkyu/best-arcade-game-20261201-2000-entry/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/gemarizkyu/best-arcade-game-20261201-2000-entry/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

# Glowmoth Garden

An original arcade game for the [make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

Guide the last glowmoth through a night garden: gather every nectar orb,
dodge the thorn-bats, chain combos for big points, and clear wave after wave
as the bats get faster and more numerous. One rule learned in ten seconds,
a hundred rounds to master.

## How to play

- **Move** — mouse, or WASD / arrow keys
- **Dash** — Space or click (short burst, brief cooldown)
- **Pause** — P · **Restart** — R
- **Scoring** — nectar +10, golden nectar +50, near miss +15, wave-clear bonus
  +100 × wave. Consecutive pickups build a combo multiplier (up to +1× per 5).
- **Lives** — 3 hearts; a bat costs one and grants brief invulnerability.
  Golden nectar appears rarely — grab it before it fades.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — `game/index.html` opens in desktop Chrome and plays with
no network request, no build step, no assets to download.

## Layout

- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`.
- `game/index.html` — the page; `game/src/` — one job per file:
  `config.js` (tuning), `random.js` (seeded RNG), `input.js` (keyboard+mouse),
  `audio.js` (synth sounds), `world.js` (simulation), `render.js` (canvas),
  `shots.js` (deterministic screenshot states), `main.js` (game loop).
- `screenshots/` — real renders of the game's own code (1280×720).

## Screenshots

Deterministic states via query string, same seed every time:

- `?shot=start&seed=20261201` — title screen
- `?shot=play&seed=20261201` — wave 2 in full flight
- `?shot=wave&seed=20261201` — wave 4, combo ×2
- `?shot=end&seed=20261201` — game over with the final score

The four screenshots in `screenshots/` were taken from exactly these states,
so anyone can reproduce them byte-for-byte from the same seed.

## Reproducibility

The hand-in is deterministic: run the program twice and `/output` is
byte-identical both times.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).

<sub>Entered on [make.fun](https://make.fun/r/yyra59b6)</sub>
