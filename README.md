[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Fawulana/best-spot-the-difference-game-20261215-0400-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Fawulana/best-spot-the-difference-game-20261215-0400-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# The Twin Conservatories

A spot-the-difference hunt in two almost-identical glasshouses. Both
pictures are painted live on a canvas — a moonlit fernery with a
fountain gnome, a sleeping cat, a caged bird, orchids, tulip beds,
lanterns and string lights — and a handful of small details quietly
differ between them: a recoloured lantern, a missing frog, a clock
telling a different time, one tulip the wrong colour.

## How to play

- **Compare** the left and right glasshouses. The counter at the top
  always says how many differences remain, with a pip for each one.
- **Click either picture** to mark a difference; both panels get a gold
  ring, a sparkle burst and a chime that climbs with your combo.
- **Mind the clock.** The timer bar drains while you hunt, pulses red
  under 20 seconds, and a wrong click costs 5 seconds and your combo.
- **Hints behave:** a hint pulses the neighbourhood of one unfound
  difference on both panels — never the exact spot — then recharges.
- **Keyboard hunt:** arrow keys move the crosshair, Tab swaps panels,
  Enter marks. `H` hint, `P` pause, `R` restart.

Four visits raise the difficulty: **Dawn Fernery** hides 5 differences,
**Noon Orchid House** 7, **Dusk Palm Court** 9, and **Midnight Moon
Garden** 12 — each re-lit, each with less time and a tighter click
radius. Differences are chosen from a 28-detail catalogue by a seeded
generator with a spread rule, so every visit hides a fresh, fairly
distributed set.

## Running it

Serve `game/` with any static file server and open `index.html` — the
game is plain HTML/CSS/JavaScript with no build step, no libraries, no
assets and no network requests. All art is vector-drawn on canvas and
all sound is synthesized with WebAudio.

`node main.ts` (Node 22) hands the entry in: it copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` via `vendor/makefun-game.ts`. Screenshot setups are
built into the game as `?shot=cover|play|title|win&seed=20261215`.

## Source layout

- `game/src/main.js` — game state, frame loop, mouse/keyboard, shot modes
- `game/src/scene.js` — paints one glasshouse panel (dome, shelves, fountain)
- `game/src/props.js` — every mutable detail, in its two versions
- `game/src/differences.js` — the difference catalogue and seeded choice
- `game/src/hud.js` — counter, timer bar, markers, buttons, screens
- `game/src/levels.js` — the four visits and their palettes
- `game/src/audio.js` — synthesized chimes, thuds and arpeggios
- `game/src/paint.js` — shared canvas shape helpers
- `game/src/rng.js` — deterministic seeded random source

MIT licensed; see `LICENSE`.
