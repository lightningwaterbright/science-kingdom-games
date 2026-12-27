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
    audio.ts      WebAudio chiptune: typewriter blips, hits, and area themes
    save.ts       localStorage persistence
  components/
    Title / Overworld / Battle / BulletBox / Dialogue / Menu / Codex
  App.tsx         scene machine, progression, endings
```

## Systems

- **Battle box** — a small canvas bullet engine: `rain`, `sides`, `spiral`, `walls`, `homing` and `orbit` patterns, per
  monster, escalating turn by turn; keyboard or drag control, i-frames, ACT-based damage reduction.
- **Sprite art** — monsters, portraits and the soul are SVG pixels generated from character grids, so the whole game is one
  inlined HTML file with no assets.
- **Codex** — formularium (unlocked by sparing), periodic shelf, bestiary and a lesson log of every explanation earned.

## Commands

```sh
npm install
npm run dev        # http://localhost:4173
npm run build      # single-file dist/index.html
npm run typecheck
```

Controls: arrows/WASD to walk and dodge, `Z`/`Enter` confirm, `X` cancel, `C` codex, `M` mute. Touch pads are provided for
mobile.
