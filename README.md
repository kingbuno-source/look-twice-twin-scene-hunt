# Look Twice! Twin-Scene Hunt

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kingbuno-source/look-twice-twin-scene-hunt/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kingbuno-source/look-twice-twin-scene-hunt/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A complete spot-the-difference game in the browser, built for the
[make.fun](https://make.fun) "best spot the difference game" bounty:
https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

Two near-identical pictures sit side by side. Somewhere between them,
things have quietly changed: an awning turned teal, a boat number flipped,
a balloon floated away, a lamp switched off. Click either picture to ring
a difference on both — before the clock, your five hearts, or your pride
runs out.

## What's inside

- **8 hand-built scenes** — Harbour Market, Bakery Lane, Garden Festival,
  Lighthouse Cove, Night Train Station, Mountain Lodge, Aquarium Hall and
  Observatory Hill — each drawn procedurally on canvas, no image files.
- **68 differences in all** (5 in the first scene, rising to 12 in the
  last), hidden by design among stalls, boats, crowds, signs and bunting:
  recolors, removals, changed sign numbers, lit/unlit lamps, moved
  benches, flipped flags and one very suspicious cat.
- **A hunt that stays tense**: countdown clock with par time, streak
  multiplier scoring, +2s per find, wrong clicks costing 5s and a heart,
  limited hints that pulse a neighbourhood (never the exact spot), a 1.9x
  magnifier lens, accuracy tracking and progress pips.
- **Progression**: scenes unlock in order, 1–3 stars per clear, run totals
  and best score saved between visits.
- **Feel**: marker pop with check badge on both panels, particle bursts,
  floating score text, screen shake on a miss, WebAudio bleeps that rise
  with your streak.
- **Controls**: mouse to mark; `H` hint, `Z` magnifier, `P`/`Esc` pause,
  `R` restart, `M` menu, `1`–`8` scene select, `Enter` for next scene.

## Play it

Open `game/index.html` in a desktop browser (or serve the folder with any
static server). It runs fully offline — every script is a file under
`game/`, and there are no network requests, fonts or image assets.

## Source layout

One job per file under `game/src/`: `scenes.js` lays out the eight
dioramas, `differences.js` picks and applies the mutations,
`paint-structures.js` / `paint-props.js` draw every prop,
`render-scene.js` paints a picture, `render.js` composes the frame,
`hud.js` and `overlays.js` draw the interface, `state.js` holds the
rules, `input.js` the controls, `audio.js` the bleeps, `storage.js` the
saved progress and `shots.js` the screenshot staging. `main.ts` at the
root packages the entry with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).

Built for make.fun — join in: https://make.fun/?ref=tj9qhgkg
