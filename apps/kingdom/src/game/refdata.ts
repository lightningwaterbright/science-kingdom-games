/* ═══════════════════════════════════════════════════════════════════════════
   REFERENCE DATA — the two in-game libraries that fuse the source games:
   • the FORMULARIUM (materials science, from the Chronos materials course)
   • the PERIODIC TABLE shelf (chemistry, from Project Valence)
   Both are unlocked progressively: formulas arrive when you SPARE a monster.
   ═══════════════════════════════════════════════════════════════════════════ */

export interface FormulaRow {
  id: string;
  sector: string;
  name: string;
  formula: string;
  variables: string;
  /** the exam trap this formula is famous for */
  trap: string;
}

export const FORMULAS: FormulaRow[] = [
  {
    id: "eng-strain",
    sector: "Sector 1 · Mechanics",
    name: "Engineering stress & strain",
    formula: "σ = F / A₀    ε = ΔL / L₀",
    variables: "F force [N], A₀ original cross-section [m²], L₀ gauge length [m], ΔL elongation [m]",
    trap: "A₀ is the ORIGINAL area. Using the instantaneous area gives true stress, not engineering stress.",
  },
  {
    id: "hooke",
    sector: "Sector 1 · Mechanics",
    name: "Hooke's law & shear modulus",
    formula: "σ = E·ε    τ = G·γ    G = E / [2(1+ν)]",
    variables: "E Young's modulus [Pa], G shear modulus, ν Poisson ratio (–)",
    trap: "Stiffness E is set by atomic bonding — cold work and heat treatment do not change it.",
  },
  {
    id: "poisson",
    sector: "Sector 1 · Mechanics",
    name: "Poisson contraction",
    formula: "ν = −ε_trans / ε_long    Δd = d₀·ε_trans    ΔV/V₀ ≈ ε_long(1−2ν)",
    variables: "ε_trans transverse strain, ε_long axial strain",
    trap: "Tension makes a bar longer AND thinner, so Δd is negative. Report the sign asked for.",
  },
  {
    id: "resilience",
    sector: "Sector 1 · Mechanics",
    name: "Modulus of resilience",
    formula: "U_r = ½σ_y ε_y = σ_y² / (2E)",
    variables: "σ_y yield strength [Pa], E Young's modulus",
    trap: "High resilience needs a HIGH yield strength and a LOW modulus — spring steel, not glass.",
  },
  {
    id: "true-stress",
    sector: "Sector 1 · Mechanics",
    name: "True stress & true strain",
    formula: "σ_true = σ_eng(1+ε_eng)    ε_true = ln(1+ε_eng)",
    variables: "valid up to the onset of necking",
    trap: "The true curve keeps rising past the UTS; engineering stress falls because the area shrinks.",
  },
  {
    id: "hollomon",
    sector: "Sector 1 · Mechanics",
    name: "Hollomon hardening & Considère",
    formula: "σ_true = K·ε_trueⁿ    necking starts at ε_true = n",
    variables: "K strength coefficient [MPa], n strain-hardening exponent (–)",
    trap: "The Considère criterion gives ε = n, not ε = 1/n.",
  },
  {
    id: "schmid",
    sector: "Sector 4 · Dislocations",
    name: "Schmid resolved shear stress",
    formula: "τ_RSS = σ·cosφ·cosλ    m = cosφcosλ ≤ 0.5",
    variables: "φ angle between load and slip-plane normal, λ angle between load and slip direction",
    trap: "A single crystal yields when τ_RSS reaches τ_CRSS, so the weakest orientation (m = 0.5) goes first.",
  },
  {
    id: "diffusion",
    sector: "Sector 4 · Dislocations",
    name: "Arrhenius diffusion",
    formula: "D = D₀·exp(−Q/(RT))    x ≈ √(Dt)",
    variables: "Q activation energy [J/mol], R = 8.314 J/(mol·K), T absolute temperature [K]",
    trap: "T must be in KELVIN. Doubling °C is not doubling diffusion.",
  },
  {
    id: "fcc-bcc",
    sector: "Sector 2 · Atomic matrix",
    name: "Cubic cell geometry",
    formula: "FCC: a√2 = 4R, APF 0.74, CN 12   ·   BCC: a√3 = 4R, APF 0.68, CN 8",
    variables: "a lattice parameter, R atomic radius, APF packing factor, CN coordination number",
    trap: "BCC atoms touch along the body diagonal (√3), FCC along the face diagonal (√2).",
  },
  {
    id: "miller",
    sector: "Sector 2 · Atomic matrix",
    name: "Miller indices",
    formula: "planes (h k l) = reciprocals of intercepts · directions [u v w] = smallest integers",
    variables: "intercepts measured in units of a, b, c",
    trap: "Round brackets are planes, square brackets are directions. Never mix them.",
  },
  {
    id: "hooke-p",
    sector: "Sector 2 · Atomic matrix",
    name: "Potential well → properties",
    formula: "F(r) = dE/dr    E ∝ (d²E/dr²)|r₀",
    variables: "E(r) interatomic potential, r₀ equilibrium spacing",
    trap: "A deep well = high melting point; a steep well = high stiffness; an asymmetric well = thermal expansion.",
  },
  {
    id: "thermal-exp",
    sector: "Sector 3 · Thermal & electrical",
    name: "Thermal expansion & restrained stress",
    formula: "ε_th = α·ΔT    σ_th = −E·α·ΔT",
    variables: "α linear expansion coefficient [1/K], ΔT in K (same size as °C steps)",
    trap: "Restrained expansion gives COMPRESSION (negative sign). Subtract any expansion gap first.",
  },
  {
    id: "fourier",
    sector: "Sector 3 · Thermal & electrical",
    name: "Fourier conduction & resistance",
    formula: "q = −k·dT/dx    R = ρL/A",
    variables: "k conductivity [W/(m·K)], ρ resistivity [Ω·m]",
    trap: "Metals conduct heat and charge with the SAME free electrons (Wiedemann–Franz).",
  },
  {
    id: "band",
    sector: "Sector 3 · Thermal & electrical",
    name: "Band gap logic",
    formula: "conductor E_g ≈ 0 · semiconductor E_g < 2.5 eV · insulator E_g > 4 eV",
    variables: "E_g forbidden gap between valence and conduction band",
    trap: "Doping does not widen the gap; it plants donor/acceptor levels inside it.",
  },
  {
    id: "rule-of-mixtures",
    sector: "Sector 5 · Polymers & composites",
    name: "Composite rule of mixtures",
    formula: "E_c = f·E_f + (1−f)·E_m   (iso-strain)    σ_c = f·σ_f + (1−f)σ_m",
    variables: "f fibre volume fraction, E_f fibre modulus, E_m matrix modulus",
    trap: "Iso-strain (fibres parallel to load) gives the upper bound; iso-stress gives the lower bound.",
  },
  {
    id: "polymer",
    sector: "Sector 5 · Polymers & composites",
    name: "Polymer state",
    formula: "T < T_g: glassy · T_g < T < T_m: rubbery · crosslinks: thermoset",
    variables: "T_g glass transition temperature",
    trap: "Above T_g a polymer does not melt — it softens into a rubbery plateau until T_m.",
  },
  {
    id: "stress-conc",
    sector: "Sector 6 · Failure",
    name: "Stress concentration",
    formula: "K_t = σ_max / σ_nom ≈ 1 + 2√(a/r)",
    variables: "a crack half-length, r tip radius",
    trap: "Sharp, long flaws multiply stress. A round hole is gentle; a hairline crack is a knife.",
  },
  {
    id: "fracture",
    sector: "Sector 6 · Failure",
    name: "Fracture toughness",
    formula: "K_I = Y·σ·√(πa)    failure when K_I ≥ K_IC",
    variables: "Y geometry factor, a crack length, K_IC plane-strain toughness [MPa√m]",
    trap: "You cannot raise K_IC by polishing. Toughness is a material property — pick a tougher alloy.",
  },
  {
    id: "paris",
    sector: "Sector 6 · Failure",
    name: "Fatigue (Paris law)",
    formula: "da/dN = C(ΔK)^m    ΔK = Y·Δσ·√(πa)",
    variables: "da/dN crack growth per cycle, C and m material constants",
    trap: "Fatigue needs a CYCLIC load and almost no visible deformation — failures look sudden.",
  },
  {
    id: "creep",
    sector: "Sector 6 · Failure",
    name: "Creep strain rate",
    formula: "dε/dt = A·σⁿ·exp(−Q/(RT))",
    variables: "n stress exponent, Q activation energy, T absolute [K]",
    trap: "Creep is a HIGH-temperature, constant-load phenomenon — irrelevant at room temperature for steel.",
  },
  {
    id: "nernst",
    sector: "Sector 7 · Corrosion",
    name: "Cell potential & Gibbs energy",
    formula: "E°_cell = E°_cathode − E°_anode    ΔG° = −nFE°_cell",
    variables: "n electrons transferred, F = 96 485 C/mol",
    trap: "A POSITIVE E°_cell means spontaneous. The more negative E° is the ANODE — it dissolves.",
  },
  {
    id: "faraday",
    sector: "Sector 7 · Corrosion",
    name: "Faraday's corrosion rate",
    formula: "m = (M·I·t)/(n·F)",
    variables: "M molar mass [g/mol], I current [A], t time [s], n electrons",
    trap: "Corrosion rate scales with the current, and the current scales with the wetted area.",
  },
  {
    id: "galvanic",
    sector: "Sector 7 · Corrosion",
    name: "Galvanic series rule",
    formula: "far apart in the series + electrolyte bridge = fast corrosion of the less noble metal",
    variables: "e.g. Mg–Fe couple: Mg becomes the sacrificial anode",
    trap: "Sacrificial anodes protect by corroding themselves. That is the point.",
  },
  {
    id: "gibbs",
    sector: "The Core · Equilibrium",
    name: "Gibbs energy & equilibrium",
    formula: "ΔG° = ΔH° − TΔS°    equilibrium when ΔG = 0, Q = K",
    variables: "ΔG° < 0 spontaneous forward, ΔG° > 0 spontaneous reverse, ΔG° = 0 at equilibrium",
    trap: "Equilibrium is NOT zero reaction. It is equal forward and reverse rates — the reaction never stops.",
  },
  {
    id: "sigfig",
    sector: "Basement · Measurement",
    name: "Significant figures",
    formula: "× and ÷: fewest sig figs · + and −: fewest decimals · log: decimals = sig figs",
    variables: "leading zeros never count; trailing zeros after a decimal point always do",
    trap: "pH = 3.50 has TWO significant figures: only the decimals are significant.",
  },
  {
    id: "density",
    sector: "Basement · Measurement",
    name: "Density & unit conversion",
    formula: "ρ = m/V    1 in = 2.54 cm    1 kgf = 9.807 N    1 eV = 1.602×10⁻¹⁹ J",
    variables: "ρ [g/cm³], m [g], V [cm³]",
    trap: "Write the units of every answer. A missing unit is a wrong answer, even with the right digits.",
  },
  {
    id: "ideal-gas",
    sector: "Basement · Measurement",
    name: "Ideal gas law",
    formula: "PV = nRT    R = 0.08206 L·atm/(mol·K) = 8.314 J/(mol·K)",
    variables: "T in kelvin, V in litres when R is in L·atm",
    trap: "Pick the R that matches your units. Mixing R forms is the classic stoich wipe-out.",
  },
  {
    id: "vsepr",
    sector: "Sector 2 · Atomic matrix",
    name: "VSEPR shapes",
    formula: "2 domains linear · 3 trigonal planar · 4 tetrahedral · 5 trigonal bipyramidal · 6 octahedral",
    variables: "domains = bonds + lone pairs on the central atom",
    trap: "Count domains, not bonds. Two lone pairs bend water to 104.5°.",
  },
  {
    id: "reaction",
    sector: "Basement · Measurement",
    name: "Stoichiometry & limiting reagent",
    formula: "moles = m/M    limiting reagent = smallest (mol ÷ coefficient)",
    variables: "M molar mass [g/mol]",
    trap: "Mass is not the limiting factor — moles divided by the coefficient is.",
  },
  {
    id: "thermo",
    sector: "Basement · Measurement",
    name: "Enthalpy, entropy, Gibbs",
    formula: "ΔG° = ΔH° − TΔS°    ΔH° = ΣΔH_f°(products) − ΣΔH_f°(reactants)",
    variables: "ΔG° < 0 → spontaneous",
    trap: "A reaction can be cold to the touch (endothermic) and still spontaneous if entropy wins.",
  },
];

