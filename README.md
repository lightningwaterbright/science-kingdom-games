# Science Kingdom Games

Three science-learning games in one repository, two of which are now fused into a single story:

- **Chronos — A Tale of Two Phases** (`apps/kingdom`) is an Undertale-style RPG that combines the chemistry of *Valence* with the materials science of *De Materiaalmeester*. Talk, dodge, diagnose, and choose whether to **MEND** each misunderstanding or **SPARE** it and keep the knowledge it guards.
- **Valence** (`apps/valence`) is a chemistry adventure for web and Android, with chapter-based lessons, simulations, puzzles, and offline mobile support.
- **Materials Science** (`apps/materials`) is a seven-sector game with missions, an interactive lab, exams, a formula reference, and badges.

## Play online

The browser games are published with GitHub Pages — nothing to install:

| Game | Link |
| --- | --- |
| **Chronos — A Tale of Two Phases** (Undertale-style fusion RPG) | <https://lightningwaterbright.github.io/science-kingdom-games/kingdom/> |
| **De Materiaalmeester: Protocol Chronos** (materials science) | <https://lightningwaterbright.github.io/science-kingdom-games/materials/> |
| Landing page for all games | <https://lightningwaterbright.github.io/science-kingdom-games/> |

Both published games are single self-contained HTML files, so they also work offline once loaded and on a phone (touch
controls included). *Project Valence* is the one exception: it is a Next.js app with an optional PostgreSQL save API, so it
runs locally — see [Run a game](#run-a-game).

## The fusion, in one paragraph

The surface kingdom runs on chemistry; the orbital station Chronos runs on materials science. A reactor core undergoes a
phase transformation nobody predicted, and the resulting pulse — the White Equilibrium — freezes a world where nothing can
rot, burn or heal. You start in a ruined university basement with one textbook page and climb the space-elevator cable
through eleven encounters, ending at the station's intelligence, Dr. Aris, who believes a world that cannot change cannot
suffer. Every monster is a *misunderstanding* rather than a villain: MEND breaks it (fast, permanent, no formula), while ACT
and SPARE teach it and unlock the formularium, the bestiary and the true ending.

## Requirements

- Node.js 22 or later
- npm

## Setup

From the repository root:

```sh
npm run setup
```

This installs each app's dependencies using its own package manifest and lockfile.

Valence runs with local saves by default. Configure `DATABASE_URL` with a PostgreSQL connection string to enable its
cloud-save API and leaderboard.

## Run a game

```sh
npm run dev:kingdom     # Chronos, the fusion RPG      → http://localhost:4173
npm run dev:valence     # Project Valence (Next.js)
npm run dev:materials   # Materials Science (Vite)
```

## Build and type-check

```sh
npm run build        # all three apps
npm run typecheck    # all three apps
```

Chronos and Materials both build to a **single self-contained `index.html`** (fonts and code inlined), so they can be hosted
from any sub-path — GitHub Pages, a school intranet, or inside an Android webview.

### How the published site is laid out

GitHub Pages publishes this repository from its **branch root**, so the live site is simply:

```
index.html            landing page
kingdom/index.html    Chronos (built)
materials/index.html  Materials Science (built)
.nojekyll             serve everything as static files
```

The two game builds are committed so those URLs always exist; refresh them after changing either game:

```sh
npm run site     # builds both apps and copies them into kingdom/ and materials/
```

The deploy workflow does the same on every push to `main` and commits the result as
`github-actions[bot]` (message: *Rebuild published site [skip ci]*), so the site cannot silently go stale. It also assembles
a `dist/` artifact and uploads it, so switching the repository's Pages source to *GitHub Actions* keeps working unchanged.

Each app remains independently buildable from its directory. See [`apps/valence/README.md`](apps/valence/README.md) for
Android build instructions.

## Playing Chronos on a phone

- Rooms are top-down maps now: walk with the on-screen `▲◀▼▶` pad (or arrows/WASD) and tap `Z` to use things.
- `Tab` (or the **MAP** button) opens the station schematic — every floor, what was spared or mended, and where you are.
- In battle, drag the red heart (or use arrow keys) to dodge; tap the verb buttons to act.
- `Z` / `Enter` confirms, `X` cancels (and skips the prologue), `C` opens the codex, `TAB` the station map, `M` mutes
  the chiptune from any screen.
- Starting a new game asks first and tells you exactly which run it would erase.
- Progress saves to `localStorage` after every room, and the codex keeps every formula and explanation you have earned.

## The maps

Chronos is walked, not scrolled. Each of the eleven floors is a painted tile grid (`apps/kingdom/src/game/maps.ts`) —
walls, benches, pipes, crystals and terminals laid out with a small painter, then walked in two dimensions with a
following camera and real collision. Every room has its own shape:

| Floor | What the room is |
| --- | --- |
| Basement | benches knocked into rows, a leaking pipe, the terminal your supervisor labelled |
| The Cable | the winch housing at the foot of the elevator, bonfire circle, four pillars |
| S1 Test Hall | two ranks of stopped tensile machines with an aisle between them |
| S2 Bonding / Crystal Vault | vessels on a hex field; then a literal lattice of crystal columns |
| S3 Thermal | offset busbar walls — you have to zig-zag to reach the far side |
| S4 Corrosion | a bilge of pipes and standing water |
| S5 Polymers | hanging chains you slip between |
| S6 Choir | a ring of tuned pillars around a carpeted stage |
| S7 Breach | rubble, cracked deck, broken ledges |
| Core | the only clean room on the station: symmetric, lit, and waiting |

`Tab` opens the **station map**: the cable schematic from the university basement at the bottom to the core at the top,
with each floor's state (spared, mended, here, sealed) and your running tally.

## Music

Chronos has an original chiptune score — sixteen cues, written as note data in
[`apps/kingdom/src/game/songs.ts`](apps/kingdom/src/game/songs.ts) and synthesised at runtime by the tracker in
[`audio.ts`](apps/kingdom/src/game/audio.ts). No audio files, no samples, and nothing borrowed: the whole soundtrack adds
about 10 kB to the single-file build.

Every cue transforms one three-note motif (1 – ♭6 – 5), so the endings resolve something the basement introduced:

| Cue | Where | What it does |
| --- | --- | --- |
| *Cold Bench* | basement | 3/4, sparse — alone in a ruined lab |
| *The Cable Sings* | elevator anchor | rising ostinato, 6/8 feel |
| *Test Floor* | Sector 1 | a press counting itself: 16th-note ticks over a low pedal |
| *Room Temperature* | Sector 3 | long tones and a detuned shimmer — heat leaving slowly, no percussion |
| *Crystal Vault* | Sector 2 | the hub theme, glassy and an octave up |
| *Chain Reaction* | Sector 5 | walking bass, plucked 16ths, real swing |
| *The Choir* | Sector 6 | three voices holding a chord nobody stopped |
| *Corrosion* | Sectors 4 and 7 | the hub theme detuned flat, in a bilge of pipes |
| *Clarity* | battles | driving loop whose tension layer fades in as enemy coherence drops |
| *298.15 K* | Aris, phase 1 | metronomic and cold, straight 4/4, no swing |
| *Phase Break* | Aris, phase 2 | the same material in 7/8 at 150 BPM, detuned, as it loses the argument |
| *Endings* | three variants | the motif resolved quiet, major, or unresolved |

Music and effects share one master volume (codex → **VOL**, the speaker button on the title, or `M` from any screen),
stored separately from the run so starting over does not un-mute you.

## Verifying

```sh
npm --prefix apps/kingdom run verify
```

One script, no framework, no browser. It checks the things that break silently:

- **levels** — every floor is a well-formed grid, the save point, monster, terminal and exit are reachable from the
  spawn, the core has no exit, monsters are not overwritten by props;
- **score** — every cue has even bars, ties only hold notes, drums only live on the noise channel, notes stay inside
  chip range — and then it drives the real engine through a stubbed audio graph to prove each cue schedules voices;
- **content** — question ids unique, correct indices in range, options distinct, hints and explanations present, spare
  and mend formulas exist in the formularium, MERCY reachable without perfect play.

There is also a UI pass, which needs jsdom:

```sh
npm --prefix apps/kingdom run e2e
```

It boots the real app, seeds a save, and drives it like a player: the title refuses to erase a run without a sentence about
what is lost, the HUD knows its floor, MERCY explains what is still missing instead of buzzing, a MEND answer really trades
a question for clarity and understanding, and the station map opens and closes cleanly.

The deploy workflow runs `verify` before every build, so the published site cannot regress on content.

## Content notes

All science content is checked by hand and each answer names the exam trap it guards:

- **Chemistry:** measurement and significant figures, states and changes, stoichiometry and limiting reagents, bonding and
  VSEPR, periodicity, thermochemistry, equilibrium and Le Chatelier.
- **Materials:** engineering stress and strain, Hooke, Poisson, resilience, true stress and Considère, Schmid factor,
  diffusion (Arrhenius), FCC/BCC geometry, Miller indices, thermal expansion and restrained stress, band gaps, composites
  and rule of mixtures, polymers and T_g, stress concentration, fracture toughness, fatigue, creep, galvanic cells, Faraday
  and passivation.
