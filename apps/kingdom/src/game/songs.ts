/* ═══════════════════════════════════════════════════════════════════════════
   THE SCORE — original music for Chronos, written as note data.
   Nothing here is sampled or borrowed: every cue is a few note strings that the
   chip engine in audio.ts synthesises at runtime, so the game still ships as one
   self-contained HTML file with no audio assets.

   Notation, one token per 16th note:
     A4  C#5  Bb2   a note (name + octave)
     .              a rest
     -              a tie: holds the previous note one step longer
     |              a bar line — ignored, there for counting (4 tokens per group)
     k s h          kick / snare / hat, only on tracks whose wave is "noise"

   The three-note motif (1 — ♭6 — 5, i.e. A–F–E in A minor) appears in every
   cue, transformed, so the endings resolve something the basement introduced.
   ═══════════════════════════════════════════════════════════════════════════ */

export type Wave = "pulse12" | "pulse25" | "pulse50" | "triangle" | "saw" | "sine" | "noise";

export type Mood =
  | "title"
  | "basement"
  | "cable"
  | "hub"
  | "crystal"
  | "corrosion"
  | "testFloor"
  | "thermal"
  | "polymer"
  | "choir"
  | "battle"
  | "boss1"
  | "boss2"
  | "endingQuiet"
  | "endingTrue"
  | "endingFlawed";

export interface Track {
  wave: Wave;
  gain: number;
  steps: string;
  /** cents; negative drags the whole voice flat */
  detune?: number;
  /** semitones, applied when the note is scheduled */
  transpose?: number;
  /** gain is multiplied by the live battle intensity (0–1) */
  tension?: boolean;
}

export interface Song {
  bpm: number;
  /** 0 = straight; 0.12 = light shuffle */
  swing?: number;
  tracks: Track[];
}

/* ── the hub of the station: Am – F – C – G, one bar each ─────────────────── */
const hubBass = [
  "A2 . A2 . | A2 . A2 . | A2 . A2 . | A2 . A2 .",
  "F2 . F2 . | F2 . F2 . | F2 . F2 . | F2 . F2 .",
  "C3 . C3 . | C3 . C3 . | C3 . C3 . | C3 . C3 .",
  "G2 . G2 . | G2 . G2 . | G2 . G2 . | G2 . G2 .",
].join(" ");

const hubArp = [
  "A4 . C5 . | E5 . C5 . | A4 . C5 . | E5 . C5 .",
  "F4 . A4 . | C5 . A4 . | F4 . A4 . | C5 . A4 .",
  "C5 . E5 . | G5 . E5 . | C5 . E5 . | G5 . E5 .",
  "G4 . B4 . | D5 . B4 . | G4 . B4 . | D5 . B4 .",
].join(" ");

const hubLead = [
  "A4 - - - | C5 - - - | B4 - - - | A4 - - -",
  "F4 - - - | A4 - - - | G4 - - - | F4 - - -",
  "E5 - - - | D5 - - - | C5 - - - | - - - -",
  "B4 - - - | D5 - - - | E5 - - - | - - - -",
].join(" ");

const hubDrums = "k . h . | s . h . | k . h . | s . h h";

const HUB: Song = {
  bpm: 112,
  swing: 0.06,
  tracks: [
    { wave: "triangle", gain: 0.2, steps: hubBass },
    { wave: "pulse12", gain: 0.075, steps: hubArp },
    { wave: "pulse25", gain: 0.115, steps: hubLead },
    { wave: "noise", gain: 0.12, steps: hubDrums },
  ],
};

/** re-instrument a song without touching its composition */
function derive(base: Song, patch: Partial<Song> & { trackPatches?: Partial<Track>[] }): Song {
  const { trackPatches, ...rest } = patch;
  return {
    ...base,
    ...rest,
    tracks: base.tracks.map((t, i) => ({ ...t, ...(trackPatches?.[i] ?? {}) })),
  };
}

