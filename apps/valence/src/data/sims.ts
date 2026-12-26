import type { SimId } from "./chapters/types";

export interface SimMeta {
  id: SimId;
  title: string;
  chapters: string;
  blurb: string;
  variants?: { key: string; label: string; desc: string }[];
}

/** Everything the Animation Observatory can load, in curriculum order. */
export const SIM_META: SimMeta[] = [
  {
    id: "bench",
    title: "Measurement Bench",
    chapters: "Ch.1",
    blurb: "Density, buoyancy, Kelvin/Celsius/Fahrenheit conversion and a live significant-figure reader.",
  },
  {
    id: "crt",
    title: "Cathode Ray Tube (Thomson)",
    chapters: "Ch.2",
    blurb: "Bend an electron beam with E and B fields, null it to read v = E/B, then measure e/m.",
  },
  {
    id: "rutherford",
    title: "Gold Foil Scattering",
    chapters: "Ch.2",
    blurb: "Fire α particles at the plum-pudding atom and the nuclear atom; count the backscatters.",
  },
  {
    id: "millikan",
    title: "Millikan Oil Drop",
    chapters: "Ch.2",
    blurb: "Balance gravity against qE with Stokes drag in real SI units and discover charge quantisation.",
  },
  {
    id: "vessel",
    title: "Stoichiometry Vessel",
    chapters: "Ch.3",
    blurb: "Limiting reactant, excess reagent, theoretical yield and percent yield with live particles.",
  },
  {
    id: "precip",
    title: "Aqueous Micro View",
    chapters: "Ch.4",
    blurb: "Hydration shells, spectator ions and the moment a precipitate lattice nucleates.",
  },
  {
    id: "titration",
    title: "Titration Simulator",
    chapters: "Ch.4 · Ch.15 · Ch.16",
    blurb: "Burette, indicator colour change and the pH curve built drop by drop (strong & weak).",
  },
  {
    id: "gas",
    title: "Kinetic Molecular Box",
    chapters: "Ch.5 · Ch.11 · Ch.12",
    blurb: "Maxwell–Boltzmann statistics, intermolecular clustering, osmosis and Graham's effusion race.",
    variants: [
      { key: "kmt", label: "KMT + MB distribution", desc: "Temperature, volume and moles with a live speed histogram." },
      { key: "imf", label: "IMF & phase change", desc: "Cool a liquid until the hydrogen-bond lattice opens up." },
      { key: "osmosis", label: "Osmosis membrane", desc: "π = MRT with solvent flowing through a semipermeable wall." },
      { key: "effusion", label: "Effusion race", desc: "Two gases, one pinhole, Graham's law." },
    ],
  },
  {
    id: "orbital",
    title: "Orbital Laboratory",
    chapters: "Ch.7 · Ch.23",
    blurb: "de Broglie standing waves, Bohr emission lines, |ψ|² probability clouds and the Aufbau box with Pauli rejection.",
    variants: [
      { key: "wave", label: "Standing wave", desc: "Why only integer n survives." },
      { key: "emission", label: "Emission spectrum", desc: "Fire n_i → n_f jumps and light the Balmer lines." },
      { key: "cloud", label: "Probability cloud", desc: "Sample s, p and d orbitals in 3D." },
      { key: "aufbau", label: "Aufbau/Hund/Pauli boxes", desc: "Fill Z = 1–32 by hand and watch Pauli repel." },
    ],
  },
  {
    id: "trends",
    title: "Periodic Tug-of-War",
    chapters: "Ch.8",
    blurb: "Slide across periods 2–3 and down groups 1 and 17: proton pull versus shielding, radius, ionisation energy and electronegativity.",
  },
  {
    id: "bond",
    title: "Bonding Laboratory",
    chapters: "Ch.9 · Ch.10",
    blurb: "The H₂ potential-energy well, the ΔEN tug-of-war into ionic lattices, resonance delocalisation, MO interference and the π-bond twist lock.",
    variants: [
      { key: "well", label: "Potential energy well", desc: "Drag r and read bond length + bond enthalpy." },
      { key: "en", label: "ΔEN tug-of-war", desc: "Polar covalent → ionic with Born–Landé lattice energy." },
      { key: "resonance", label: "Resonance", desc: "Delocalised cloud vs the flipping-bond myth." },
      { key: "mo", label: "MO interference", desc: "Bond order and why O₂ is paramagnetic." },
      { key: "hybrid", label: "Hybridisation & π lock", desc: "sp/sp²/sp³ morph and C=C twist shear." },
    ],
  },
  {
    id: "vsepr",
    title: "VSEPR Repulsion Bench",
    chapters: "Ch.10",
    blurb: "Spring-relaxed 3D electron domains, lone-pair squeeze of bond angles and live dipole-vector cancellation.",
  },
  {
    id: "lattice",
    title: "Unit Cell & Bragg Diffraction",
    chapters: "Ch.11",
    blurb: "SC/BCC/FCC slicer with coordination number, packing and density, plus a 2d·sinθ = nλ diffractometer.",
  },
  {
    id: "plot",
    title: "Curve Explorer",
    chapters: "Ch.11 · Ch.12 · Ch.13 · Ch.17",
    blurb: "Phase diagrams, heating curves, Arrhenius, integrated rate laws, Clausius–Clapeyron, ΔG = ΔH − TΔS and Raoult's law.",
    variants: [
      { key: "phase", label: "Phase diagram", desc: "Water vs CO₂ triple and critical points." },
      { key: "heating", label: "Heating curve", desc: "ΔH_fus and ΔH_vap plateaus." },
      { key: "arrhenius", label: "Arrhenius plot", desc: "slope = −Ea/R, catalyst overlay." },
      { key: "ratelaws", label: "Integrated rate laws", desc: "Which linear plot names the order." },
      { key: "clausius", label: "Clausius–Clapeyron", desc: "ln P vs 1/T gives ΔH_vap." },
      { key: "gibbs", label: "Gibbs crossover", desc: "Find T where ΔG flips sign." },
      { key: "raoult", label: "Raoult & colligative", desc: "Vapour-pressure lowering and ΔT_b." },
    ],
  },
  {
    id: "reactor",
    title: "Reaction Chamber",
    chapters: "Ch.13 · Ch.14",
    blurb: "Collision theory with activation energy and orientation, the catalyst tunnel, and a reversible chamber for Le Châtelier stresses.",
    variants: [
      { key: "kinetics", label: "Collision & Ea", desc: "Oriented vs dud collisions, catalyst lowers the hurdle." },
      { key: "equilibrium", label: "Le Châtelier", desc: "Inject, compress, heat — watch Q slide back to K." },
    ],
  },
  {
    id: "cell",
    title: "Electrochemical Cell",
    chapters: "Ch.18 · Ch.21",
    blurb: "Galvanic Daniell cell with dissolving anode, growing cathode, salt-bridge migration and Nernst response; electrolytic mode runs Faraday's law.",
    variants: [
      { key: "galvanic", label: "Galvanic / voltaic", desc: "Spontaneous cell, E = E° − (0.0592/n)log Q." },
      { key: "electrolytic", label: "Electrolysis", desc: "Q = It, m = ItM/(nF) — smelting and plating." },
    ],
  },
  {
    id: "nuclear",
    title: "Nuclear Lab",
    chapters: "Ch.19",
    blurb: "U-235 fission chain reaction with control rods, first-order decay kinetics, and α/β/γ deflection in crossed fields.",
    variants: [
      { key: "chain", label: "Fission chain reaction", desc: "Critical mass, k_eff and control rods." },
      { key: "decay", label: "Half-life decay", desc: "N = N₀(1/2)^(t/t½) with live activity." },
      { key: "deflect", label: "Radiation deflector", desc: "Separate α, β and γ by charge-to-mass." },
    ],
  },
  {
    id: "band",
    title: "Band Gap & LED",
    chapters: "Ch.21",
    blurb: "Valence/conduction bands, thermal carrier promotion, n- and p-type doping and a forward-biased junction emitting λ = 1240/E_g.",
  },
  {
    id: "macro",
    title: "Biomolecule Lab",
    chapters: "Ch.24 · Ch.25",
    blurb: "Addition polymerisation zipper, protein α-helix folding and thermal denaturation, and DNA base-pair replication.",
    variants: [
      { key: "polymer", label: "Polymerisation zipper", desc: "Radical chain growth of ethylene." },
      { key: "fold", label: "Protein folding", desc: "Native fold vs denatured coil." },
      { key: "dna", label: "DNA base pairing", desc: "A·T and G≡C complementarity." },
    ],
  },
];