export interface ElementRow {
  z: number;
  sym: string;
  name: string;
  mass: number;
  cat: "metal" | "nonmetal" | "metalloid" | "noble" | "transition";
}

export const ELEMENTS: ElementRow[] = [
  { z: 1, sym: "H", name: "Hydrogen", mass: 1.008, cat: "nonmetal" },
  { z: 2, sym: "He", name: "Helium", mass: 4.003, cat: "noble" },
  { z: 3, sym: "Li", name: "Lithium", mass: 6.94, cat: "metal" },
  { z: 4, sym: "Be", name: "Beryllium", mass: 9.012, cat: "metal" },
  { z: 5, sym: "B", name: "Boron", mass: 10.81, cat: "metalloid" },
  { z: 6, sym: "C", name: "Carbon", mass: 12.011, cat: "nonmetal" },
  { z: 7, sym: "N", name: "Nitrogen", mass: 14.007, cat: "nonmetal" },
  { z: 8, sym: "O", name: "Oxygen", mass: 15.999, cat: "nonmetal" },
  { z: 9, sym: "F", name: "Fluorine", mass: 18.998, cat: "nonmetal" },
  { z: 10, sym: "Ne", name: "Neon", mass: 20.18, cat: "noble" },
  { z: 11, sym: "Na", name: "Sodium", mass: 22.99, cat: "metal" },
  { z: 12, sym: "Mg", name: "Magnesium", mass: 24.305, cat: "metal" },
  { z: 13, sym: "Al", name: "Aluminium", mass: 26.982, cat: "metal" },
  { z: 14, sym: "Si", name: "Silicon", mass: 28.085, cat: "metalloid" },
  { z: 15, sym: "P", name: "Phosphorus", mass: 30.974, cat: "nonmetal" },
  { z: 16, sym: "S", name: "Sulfur", mass: 32.06, cat: "nonmetal" },
  { z: 17, sym: "Cl", name: "Chlorine", mass: 35.45, cat: "nonmetal" },
  { z: 18, sym: "Ar", name: "Argon", mass: 39.948, cat: "noble" },
  { z: 19, sym: "K", name: "Potassium", mass: 39.098, cat: "metal" },
  { z: 20, sym: "Ca", name: "Calcium", mass: 40.078, cat: "metal" },
  { z: 22, sym: "Ti", name: "Titanium", mass: 47.867, cat: "transition" },
  { z: 24, sym: "Cr", name: "Chromium", mass: 51.996, cat: "transition" },
  { z: 25, sym: "Mn", name: "Manganese", mass: 54.938, cat: "transition" },
  { z: 26, sym: "Fe", name: "Iron", mass: 55.845, cat: "transition" },
  { z: 27, sym: "Co", name: "Cobalt", mass: 58.933, cat: "transition" },
  { z: 28, sym: "Ni", name: "Nickel", mass: 58.693, cat: "transition" },
  { z: 29, sym: "Cu", name: "Copper", mass: 63.546, cat: "transition" },
  { z: 30, sym: "Zn", name: "Zinc", mass: 65.38, cat: "transition" },
  { z: 33, sym: "As", name: "Arsenic", mass: 74.922, cat: "metalloid" },
  { z: 47, sym: "Ag", name: "Silver", mass: 107.87, cat: "transition" },
  { z: 50, sym: "Sn", name: "Tin", mass: 118.71, cat: "transition" },
  { z: 74, sym: "W", name: "Tungsten", mass: 183.84, cat: "transition" },
  { z: 78, sym: "Pt", name: "Platinum", mass: 195.08, cat: "transition" },
  { z: 79, sym: "Au", name: "Gold", mass: 196.97, cat: "transition" },
  { z: 82, sym: "Pb", name: "Lead", mass: 207.2, cat: "metal" },
  { z: 92, sym: "U", name: "Uranium", mass: 238.029, cat: "transition" },
];

export const ELEMENT_CAT_COLOR: Record<ElementRow["cat"], string> = {
  metal: "#7fe4ff",
  nonmetal: "#b6ff5a",
  metalloid: "#ffd166",
  noble: "#d3a4ff",
  transition: "#ff9d7a",
};
