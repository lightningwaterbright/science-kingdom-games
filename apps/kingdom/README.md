# CHRONOS — A Tale of Two Phases

**▶ Play online:** <https://lightningwaterbright.github.io/science-kingdom-games/kingdom/>

An Undertale-style science RPG that fuses the two original games in this repository:

- **Project Valence** → the chemistry curriculum (measurement, matter, stoichiometry, bonding, thermochemistry, equilibrium).
- **De Materiaalmeester: Protocol Chronos** → the materials-science curriculum (mechanics, crystal structure, thermal and
  electrical behaviour, dislocations, polymers, failure, corrosion).

## The one idea that makes the fusion work

In Undertale you can fight or spare. Here that choice *is* the pedagogy:

| Verb | What it does | What it costs |
| --- | --- | --- |
| **MEND** | Answer a question correctly; the misunderstanding takes clarity damage. | Fast, but the monster is broken and its formula is lost. |
| **ACT** | Diagnose: `CHECK`, scan, measure, quote a formula, offer a catalyst. | Weakens its next attack and fills the **UNDERSTANDING** meter. |
| **PACK** | Coffee (+10) and bandages (+6) for your coherence. | A turn the monster gets to use. |
| **MERCY** | Once UNDERSTANDING is full, **SPARE** it. | Nothing — it joins the crew and hands over the formula it guards. |

A monster on the verge of understanding cannot be broken by accident: a killing blow that would *earn* mercy leaves it at
1 clarity instead, so the pacifist route is never lost by arithmetic. Three endings follow from that: all spared
(*the unfinished world*), the core emptied by force (*the quiet fix*), or a mixed climb (*the station that survived*).

## Structure

```
src/
  game/
    types.ts      contracts for story, monsters, questions, saves
    questions.ts  55 hand-checked questions with hints and exam traps
    enemies.ts    11 monsters: dialogue, ACT options, bullet waves, spare/mend fates
    story.ts      intro, 11 rooms, three endings
    refdata.ts    30-formula formularium + periodic shelf
    art.tsx       every sprite, drawn as a character grid (no image files)
    audio.ts      chip tracker: pulse/triangle/sine voices, noise drums, lookahead scheduler
    songs.ts      the score — sixteen cues as note strings (see "Music" below)
    maps.ts       eleven room layouts, painted tile grids + collision queries
    save.ts       localStorage persistence
  components/
    Title / Overworld / Battle / BulletBox / Dialogue / Menu / Codex / StationMap
  App.tsx         scene machine, progression, endings
```

## Systems

- **Battle box** — a small canvas bullet engine: `rain`, `sides`, `spiral`, `walls`, `homing` and `orbit` patterns, per
  monster, escalating turn by turn; keyboard or drag control, i-frames, ACT-based damage reduction.
- **Sprite art** — monsters, portraits and the soul are SVG pixels generated from character grids, so the whole game is one
  inlined HTML file with no assets.
- **Codex** — formularium (unlocked by sparing), periodic shelf, bestiary and a lesson log of every explanation earned.

## Music

Original score, no assets. `songs.ts` holds each cue as token strings — one token per 16th note (`A4`, `C#5`, `.` rest,
`-` tie, `|` bar line, `k/s/h` kick/snare/hat) — and `audio.ts` turns them into voices through a lookahead scheduler with
per-track looping, swing, fade transitions, and a `tension` layer driven by live battle state.

The three-note motif (A–F–E in A minor) recurs across all sixteen cues; Aris's fight starts metronomic in 4/4 (*298.15 K*)
and breaks into 7/8 at 150 BPM once it starts losing (*Phase Break*). Volume lives in the codex (or `M`, or the title's
speaker button) and is stored under `chronos-settings-v1`, so erasing a run keeps your ears set up the way you like them.

Because everything is synthesised from note data, the game ships no audio files at all — nothing to license, nothing to
download, and the single-file build stays self-contained.

## Commands

```sh
npm install
npm run dev        # http://localhost:4173
npm run build      # single-file dist/index.html
npm run typecheck
npm run verify     # level, score and content invariants (also run by CI)
npm run e2e        # jsdom: boots the app and drives it (needs jsdom)
```

Controls: arrows/WASD to walk and dodge, `Z`/`Enter` confirm, `X` cancel (or skip the prologue), `C` codex, `Tab` station
map, `M` mute from any screen. Touch pads are provided for mobile.

`npm run verify` is the safety net: it walks every room map with a BFS, parses every cue, cross-checks every monster's
formula against the formularium, validates all 55 questions, and then plays each of the sixteen cues through a stubbed
`AudioContext` to prove the engine schedules them. See the repo README for the full list.

## Maps

The overworld is not a corridor. `maps.ts` paints each of the eleven floors into a 36×13 tile grid with a tiny builder
(`rect`, `row`, `col`, `pattern`, `patch`), places the save point, monster, terminal and exit as tiles, and exports the
collision queries the renderer walks against. `Overworld.tsx` renders only the non-floor tiles, scales the room to fill
the viewport, follows the player with a clamped camera, and resolves movement per axis so you slide along walls instead
of sticking to them.

`StationMap.tsx` is the schematic overlay (`Tab`): the cable from the basement to the core, each floor's name, monster and
outcome, plus the tally of spared, mended, formulas and clarity.