/** Chapter → sims available for the "watch it again" shortcut. */
export const CHAPTER_SIMS: Record<number, { id: SimId; variant?: string }[]> = {
  1: [{ id: "bench" }],
  2: [{ id: "crt" }, { id: "rutherford" }, { id: "millikan" }],
  3: [{ id: "vessel" }],
  4: [{ id: "precip" }, { id: "titration" }],
  5: [{ id: "gas", variant: "kmt" }, { id: "gas", variant: "effusion" }, { id: "plot", variant: "phase" }],
  6: [{ id: "plot", variant: "heating" }, { id: "reactor", variant: "kinetics" }],
  7: [{ id: "orbital", variant: "wave" }, { id: "orbital", variant: "emission" }, { id: "orbital", variant: "cloud" }],
  8: [{ id: "trends" }, { id: "orbital", variant: "aufbau" }],
  9: [{ id: "bond", variant: "well" }, { id: "bond", variant: "en" }, { id: "bond", variant: "resonance" }],
  10: [{ id: "vsepr" }, { id: "bond", variant: "mo" }, { id: "bond", variant: "hybrid" }],
  11: [{ id: "gas", variant: "imf" }, { id: "lattice" }, { id: "plot", variant: "phase" }, { id: "plot", variant: "clausius" }],
  12: [{ id: "gas", variant: "osmosis" }, { id: "plot", variant: "raoult" }],
  13: [{ id: "reactor", variant: "kinetics" }, { id: "plot", variant: "ratelaws" }, { id: "plot", variant: "arrhenius" }],
  14: [{ id: "reactor", variant: "equilibrium" }],
  15: [{ id: "titration" }],
  16: [{ id: "titration" }, { id: "plot", variant: "raoult" }],
  17: [{ id: "plot", variant: "gibbs" }],
  18: [{ id: "cell", variant: "galvanic" }, { id: "cell", variant: "electrolytic" }],
  19: [{ id: "nuclear", variant: "chain" }, { id: "nuclear", variant: "decay" }, { id: "nuclear", variant: "deflect" }],
  20: [{ id: "orbital", variant: "emission" }, { id: "plot", variant: "clausius" }],
  21: [{ id: "band" }, { id: "cell", variant: "electrolytic" }, { id: "lattice" }],
  22: [{ id: "reactor", variant: "equilibrium" }, { id: "plot", variant: "gibbs" }],
  23: [{ id: "orbital", variant: "cloud" }, { id: "bond", variant: "en" }],
  24: [{ id: "bond", variant: "resonance" }, { id: "macro", variant: "polymer" }],
  25: [{ id: "macro", variant: "polymer" }, { id: "macro", variant: "fold" }, { id: "macro", variant: "dna" }],
};