export const SONGS: Record<Mood, Song> = {
  /* ── title: the motif alone in the dark ────────────────────────────────── */
  title: {
    bpm: 84,
    tracks: [
      {
        wave: "triangle",
        gain: 0.18,
        steps: "A1 - - - - - - - | - - - - - - - - | F1 - - - - - - - | - - - - - - - -",
      },
      {
        wave: "pulse50",
        gain: 0.05,
        steps: "A4 - - - | E5 - - - | C5 - - - | A4 - - - | F4 - - - | C5 - - - | A4 - - - | - - - -",
      },
      {
        wave: "sine",
        gain: 0.075,
        steps: "A5 - - - - - - - | - - - - - - - - | F5 - - - - - - - | E5 - - - - - - -",
      },
    ],
  },

  /* ── basement: 3/4, sparse, alone ──────────────────────────────────────── */
  basement: {
    bpm: 72,
    tracks: [
      {
        wave: "triangle",
        gain: 0.2,
        steps: [
          "A2 . . . | . . . . | . . . .",
          "A2 . . . | . . E3 . | . . . .",
          "F2 . . . | . . . . | . . . .",
          "E2 . . . | . . . . | . . . .",
        ].join(" "),
      },
      {
        wave: "pulse12",
        gain: 0.045,
        steps: [
          "A3 - - - | - - - - | - - - -",
          "A3 - - - | - - - - | - - - -",
          "F3 - - - | - - - - | - - - -",
          "E3 - - - | - - - - | - - - -",
        ].join(" "),
      },
      {
        // the motif, slowly, with room around it
        wave: "pulse25",
        gain: 0.11,
        steps: [
          ". . . A4 | - - F4 - | - E4 - -",
          ". . . . | . . . . | . . . .",
          ". . . A4 | - - C5 - | - B4 - -",
          ". . . A4 | - - F4 - | - E4 - -",
        ].join(" "),
      },
    ],
  },

  /* ── the cable: rising ostinato, hopeful and slightly wrong ────────────── */
  cable: {
    bpm: 104,
    swing: 0.08,
    tracks: [
      {
        wave: "triangle",
        gain: 0.2,
        steps: [
          "A2 . A2 . | A2 . A2 . | A2 . A2 . | A2 . A2 .",
          "C3 . C3 . | C3 . C3 . | C3 . C3 . | C3 . C3 .",
          "F2 . F2 . | F2 . F2 . | F2 . F2 . | F2 . F2 .",
          "G2 . G2 . | G2 . G2 . | G2 . G2 . | G2 . G2 .",
        ].join(" "),
      },
      {
        wave: "pulse25",
        gain: 0.07,
        steps: [
          "A4 E4 A4 E4 | C5 E4 A4 E4",
          "C5 E4 C5 E4 | G4 E4 C5 E4",
          "F4 C5 F4 C5 | A4 C5 F4 C5",
          "G4 D5 G4 D5 | B4 D5 G4 D5",
        ].join(" "),
      },
      {
        wave: "pulse50",
        gain: 0.095,
        steps: [
          "A4 - - - | - - F4 - | - E4 - - | - - - -",
          "C5 - - - | - - B4 - | - A4 - - | - - - -",
        ].join(" "),
      },
      { wave: "noise", gain: 0.1, steps: "k . h . | s . h . | k . h . | s . h ." },
    ],
  },

  hub: HUB,

  /* the crystal vault: same theme, glassy and an octave up, slower */
  crystal: derive(HUB, {
    bpm: 96,
    swing: 0,
    trackPatches: [
      { gain: 0.17 },
      { wave: "pulse50", gain: 0.055, transpose: 12 },
      { wave: "pulse25", gain: 0.09, transpose: 12, detune: 4 },
      { gain: 0.05, steps: ". . h . | . . h . | . . h . | . . h ." },
    ],
  }),

  /* the bilge: the same theme gone flat, slow and sour */
  corrosion: derive(HUB, {
    bpm: 88,
    swing: 0,
    trackPatches: [
      { wave: "triangle", gain: 0.2, detune: -14 },
      { wave: "pulse12", gain: 0.08, transpose: -12, detune: -22 },
      { wave: "pulse12", gain: 0.1, detune: -18 },
      { gain: 0.11, steps: "k . . h | s . h . | k . . h | s h h h" },
    ],
  }),


  /* ── S1: a hall of stopped test machines, still ticking ────────────────── */
  testFloor: {
    bpm: 100,
    tracks: [
      {
        wave: "pulse12",
        gain: 0.16,
        steps: [
          "A1 . A1 . | A1 . A1 . | A1 . A1 . | A1 . A1 .",
          "A1 . A1 . | A1 . A1 . | A1 . A1 . | A1 . A1 .",
          "F1 . F1 . | F1 . F1 . | F1 . F1 . | F1 . F1 .",
          "G1 . G1 . | G1 . G1 . | G1 . G1 . | G1 . G1 .",
        ].join(" "),
      },
      {
        // the press, counting itself
        wave: "pulse12",
        gain: 0.055,
        steps: "A4 . E4 . | A4 . E4 . | A4 . E4 . | A4 . E4 .",
      },
      { wave: "pulse25", gain: 0.1, steps: "A4 - - - | C5 - - - | B4 - - - | A4 - - -" },
      { wave: "noise", gain: 0.1, steps: "k . h . | k . h . | k . h . | k . h h" },
    ],
  },

  /* ── S3: thermal and electrical — heat leaving, slowly ─────────────────── */
  thermal: {
    bpm: 92,
    tracks: [
      { wave: "triangle", gain: 0.18, steps: "A2 - - - - - - - | - - - - - - - - | F2 - - - - - - - | - - - - - - - -" },
      { wave: "sine", gain: 0.085, steps: "A4 - - - - - - - | - - - - - - - - | C5 - - - - - - - | - - - - - - - -" },
      {
        // a shimmer that is almost a hiss
        wave: "pulse50",
        gain: 0.04,
        detune: 6,
        steps: "E5 . . . | . . . . | A5 . . . | . . . .",
      },
      { wave: "pulse25", gain: 0.075, steps: "A4 - - - | G4 - - - | F4 - - - | E4 - - -" },
    ],
  },

  /* ── S5: polymer gallery — chains, bounce, and a bit of swing ──────────── */
  polymer: {
    bpm: 118,
    swing: 0.1,
    tracks: [
      { wave: "pulse25", gain: 0.15, steps: "A2 . E2 . | A2 . C3 . | F2 . C3 . | G2 . D3 ." },
      { wave: "pulse12", gain: 0.055, steps: "A4 C5 E5 C5 | A4 C5 E5 C5" },
      { wave: "pulse50", gain: 0.09, steps: "A4 - - C5 | - - B4 - | A4 - - E5 | - - D5 -" },
      { wave: "noise", gain: 0.095, steps: "k . h . | s . h . | k . h . | s h h ." },
    ],
  },

  /* ── S6: the resonance choir — a chord nobody stopped holding ──────────── */
  choir: {
    bpm: 76,
    tracks: [
      { wave: "triangle", gain: 0.17, steps: "A1 - - - - - - - | - - - - - - - - | F1 - - - - - - - | - - - - - - - -" },
      { wave: "sine", gain: 0.08, steps: "A4 - - - - - - - | - - - - - - - - | C5 - - - - - - - | - - - - - - - -" },
      { wave: "sine", gain: 0.06, detune: -4, steps: "E4 - - - - - - - | - - - - - - - - | A4 - - - - - - - | - - - - - - - -" },
      { wave: "pulse50", gain: 0.035, steps: ". . . . | . . . E5 | . . . . | . . . C5" },
    ],
  },

  /* ── battles: driving, with a tension layer that fades in as HP drops ─── */
  battle: {
    bpm: 132,
    tracks: [
      {
        wave: "pulse12",
        gain: 0.19,
        steps: [
          "D2 . D2 . | D2 . D2 . | D2 . D2 . | D2 . D2 .",
          "F2 . F2 . | F2 . F2 . | F2 . F2 . | F2 . F2 .",
          "C2 . C2 . | C2 . C2 . | C2 . C2 . | C2 . C2 .",
          "G2 . G2 . | G2 . G2 . | D2 . D2 . | D2 . D2 .",
        ].join(" "),
      },
      {
        wave: "pulse25",
        gain: 0.06,
        steps: "D4 . F4 . | A4 . F4 . | D4 . F4 . | A4 . F4 .",
      },
      {
        wave: "pulse50",
        gain: 0.105,
        steps: "A4 - - - | F4 - - - | E4 - - - | D4 - - -",
      },
      { wave: "noise", gain: 0.115, steps: "k . h . | s . h . | k . h . | s . h h" },
      {
        // minor second rubbed against the chord — silent until the fight drags
        wave: "pulse12",
        gain: 0.055,
        tension: true,
        steps: "F#5 . . . | . . . . | G5 . . . | . . . .",
      },
    ],
  },

  /* ── Aris, phase one: perfect, metronomic, cold ────────────────────────── */
  boss1: {
    bpm: 120,
    tracks: [
      { wave: "triangle", gain: 0.19, steps: "A1 . . . | A1 . . . | A1 . . . | A1 . . ." },
      {
        wave: "pulse50",
        gain: 0.05,
        steps: "A4 A4 A4 A4 | C5 C5 C5 C5 | E5 E5 E5 E5 | A4 A4 A4 A4",
      },
      { wave: "sine", gain: 0.085, steps: "A5 - - - | - - - - | F5 - - - | - - - -" },
      { wave: "noise", gain: 0.045, steps: "h . . . | . . . . | h . . . | . . . ." },
      {
        wave: "pulse12",
        gain: 0.04,
        tension: true,
        steps: "G#5 . . . | . . . . | A#5 . . . | . . . .",
      },
    ],
  },

  /* ── Aris, phase two: the meter breaks, the pitch sags ─────────────────── */
  boss2: {
    bpm: 150,
    tracks: [
      {
        // 7/8, grouped 3 + 2 + 2
        wave: "saw",
        gain: 0.15,
        steps: [
          "A1 . A1 . A1 . A1 | D2 . D2 . E2 . D2",
          "A1 . A1 . A1 . A1 | G1 . G1 . A1 . A1",
        ].join(" "),
      },
      { wave: "pulse25", gain: 0.1, detune: -12, steps: "A4 . F4 E4 . Db4 . | C4 . . A3 . . ." },
      { wave: "pulse12", gain: 0.05, detune: 20, steps: "E5 . . . . . . | . . D#5 . . . ." },
      { wave: "noise", gain: 0.12, steps: "k . k h s . h | . k . h s . ." },
      {
        wave: "pulse12",
        gain: 0.05,
        tension: true,
        steps: "Eb5 . . . . . . | . . . . . . .",
      },
    ],
  },

  /* ── endings: the motif, resolved three different ways ─────────────────── */
  endingQuiet: {
    bpm: 66,
    tracks: [
      { wave: "triangle", gain: 0.17, steps: "A1 - - - - - - - | - - - - - - - - | F1 - - - - - - - | - - - - - - - -" },
      { wave: "sine", gain: 0.07, steps: "A4 - - - - - - - | E5 - - - - - - - | C5 - - - - - - - | A4 - - - - - - -" },
      { wave: "pulse25", gain: 0.06, steps: "A4 . . . F4 . . . | E4 . . . . . . ." },
    ],
  },

  endingTrue: {
    bpm: 76,
    swing: 0.04,
    tracks: [
      {
        wave: "triangle",
        gain: 0.19,
        steps: "A2 . . . | A2 . . . | E2 . . . | E2 . . . | F2 . . . | F2 . . . | D2 . . . | D2 . . .",
      },
      {
        wave: "pulse25",
        gain: 0.09,
        steps: [
          "A4 - - - | C#5 - - - | E5 - - - | A4 - - -",
          "A4 - - - | F#4 - - - | E4 - - - | - - - -",
        ].join(" "),
      },
      { wave: "pulse12", gain: 0.05, steps: "E5 . A5 . | C#5 . E5 . | E5 . A5 . | C#5 . E5 ." },
      { wave: "noise", gain: 0.06, steps: "k . h . | . . h . | k . h . | . . h ." },
    ],
  },

  endingFlawed: {
    bpm: 60,
    tracks: [
      { wave: "triangle", gain: 0.17, steps: "A1 - - - - - - - | - - - - - - - - | G1 - - - - - - - | - - - - - - - -" },
      { wave: "pulse12", gain: 0.06, steps: "A4 - - - | F4 - - - | B4 - - - | - - - -" },
      { wave: "sine", gain: 0.06, steps: "D5 - - - - - - - | - - - - - - - -" },
    ],
  },
};
