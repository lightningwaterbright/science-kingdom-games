import type { Chapter } from "./types";
import { SIM_GOALS } from "./types";
import { choice, clean, mm, numeric, tpl, MM } from "./helpers";

/* ═══════════════════════════════════════════════════════════════════════════
   ARC III — THE QUANTUM LENS (Chapters 7–11)
   ═══════════════════════════════════════════════════════════════════════════ */

const H = 6.626e-34;
const C = 2.998e8;
const NA = 6.022e23;
const RH = 1.09678e7;

/* ─────────────────── CHAPTER 7 · QUANTUM THEORY ─────────────────────────── */

const ch7: Chapter = {
  id: 7,
  arc: 3,
  title: "Quantum Theory and the Electronic Structure of Atoms",
  subtitle: "Build the spectrometer and the first crude laser; signal the mountain outposts",
  crisis:
    "The outposts beyond the pass cannot be reached by runner in winter. You need light that carries a message: a spectrometer to identify salvageable elements by their emission lines, and a primitive laser whose colour you can predict from an energy gap. To do that you must accept something the Order calls heresy — that energy comes in packets.",
  invention: {
    name: "Prism Spectrometer & Signalling Laser",
    icon: "🔦",
    desc: "A collimated slit, a scavenged prism and a photographic plate that reads elemental fingerprints; plus a ruby-style pumped cavity emitting a chosen wavelength.",
  },
  prerequisites: [1, 2, 3, 4, 5, 6],
  elementBadges: ["H", "He", "Ne"],
  sections: [
    "7.1 The nature of light: wavelength, frequency, amplitude; the electromagnetic spectrum",
    "7.2 Planck's quantum theory and blackbody radiation; E = hν",
    "7.3 The photoelectric effect and photons",
    "7.4 Bohr's theory of the hydrogen line spectrum; quantised energy levels",
    "7.5 The dual nature of the electron: de Broglie wavelength; Heisenberg uncertainty principle",
    "7.6 The Schrödinger equation and quantum numbers (n, l, m_l, m_s)",
    "7.7 Atomic orbitals: shapes of s, p, d; radial distribution and nodes",
    "7.8 Electron configuration: Pauli exclusion, Hund's rule, the Aufbau principle; anomalies (Cr, Cu)",
    "7.9 Quantum dots and the size-dependent emission of nanomaterials",
  ],
  equations: [
    { eq: "c = λν", name: "Wave relation", note: "c = 2.998 × 10⁸ m/s. Frequency and wavelength are inversely locked." },
    { eq: "E = hν = hc/λ", name: "Photon energy", note: "h = 6.626 × 10⁻³⁴ J·s. Energy is quantised: one photon, one packet." },
    { eq: "ΔE = hν = 2.179 × 10⁻¹⁸ J (1/n_f² − 1/n_i²)", name: "Hydrogen transitions", note: "Emission when n_i > n_f; the sign of ΔE is negative for emission." },
    { eq: "λ = h/mu", name: "de Broglie wavelength", note: "Matter has a wavelength; for a 1 kg object it is unmeasurably small." },
    { eq: "Δx·Δp ≥ ħ/2 = h/4π", name: "Heisenberg uncertainty", note: "Not a measurement defect — a property of waves." },
    { eq: "KE_ejected = hν − Φ", name: "Photoelectric effect", note: "Below the threshold frequency NO electrons leave, however bright the light." },
  ],
  vocab: [
    { term: "Quantum", def: "The smallest indivisible packet of a quantity — energy comes in units of hν." },
    { term: "Ground / excited state", def: "Lowest energy configuration vs any higher one; relaxation emits a photon." },
    { term: "Principal quantum number n", def: "Shell and energy (1, 2, 3 …); size of the orbital." },
    { term: "Azimuthal quantum number l", def: "Subshell shape, 0 to n−1 (s, p, d, f)." },
    { term: "Magnetic quantum number m_l", def: "Orbital orientation, −l to +l." },
    { term: "Spin quantum number m_s", def: "+½ or −½; two electrons per orbital maximum (Pauli)." },
    { term: "Node", def: "A region of zero probability; radial nodes = n − l − 1, angular nodes = l." },
  ],
  traps: [
    "l can never equal n: allowed l values run 0 … n−1. The set (n=2, l=2) does not exist.",
    "m_l runs from −l to +l inclusive, so a d subshell has 5 orbitals, not 4.",
    "Emission ΔE is NEGATIVE (the atom loses energy) but the photon's energy is positive.",
    "Intensity does not eject electrons below the threshold frequency; frequency does. Brighter red light still gives nothing.",
    "Cr is [Ar]3d⁵4s¹ and Cu is [Ar]3d¹⁰4s¹ — half-filled and filled subshell stability beats the naive Aufbau order.",
    "Electrons are removed from 4s BEFORE 3d when forming cations (Fe²⁺ = [Ar]3d⁶, not 3d⁴4s²).",
  ],
  coldOpen: [
    { s: "tala", t: "The pass is closed until spring. If the outposts cannot see a signal, they will burn their seed grain and walk out here starving.", e: "grim" },
    { s: "kira", t: "Then we make light that cannot be mistaken for a star. Every element emits specific wavelengths — a fingerprint. I want a prism, a slit and a plate.", e: "hype" },
    { s: "bram", t: "WAIT — WHY does a gas only give certain colours? Fire is fire. It should be a smear of everything.", e: "shock" },
    { s: "kira", t: "Because the electron is a standing wave around the nucleus, and a standing wave only fits at certain sizes. Wrong size, and the wave cancels ITSELF out. The colours you see are the allowed jumps between those sizes.", e: "think" },
    { s: "bram", t: "The atom is a drum that can only play certain notes.", e: "calm" },
    { s: "kira", t: "BRAM. That is the single best analogy anyone has ever given in this basement. 10 BILLION PERCENT VERIFIED.", e: "hype" },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "Four tabs in the orbital lab: the standing wave that explains quantisation, the emission ladder, the probability cloud, and the Aufbau box where Pauli will slap your hand.", e: "think" },
    ],
    sims: [
      { id: "orbital", variant: "wave", title: "de Broglie Standing Wave", why: "Slide n off an integer and watch the wave cancel itself — quantisation without a rule book." },
      { id: "orbital", variant: "emission", title: "Emission Spectrum", why: "Click n_i → n_f, watch the exact-wavelength photon fly and light its line on the spectrum." },
      { id: "orbital", variant: "cloud", title: "Probability Density Cloud", why: "Sample |ψ|² for s, p and d orbitals and count nodes." },
      { id: "orbital", variant: "aufbau", title: "Aufbau / Hund / Pauli Filler", why: "Place two spin-up electrons in one box and watch the Pauli rejection flash." },
    ],
    objectives: [
      { id: SIM_GOALS.orbital[0], text: "Fire a Balmer-series photon (n_f = 2) and read its wavelength off the spectrum strip.", sim: "orbital" },
      { id: SIM_GOALS.orbital[1], text: "Render a d-orbital cloud (l = 2) and count its angular and radial nodes.", sim: "orbital" },
      { id: SIM_GOALS.orbital[2], text: "Attempt a Pauli violation — two same-spin electrons in one orbital — and observe the rejection.", sim: "orbital" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "Your spectrometer needs a calibration. Give me the exact wavelengths of hydrogen's visible lines and I will grind the scale onto the plate.", e: "smug" },
    ],
    puzzle: {
      kind: "sequence",
      brief: "Calibrate the spectrometer: put the steps of reading an emission fingerprint in the correct order.",
      steps: [
        "1. Collimate the lamp's light through a narrow slit.",
        "2. Disperse it with the prism so each wavelength takes a different path.",
        "3. Record line positions on the plate and measure them against a known scale.",
        "4. Convert each position to a wavelength λ.",
        "5. Convert λ to photon energy E = hc/λ.",
        "6. Match the energy differences to 2.179 × 10⁻¹⁸ J (1/n_f² − 1/n_i²) to identify the element.",
      ],
      shuffled: [
        "5. Convert λ to photon energy E = hc/λ.",
        "1. Collimate the lamp's light through a narrow slit.",
        "6. Match the energy differences to 2.179 × 10⁻¹⁸ J (1/n_f² − 1/n_i²) to identify the element.",
        "3. Record line positions on the plate and measure them against a known scale.",
        "2. Disperse it with the prism so each wavelength takes a different path.",
        "4. Convert each position to a wavelength λ.",
      ],
      trap: "You cannot convert a position to an energy (step 5) before it has become a wavelength (step 4), and identification (6) requires energies, not colours.",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "Energy that comes in packets? Absurd. Energy is a fluid, like phlogiston, like heat, like my patience.", e: "smug" },
      { s: "kira", t: "Then explain why dim ULTRAVIOLET light throws electrons off zinc and blazing red light throws none. Your fluid cannot. Photons can.", e: "hype" },
    ],
    problems: [
      tpl("c7-p1", "Photon energy from wavelength", "E = hc/λ", 2, (rng) => {
        const lam = rng.pick([486.1, 656.3, 434.0, 589.0, 404.7, 546.1]);
        const E = (H * C) / (lam * 1e-9);
        return numeric("c7-p1", "Photon energy from wavelength", "E = hc/λ", {
          prompt: `The spectrometer records a bright line at ${lam} nm. Compute the energy of one photon of this light in joules (enter as a coefficient × 10⁻¹⁹, e.g. 4.09).`,
          givens: `E = hc/λ · h = 6.626 × 10⁻³⁴ J·s · c = 2.998 × 10⁸ m/s · λ = ${lam} nm = ${(lam * 1e-9).toExponential(3)} m`,
          answer: E * 1e19,
          unit: "×10⁻¹⁹ J",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Convert nm to m first (×10⁻⁹), then divide hc by that. Energy and wavelength are inversely related.",
            `E = (6.626e-34 × 2.998e8)/(${lam}e-9) J.`,
            `hc = 1.986e-25 J·m → E = 1.986e-25/${(lam * 1e-9).toExponential(3)} = ${E.toExponential(3)} J = ${(E * 1e19).toFixed(2)} × 10⁻¹⁹ J.`,
          ],
          steps: [`λ = ${(lam * 1e-9).toExponential(3)} m`, `E = hc/λ = ${E.toExponential(3)} J`, `= ${(E * 1e19).toFixed(2)} × 10⁻¹⁹ J ≈ ${(E / 1.602e-19).toFixed(2)} eV`],
          trap: "Forgetting the nm → m conversion gives an answer 10⁹ times too large.",
        });
      }),
      tpl("c7-p2", "Hydrogen transition wavelength", "Bohr model", 3, (rng) => {
        const pairs: [number, number][] = [[3, 2], [4, 2], [5, 2], [4, 1], [3, 1], [5, 3]];
        const [ni, nf] = rng.pick(pairs);
        const lam = 1e9 / (RH * (1 / (nf * nf) - 1 / (ni * ni)));
        const dE = 2.179e-18 * (1 / (nf * nf) - 1 / (ni * ni));
        return numeric("c7-p2", "Hydrogen transition wavelength", "Bohr model", {
          prompt: `An electron in hydrogen falls from n = ${ni} to n = ${nf}. Compute the wavelength of the emitted photon in nm.`,
          givens: `1/λ = R_H(1/n_f² − 1/n_i²) · R_H = 1.09678 × 10⁷ m⁻¹ · ΔE = −${dE.toExponential(3)} J`,
          answer: lam,
          unit: "nm",
          sigFigs: 4,
          relTol: 0.02,
          tiers: [
            "Use the Rydberg relation with n_f as the LOWER level. The result comes out in metres — convert to nm at the end.",
            `1/λ = 1.09678e7 × (1/${nf}² − 1/${ni}²) = 1.09678e7 × ${(1 / (nf * nf) - 1 / (ni * ni)).toFixed(5)} m⁻¹.`,
            `1/λ = ${(RH * (1 / (nf * nf) - 1 / (ni * ni))).toExponential(4)} m⁻¹ → λ = ${lam.toFixed(1)} nm (${nf === 2 ? "Balmer, visible" : nf === 1 ? "Lyman, UV" : "Paschen, IR"}).`,
          ],
          steps: [`1/n_f² − 1/n_i² = ${(1 / (nf * nf) - 1 / (ni * ni)).toFixed(5)}`, `1/λ = ${(RH * (1 / (nf * nf) - 1 / (ni * ni))).toExponential(4)} m⁻¹`, `λ = ${lam.toFixed(1)} nm`, `ΔE = ${dE.toExponential(3)} J = ${(dE / 1.602e-19).toFixed(2)} eV`],
          trap: "n_f = 1 gives UV (Lyman), n_f = 2 gives visible (Balmer), n_f = 3 gives IR (Paschen). The series, not the colour, tells you where the electron landed.",
        });
      }),
      tpl("c7-p3", "de Broglie wavelength", "wave–particle duality", 2, (rng) => {
        const m = rng.pick([9.109e-31, 1.675e-27]);
        const label = m < 1e-30 ? "electron" : "neutron";
        const u = rng.pick([1.0e6, 2.2e6, 5.0e5, 1.4e7]);
        const lam = H / (m * u);
        return numeric("c7-p3", "de Broglie wavelength", "wave–particle duality", {
          prompt: `Compute the de Broglie wavelength in metres of a ${label} travelling at ${u.toExponential(1)} m/s. (Enter the coefficient of ×10⁻¹⁰ m, i.e. in Ångström-scale units: λ/1e-10.)`,
          givens: `λ = h/mu · h = 6.626 × 10⁻³⁴ J·s · m = ${m.toExponential(3)} kg`,
          answer: lam / 1e-10,
          unit: "×10⁻¹⁰ m",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Only tiny masses have measurable wavelengths. Divide Planck's constant by momentum (m·u).",
            `λ = 6.626e-34/(${m.toExponential(3)} × ${u.toExponential(1)}).`,
            `λ = ${lam.toExponential(3)} m = ${(lam / 1e-10).toFixed(2)} × 10⁻¹⁰ m — comparable to atomic spacing, which is exactly why electron microscopes and neutron diffraction work.`,
          ],
          steps: [`p = mu = ${(m * u).toExponential(3)} kg·m/s`, `λ = h/p = ${lam.toExponential(3)} m`],
          trap: "A baseball's de Broglie wavelength is ~10⁻³⁴ m — real, and utterly undetectable.",
        });
      }),
      tpl("c7-p4", "Photoelectric threshold", "photoelectric effect", 3, (rng) => {
        const phi = rng.pick([4.3, 2.3, 3.7, 5.1]);
        const metal = phi > 5 ? "platinum" : phi > 4 ? "zinc" : phi > 3 ? "copper" : "sodium";
        const nu0 = (phi * 1.602e-19) / H;
        const lamMax = (C / nu0) * 1e9;
        return numeric("c7-p4", "Photoelectric threshold", "photoelectric effect", {
          prompt: `${metal} has a work function of ${phi} eV. What is the LONGEST wavelength (in nm) of light that can still eject an electron?`,
          givens: `Φ = hν₀ → ν₀ = Φ/h · λ_max = c/ν₀ · 1 eV = 1.602 × 10⁻¹⁹ J`,
          answer: lamMax,
          unit: "nm",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "The threshold is where the photon energy exactly equals the work function, so the ejected electron has zero kinetic energy.",
            `Convert ${phi} eV to joules (× 1.602e-19), then ν₀ = Φ/h, then λ = c/ν₀ (in m) and × 10⁹ for nm.`,
            `Φ = ${(phi * 1.602e-19).toExponential(3)} J → ν₀ = ${(nu0).toExponential(3)} Hz → λ_max = ${lamMax.toFixed(1)} nm.`,
          ],
          steps: [`Φ = ${phi} × 1.602e-19 = ${(phi * 1.602e-19).toExponential(3)} J`, `ν₀ = Φ/h = ${nu0.toExponential(3)} s⁻¹`, `λ_max = c/ν₀ = ${lamMax.toFixed(1)} nm`],
          trap: "Below the threshold frequency, NO amount of intensity ejects electrons — the observation that killed classical wave theory.",
        });
      }),
      tpl("c7-p5", "Valid quantum numbers", "quantum numbers", 1, (rng) => {
        const pool = [
          { set: "(3, 2, −2, +½)", ok: true, why: "l = 2 ≤ n−1 = 2 ✓, m_l = −2 within ±2 ✓, m_s = +½ ✓ — a valid 3d electron." },
          { set: "(2, 2, 0, −½)", ok: false, why: "l must be ≤ n−1; for n = 2 the maximum l is 1, so a '2d' electron cannot exist." },
          { set: "(4, 3, −4, +½)", ok: false, why: "m_l must satisfy −l ≤ m_l ≤ +l; for l = 3, m_l = −4 is impossible." },
          { set: "(1, 0, 0, −½)", ok: true, why: "The 1s orbital: n = 1, l = 0, m_l = 0, either spin — valid." },
          { set: "(3, 1, −1, 0)", ok: false, why: "m_s can only be +½ or −½; zero spin does not exist for an electron." },
        ];
        const p = rng.pick(pool);
        const VALID = "Valid — it obeys all four quantum-number rules";
        const distractors = [
          "Invalid — l cannot equal or exceed n (no such subshell exists)",
          "Invalid — m_l lies outside the range −l to +l",
          "Invalid — m_s must be +½ or −½, never zero or an integer",
        ];
        const opts = p.ok
          ? rng.shuffled([VALID, ...distractors])
          : rng.shuffled([VALID, p.why.includes("l must be") ? distractors[0] : p.why.includes("m_l") ? distractors[1] : distractors[2], ...distractors.filter((d) => !(p.why.includes("l must be") && d === distractors[0]) && !(p.why.includes("m_l") && d === distractors[1]) && !(p.why.includes("m_s") && d === distractors[2]))]).slice(0, 4);
        return choice("c7-p5", "Valid quantum numbers", "quantum numbers", {
          prompt: `Is this set of quantum numbers (n, l, m_l, m_s) = ${p.set} allowed for an electron in an atom? Choose the verdict AND the rule that decides it.`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(p.ok ? VALID : p.why.includes("l must be") ? distractors[0] : p.why.includes("m_l") ? distractors[1] : distractors[2]),
          tiers: [
            "Check three rules in order: l ≤ n − 1, then −l ≤ m_l ≤ +l, then m_s = ±½.",
            p.set + " → read off n and l first and test l ≤ n − 1.",
            p.why,
          ],
          steps: [p.set, p.why, p.ok ? "→ valid" : "→ invalid"],
          trap: "'2d' and '3f' do not exist; the subshell letters start one shell late (d from n = 3, f from n = 4).",
        });
      }),
      tpl("c7-p6", "Electron configuration & anomalies", "electron configuration", 2, (rng) => {
        const pool = [
          { el: "Cr (Z = 24)", cfg: "[Ar]3d⁵4s¹", why: "A half-filled d subshell is unusually stable, so one 4s electron is promoted." },
          { el: "Cu (Z = 29)", cfg: "[Ar]3d¹⁰4s¹", why: "A completely filled d subshell is stabilised, so one 4s electron drops into 3d." },
          { el: "Fe²⁺ (Z = 26)", cfg: "[Ar]3d⁶", why: "Electrons leave the 4s orbital BEFORE the 3d when forming cations." },
          { el: "S (Z = 16)", cfg: "[Ne]3s²3p⁴", why: "Straightforward Aufbau: 1s²2s²2p⁶3s²3p⁴." },
          { el: "Br⁻ (Z = 35)", cfg: "[Ar]3d¹⁰4s²4p⁶", why: "Adding one electron to bromine fills the 4p subshell, giving a krypton configuration." },
        ];
        const p = rng.pick(pool);
        const wrongs = ["[Ar]3d⁴4s²", "[Ar]4s²3d⁶", "[Ne]3s²3p⁶", "[Ar]3d¹⁰4s²"].filter((w) => w !== p.cfg);
        const opts = rng.shuffled([p.cfg, ...wrongs.slice(0, 3)]);
        return choice("c7-p6", "Electron configuration & anomalies", "electron configuration", {
          prompt: `Choose the correct ground-state electron configuration for ${p.el}.`,
          choices: opts,
          answer: opts.indexOf(p.cfg),
          tiers: [
            "Fill in energy order (1s 2s 2p 3s 3p 4s 3d 4p), then check the two famous anomalies and the cation rule.",
            "Cr and Cu break the naive order for subshell stability; transition-metal CATIONS lose 4s electrons first.",
            p.why + ` Answer: ${p.cfg}.`,
          ],
          steps: [p.el, p.why, p.cfg],
          trap: "Writing 4s before 3d in filling order is right, but removing electrons from 4s first is ALSO right — students call this a contradiction; it is simply two different energy orderings.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Light That Cannot Be Mistaken",
    mystery:
      "Chemistry in Action (flame tests and the sodium street lamp): the outpost must distinguish your signal from a natural aurora and from Vex's counterfeit flares. Identify the metal in an unknown flare salt from its dominant line, compute the energy per photon and per mole, then choose the pumping transition for the laser.",
    intro: [
      { s: "vex", t: "We light flares too, scholar. Ours burn green with the blessed copper of the temple. Yours will look the same, and the outpost will not know whom to trust.", e: "smug" },
      { s: "kira", t: "Then we choose a colour the temple cannot make. Sodium's D-line at 589 nm is a doublet no copper flare can fake, and we can PROVE its energy to three significant figures.", e: "hype" },
      { s: "tala", t: "Give me the numbers and I will grind the filter that passes only them.", e: "calm" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · identify the signal by energy",
        template: tpl("c7-b1", "Signal photon energy", "E = hc/λ", 3, () => {
          const lam = 589.0;
          const E = (H * C) / (lam * 1e-9);
          const perMol = (E * NA) / 1000;
          return numeric("c7-b1", "Signal photon energy", "E = hc/λ", {
            prompt: `The chosen signal line is ${lam} nm (sodium D). Compute the energy in kJ per MOLE of these photons.`,
            givens: `E_photon = hc/λ · E_mol = E_photon × Nₐ · Nₐ = 6.022 × 10²³ mol⁻¹`,
            answer: perMol,
            unit: "kJ/mol",
            sigFigs: 3,
            tiers: [
              "Two steps: one photon's energy, then multiply by Avogadro's number and convert J → kJ.",
              `E = (6.626e-34 × 2.998e8)/(589.0e-9) = ${E.toExponential(3)} J, then × 6.022e23 ÷ 1000.`,
              `E_mol = ${perMol.toFixed(1)} kJ/mol — this is the molar energy of the famous yellow sodium flame.`,
            ],
            steps: [`E_photon = ${E.toExponential(3)} J = ${(E / 1.602e-19).toFixed(2)} eV`, `E_mol = ${E.toExponential(3)} × 6.022e23 = ${(E * NA / 1000).toFixed(1)} kJ/mol`],
            trap: "Per-photon energies are ~10⁻¹⁹ J; per-mole they are ~10² kJ/mol. Mixing the two is a 10²¹ error.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · the laser's pumping transition",
        template: tpl("c7-b2", "Pumping transition", "Bohr model", 3, () => {
          const ni = 4;
          const nf = 2;
          const lam = 1e9 / (RH * (1 / (nf * nf) - 1 / (ni * ni)));
          return numeric("c7-b2", "Pumping transition", "Bohr model", {
            prompt: `For the calibration lamp, the strongest visible hydrogen line comes from n = ${ni} → n = ${nf}. Compute its wavelength in nm (this is the Hβ line you will etch on the plate).`,
            givens: `1/λ = R_H(1/n_f² − 1/n_i²) · R_H = 1.09678 × 10⁷ m⁻¹`,
            answer: lam,
            unit: "nm",
            sigFigs: 4,
            relTol: 0.01,
            tiers: [
              "Balmer series (n_f = 2) — the only hydrogen series in the visible range.",
              `1/λ = 1.09678e7 × (1/4 − 1/16) = 1.09678e7 × 0.1875.`,
              `1/λ = ${(RH * 0.1875).toExponential(4)} m⁻¹ → λ = ${lam.toFixed(1)} nm (blue-green Hβ).`,
            ],
            steps: [`1/4 − 1/16 = 0.1875`, `1/λ = ${(RH * 0.1875).toExponential(4)} m⁻¹`, `λ = ${lam.toFixed(1)} nm`],
            trap: "Hα (3→2) is 656.3 nm red; Hβ (4→2) is 486.1 nm blue-green. Confusing them shifts the whole calibration.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · build the laser cavity",
        puzzle: {
          kind: "sequence",
          brief: "Assemble the pumped cavity so that stimulated emission wins over absorption.",
          steps: [
            "1. Choose a gain medium with a metastable upper state (long lifetime).",
            "2. Pump energy in to create a POPULATION INVERSION (more atoms up than down).",
            "3. Place mirrors at both ends — one fully reflective, one partially.",
            "4. A spontaneously emitted photon along the axis triggers stimulated emission.",
            "5. The cascade is amplified on each pass and leaks out as a coherent beam.",
          ],
          shuffled: [
            "4. A spontaneously emitted photon along the axis triggers stimulated emission.",
            "1. Choose a gain medium with a metastable upper state (long lifetime).",
            "5. The cascade is amplified on each pass and leaks out as a coherent beam.",
            "3. Place mirrors at both ends — one fully reflective, one partially.",
            "2. Pump energy in to create a POPULATION INVERSION (more atoms up than down).",
          ],
          trap: "Without a population inversion (step 2) absorption dominates and the medium just gets warm — a laser needs more atoms upstairs than downstairs, which thermal equilibrium never gives.",
        },
      },
    ],
    outro: [
      { s: "tala", t: "The outpost answered. They saw 589 nm and knew it was us, because no copper flare can put out sodium's doublet.", e: "calm" },
      { s: "vex", t: "You have taught a village to look UP and check. That is worse than a rebellion.", e: "angry" },
      { s: "kira", t: "It is exactly a rebellion. Next: the periodic table as a PREDICTION engine, not a poster.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Prism Spectrometer & Signalling Laser. Element badges: H, He, Ne." },
    ],
    reward: "Prism Spectrometer & Signalling Laser",
  },
};

/* ─────────────── CHAPTER 8 · PERIODIC RELATIONSHIPS ─────────────────────── */

const ch8: Chapter = {
  id: 8,
  arc: 3,
  title: "Periodic Relationships Among the Elements",
  subtitle: "Predict the metals you have not found yet",
  crisis:
    "The Kingdom needs metals it does not have: a light structural metal for the glider frame, a conductor for the first grid, a getter to scrub oxygen from sealed lamps. Vex sells 'rare blessed earths' at any price. Mendeleev's trick — predict an element's properties from its position — will tell you where to dig and what to expect before the first shovel lands.",
  invention: {
    name: "The Predictive Periodic Wall & Ore Assay Station",
    icon: "🗺️",
    desc: "A wall-sized table painted in lime plaster with trends annotated, plus an assay station that identifies unknown ores by density, flame colour and reactivity.",
  },
  prerequisites: [7],
  elementBadges: ["Li", "F", "Al", "Si"],
  sections: [
    "8.1 Development of the periodic table; Mendeleev's predictions",
    "8.2 The s, p, d and f blocks; groups and periods",
    "8.3 Effective nuclear charge Z_eff = Z − S and shielding",
    "8.4 Periodic trends in atomic and ionic radius; isoelectronic series",
    "8.5 Ionisation energy: successive values and the exceptions (Be/B, N/O)",
    "8.6 Electron affinity",
    "8.7 Electronegativity and its relation to bonding",
    "8.8 Properties of the representative elements: oxides, hydrides, group reactivity",
    "8.9 The noble gases and their anomalous stability",
  ],
  equations: [
    { eq: "Z_eff = Z − S", name: "Effective nuclear charge", note: "S = shielding by inner electrons. Z_eff rises across a period, which is why radii shrink." },
    { eq: "IE₁ < IE₂ < IE₃ …", name: "Successive ionisation", note: "A huge jump appears when you start removing core electrons — that jump reveals the group number." },
    { eq: "radius ↓ across, ↑ down", name: "Atomic radius trend", note: "Across: Z_eff up, shell constant. Down: new shells, shielding up." },
    { eq: "EN ↑ across, ↓ down", name: "Electronegativity", note: "F = 3.98 is the maximum; Cs and Fr the minimum (0.79)." },
  ],
  vocab: [
    { term: "Isoelectronic series", def: "Ions with the same electron count; radius falls as nuclear charge rises (O²⁻ > F⁻ > Na⁺ > Mg²⁺ > Al³⁺)." },
    { term: "Shielding / screening", def: "Inner electrons reducing the nuclear pull felt by outer ones." },
    { term: "Ionisation energy", def: "Energy required to remove an electron from a gaseous atom — always positive." },
    { term: "Electron affinity", def: "Energy change when a gaseous atom gains an electron; more negative = keener to accept." },
    { term: "Amphoteric oxide", def: "Reacting with both acids and bases (Al₂O₃, ZnO)." },
  ],
  traps: [
    "Cations are SMALLER than their parent atom; anions are LARGER. Removing electrons reduces repulsion and raises Z_eff per electron.",
    "IE of O is LOWER than N despite the trend, because the fourth 2p electron must pair in an occupied orbital (repulsion).",
    "IE of B is LOWER than Be, because the 2p electron is higher in energy and shielded by the 2s pair.",
    "In an isoelectronic series the ion with the MOST protons is the SMALLEST.",
    "Noble gases have no meaningful electronegativity in most scales and essentially zero electron affinity.",
  ],
  coldOpen: [
    { s: "tala", t: "The glider frame needs something light and stiff. Vex offers 'blessed earth' at four winters' harvest, and it is just... dirt.", e: "angry" },
    { s: "kira", t: "Then we predict. Element thirteen is a light, stiff, oxide-passivated metal — aluminium. It sits in the table right where a metal should be light and reactive-but-protected.", e: "think" },
    { s: "bram", t: "WAIT — you can tell me what a metal is like BEFORE you dig it up? From a chart?", e: "shock" },
    { s: "kira", t: "From the CHARGE. Protons pull, inner electrons block. Every trend in that chart is one tug-of-war drawn differently. Watch it.", e: "hype" },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "Slide across period 2 and down group 1 in the orbital lab's Aufbau view, then use the curve explorer for the Arrhenius-style trend plots. Every number in the codex table came from an experiment like these.", e: "think" },
    ],
    sims: [
      { id: "trends", title: "Periodic Tug-of-War", why: "Slide across a period and down a group and watch nuclear pull fight inner-shell shielding while radius, IE₁ and electronegativity respond." },
      { id: "orbital", variant: "aufbau", title: "Aufbau Boxes", why: "Fill shells for Z = 1–32 — the shell structure that makes the table periodic." },
    ],
    objectives: [
      { id: SIM_GOALS.trends[0], text: "Slide across a period to its halogen and watch the radius shrink as Z_eff climbs.", sim: "trends" },
      { id: SIM_GOALS.trends[1], text: "Find an element whose ionisation energy dips against the trend (B, O, Al or S) and read why.", sim: "trends" },
      { id: SIM_GOALS.trends[2], text: "Go down Group 1 or 17 and watch new shielding shells outweigh the added protons.", sim: "trends" },
      { id: SIM_GOALS.orbital[2], text: "In the Aufbau boxes, try to force a third same-spin electron into a full set and trigger the Pauli rejection.", sim: "orbital" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "Prove your chart predicts. I have three unknown ore samples: density, flame colour and reactivity with acid. Tell me which is which before the assay.", e: "smug" },
    ],
    puzzle: {
      kind: "sequence",
      brief: "Run Mendeleev's prediction method on an unknown ore, in order.",
      steps: [
        "1. Determine the valence electron count from reactivity (e.g. how many H⁺ it displaces).",
        "2. Place the element in its group and period using that count and its density/molar mass.",
        "3. Read the neighbouring elements' known properties off the wall chart.",
        "4. Interpolate the missing values (melting point, oxide formula, chloride formula).",
        "5. Predict the oxide and chloride stoichiometry from the group valence.",
        "6. Test the prediction experimentally and refine the chart — Mendeleev's actual method.",
      ],
      shuffled: [
        "4. Interpolate the missing values (melting point, oxide formula, chloride formula).",
        "1. Determine the valence electron count from reactivity (e.g. how many H⁺ it displaces).",
        "6. Test the prediction experimentally and refine the chart — Mendeleev's actual method.",
        "2. Place the element in its group and period using that count and its density/molar mass.",
        "5. Predict the oxide and chloride stoichiometry from the group valence.",
        "3. Read the neighbouring elements' known properties off the wall chart.",
      ],
      trap: "Mendeleev predicted eka-silicon (germanium) with an oxide density of 4.7 g/cm³; the measured value was 4.70. Prediction without step 6 is horoscope, not chemistry.",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "A chart of elements cannot tell you where to dig. Only revelation does that.", e: "smug" },
      { s: "kira", t: "A chart of elements told us gallium's density before it was isolated — and the first measurement was wrong, so the discoverer re-measured and the chart won.", e: "hype" },
    ],
    problems: [
      tpl("c8-p1", "Ordering atomic radii", "atomic radius", 2, (rng) => {
        const sets = [
          { list: "Na, Mg, Al, Si", correct: "Si < Al < Mg < Na", why: "Across a period Z_eff rises while the shell stays the same, so the cloud is pulled in: Na 186 > Mg 160 > Al 143 > Si 117 pm." },
          { list: "Li, Na, K, Rb", correct: "Li < Na < K < Rb", why: "Down a group each element adds a whole shell: Li 152 < Na 186 < K 227 < Rb 248 pm." },
          { list: "F, Cl, Br, I", correct: "F < Cl < Br < I", why: "Halogen radii grow down the group: F 71 < Cl 99 < Br 114 < I 133 pm." },
          { list: "N, O, F, Ne", correct: "Ne < F < O < N", why: "Across period 2 the radius contracts: N 75 > O 73 > F 71 > Ne 69 pm." },
        ];
        const p = rng.pick(sets);
        const opts = rng.shuffled([p.correct, p.correct.split(" < ").reverse().join(" < "), "Al < Mg < Na < Si", "All are equal — atoms in the same period have the same size"]);
        return choice("c8-p1", "Ordering atomic radii", "atomic radius", {
          prompt: `Arrange these elements in order of INCREASING atomic radius: ${p.list}.`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(p.correct),
          tiers: [
            "Two rules only: radius DECREASES across a period (more protons, same shell) and INCREASES down a group (more shells).",
            `Identify whether ${p.list} runs across or down, then apply the correct rule.`,
            p.why,
          ],
          steps: [p.list, "across → shrink (Z_eff up); down → grow (shells up)", p.correct],
          trap: "Noble gas radii are van der Waals radii, not covalent, so they are systematically larger than the trend suggests — a detail that fools everyone once.",
        });
      }),
      tpl("c8-p2", "Isoelectronic series", "ionic radius", 2, (rng) => {
        const series = [
          { list: "O²⁻, F⁻, Na⁺, Mg²⁺, Al³⁺", correct: "Al³⁺ < Mg²⁺ < Na⁺ < F⁻ < O²⁻", why: "All have 10 electrons. More protons pull the same cloud tighter: Al (13 p⁺) is smallest, O (8 p⁺) largest." },
          { list: "N³⁻, O²⁻, F⁻, Ne, Na⁺", correct: "Na⁺ < Ne < F⁻ < O²⁻ < N³⁻", why: "All have 10 electrons; radius falls as nuclear charge rises from 7 to 11." },
          { list: "S²⁻, Cl⁻, K⁺, Ca²⁺", correct: "Ca²⁺ < K⁺ < Cl⁻ < S²⁻", why: "All have 18 electrons; Ca²⁺ has 20 protons and is smallest." },
        ];
        const p = rng.pick(series);
        const opts = rng.shuffled([p.correct, p.correct.split(" < ").reverse().join(" < "), "K⁺ < Ca²⁺ < Cl⁻ < S²⁻", "Cannot be ordered without knowing the compounds"]);
        return choice("c8-p2", "Isoelectronic series", "ionic radius", {
          prompt: `Order these isoelectronic species by INCREASING ionic radius: ${p.list}.`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(p.correct),
          tiers: [
            "Same electron count means the ONLY difference is nuclear charge. More protons, tighter pull, smaller ion.",
            `Count protons for each species in ${p.list}; smallest radius belongs to the highest Z.`,
            p.why,
          ],
          steps: [p.list, "same electrons → radius ∝ 1/Z", p.correct],
          trap: "An anion is bigger than its atom, a cation smaller — and in a series, charge alone decides.",
        });
      }),
      tpl("c8-p3", "Effective nuclear charge", "Z_eff", 2, (rng) => {
        const pool = [
          { el: "Na", Z: 11, core: 10, valence: 1, why: "11 protons, 10 core electrons (1s²2s²2p⁶) shield almost fully → Z_eff ≈ +1." },
          { el: "Cl", Z: 17, core: 10, valence: 7, why: "17 protons, same 10 core electrons → Z_eff ≈ +7, which is why chlorine shrinks and grabs electrons." },
          { el: "K", Z: 19, core: 18, valence: 1, why: "19 protons, 18 core (up to 3p⁶) → Z_eff ≈ +1 again: the same valence feel as Na, one shell further out." },
          { el: "F", Z: 9, core: 2, valence: 7, why: "9 protons, 2 core (1s²) → Z_eff ≈ +7: enormous pull on a small radius → the most electronegative element." },
        ];
        const p = rng.pick(pool);
        const ans = p.Z - p.core;
        return numeric("c8-p3", "Effective nuclear charge", "Z_eff", {
          prompt: `Estimate Z_eff felt by the valence electrons of ${p.el} using the simple core-shielding model Z_eff = Z − S, where S = number of core (non-valence) electrons.`,
          givens: `Z(${p.el}) = ${p.Z} · core electrons = ${p.core} · valence electrons = ${p.valence}`,
          answer: ans,
          sigFigs: 2,
          relTol: 0.01,
          tiers: [
            "Core electrons shield nearly perfectly; other electrons in the same shell shield only partially. In the simple model, subtract the core count.",
            `Z_eff = ${p.Z} − ${p.core}.`,
            p.why + ` Z_eff = ${ans}.`,
          ],
          steps: [`Z_eff = Z − S`, `= ${p.Z} − ${p.core}`, `= +${ans}`],
          trap: "Slater's rules give more refined values (e.g. 2.20 for Na) because same-shell electrons shield ~0.35 each, not 1.00.",
        });
      }),
      tpl("c8-p4", "Ionisation energy exceptions", "ionisation energy", 2, (rng) => {
        const pool = [
          {
            q: "Why is the first ionisation energy of oxygen (1314 kJ/mol) LOWER than that of nitrogen (1402 kJ/mol), despite oxygen having a greater nuclear charge?",
            a: "Oxygen's fourth 2p electron must pair in an already-occupied 2p orbital; the electron–electron repulsion makes it easier to remove",
            wrong: ["Oxygen has a larger atomic radius, so the electron is further away", "Nitrogen has a filled 2p subshell, which is unusually stable", "Oxygen's electrons are shielded by a filled 3s subshell"],
          },
          {
            q: "Why is boron's first IE (801 kJ/mol) lower than beryllium's (899 kJ/mol)?",
            a: "Boron's outer electron is a 2p electron, which is higher in energy and shielded by the filled 2s subshell",
            wrong: ["Boron has fewer protons than beryllium", "Beryllium's 2s electrons pair and repel, making them easier to remove", "Boron is a metalloid, and metalloids always have lower IE"],
          },
          {
            q: "A mystery element shows IE₁ = 738, IE₂ = 1451, IE₃ = 7733 kJ/mol. Which group is it in?",
            a: "Group 2 — the huge jump between IE₂ and IE₃ shows the third electron comes from a filled core shell",
            wrong: ["Group 1", "Group 3", "Group 13"],
          },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.a, ...p.wrong]);
        return choice("c8-p4", "Ionisation energy exceptions", "ionisation energy", {
          prompt: p.q,
          choices: opts,
          answer: opts.indexOf(p.a),
          tiers: [
            "Trends are made of two competing effects: nuclear attraction and electron–electron repulsion. Exceptions appear when repulsion wins locally.",
            "Look for pairing inside a subshell (O, S) or a jump to a higher-energy subshell (B, Al) — both cost less than the trend predicts.",
            p.a + ".",
          ],
          steps: [p.q, "compare subshell structure", p.a],
          trap: "Successive IE always increases; only the SIZE of the jump carries information about the shell structure.",
        });
      }),
      tpl("c8-p5", "Predicting an unknown element", "Mendeleev prediction", 3, (rng) => {
        void rng;
        return choice("c8-p5", "Predicting an unknown element", "Mendeleev prediction", {
          prompt: "An element X forms XCl₃ and X₂O₃, is a light silvery metal that resists corrosion, and its hydroxide dissolves in BOTH HCl and NaOH. Where does it belong and what is it?",
          choices: [
            "Group 13, period 3 — aluminium; X₂O₃ and X(OH)₃ are amphoteric, and a dense passivating oxide layer explains the corrosion resistance",
            "Group 1 — an alkali metal; MCl₃ would be unusual but possible under pressure",
            "Group 17 — a halogen; halogens form X₂O₃ oxides",
            "Group 18 — a noble gas; corrosion resistance indicates inertness",
          ],
          answer: 0,
          tiers: [
            "The chloride formula gives the valence: XCl₃ means a +3 ion, so group 13 (or a +3 transition metal). The amphoteric hydroxide narrows it further.",
            "Amphoterism (reacting with both acid and base) is characteristic of Al₂O₃/Al(OH)₃, ZnO and the metalloids near the staircase.",
            "Aluminium: light (2.70 g/cm³), +3 oxidation state, amphoteric oxide and hydroxide, protected by a self-healing Al₂O₃ film. That is exactly the glider-frame metal Tala needs.",
          ],
          steps: ["XCl₃ → valence 3 → group 13", "amphoteric hydroxide → Al, Zn or metalloid", "light + passivating oxide → aluminium"],
          trap: "Zinc also forms amphoteric hydroxides but its chloride is ZnCl₂ (valence 2). Formula stoichiometry beats colour and feel.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Ore That Was Not Blessed",
    mystery:
      "Chemical Mystery: Vex's 'blessed earth' is sold as a miracle structural metal. Assay it: flame colour, reaction with acid, oxide formula and density. It is a common Group 2 carbonate — limestone with a story attached. Predict its properties from position, then prove them by measurement.",
    intro: [
      { s: "vex", t: "Behold blessed earth! It fizzes with holy vigor in vinegar and it builds walls. Four harvests a sack.", e: "smug" },
      { s: "tala", t: "It fizzes in vinegar. So does the chalk in my glasshouse. And my chalk costs nothing.", e: "smug" },
      { s: "kira", t: "Fizzing in acid is a carbonate. Group, period, oxide formula, density — the chart predicts all four. Let us see how 'blessed' it really is.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · identify the cation from the flame",
        template: tpl("c8-b1", "Flame and group", "group properties", 2, () =>
          choice("c8-b1", "Flame and group", "group properties", {
            prompt: "The sample gives a brick-red flame, dissolves in acid with effervescence, and the evolved gas turns limewater milky. Its carbonate decomposes on strong heating to a white solid that slakes with water to give an alkaline solution. Identify it.",
            choices: [
              "Calcium carbonate, CaCO₃ — brick-red flame is Ca²⁺, the gas is CO₂, and CaO slakes to Ca(OH)₂",
              "Sodium carbonate, Na₂CO₃ — sodium gives a brick-red flame",
              "Copper carbonate, CuCO₃ — copper gives a red flame",
              "Potassium carbonate, K₂CO₃ — potassium's flame is red through cobalt glass",
            ],
            answer: 0,
            tiers: [
              "Flame colours are emission fingerprints: Na is intense yellow, K is lilac, Ca is brick-red, Cu is blue-green.",
              "Effervescence + limewater milky = CO₂, so a carbonate. Heating gives an oxide that slakes alkaline = a Group 2 carbonate.",
              "CaCO₃ → CaO + CO₂; CaO + H₂O → Ca(OH)₂ (limewater, alkaline). Brick-red flame confirms calcium.",
            ],
            steps: ["brick-red flame → Ca²⁺", "CO₂ from acid → carbonate", "CaO slakes alkaline → Group 2"],
            trap: "Sodium's yellow flame is so intense it masks everything else — always view through cobalt blue glass when Na might be present.",
          }),
        ),
      },
      {
        kind: "problem",
        label: "Stage 2 · the decomposition mass loss",
        template: tpl("c8-b2", "Limestone assay", "stoichiometry + trends", 3, () => {
          const sample = 5.0;
          const mCaCO3 = mm([["Ca", 1], ["C", 1], ["O", 3]]);
          const mCaO = mm([["Ca", 1], ["O", 1]]);
          const residue = (sample / mCaCO3) * mCaO;
          return numeric("c8-b2", "Limestone assay", "stoichiometry + trends", {
            prompt: `Heating ${sample.toFixed(1)} g of the 'blessed earth' to constant mass drives off CO₂ (CaCO₃ → CaO + CO₂). Predict the mass of the white residue in grams.`,
            givens: `M(CaCO₃) = ${mCaCO3.toFixed(2)} g/mol · M(CaO) = ${mCaO.toFixed(2)} g/mol · 1:1 mole ratio`,
            answer: residue,
            unit: "g",
            sigFigs: 3,
            tiers: [
              "The mass loss is the CO₂. Compute moles of carbonate, then the same number of moles of oxide.",
              `n = ${sample.toFixed(1)}/${mCaCO3.toFixed(2)} mol → m(CaO) = n × ${mCaO.toFixed(2)}.`,
              `n = ${(sample / mCaCO3).toFixed(4)} mol → residue = ${(sample / mCaCO3 * mCaO).toFixed(3)} g, so ${(sample - residue).toFixed(2)} g of CO₂ escaped.`,
            ],
            steps: [`n(CaCO₃) = ${sample.toFixed(1)}/${mCaCO3.toFixed(2)} = ${(sample / mCaCO3).toFixed(4)} mol`, `m(CaO) = ${(sample / mCaCO3).toFixed(4)} × ${mCaO.toFixed(2)} = ${residue.toFixed(3)} g`],
            trap: "Limestone → quicklime → slaked lime is the oldest chemical industry on Earth. It is worth nothing per sack and everything per village.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · build the ore assay station",
        puzzle: {
          kind: "sequence",
          brief: "Order the assay protocol that identifies any unknown ore by position in the periodic table.",
          steps: [
            "1. Measure density and hardness (physical, intensive properties).",
            "2. Test solubility in water, then in dilute acid, then in base.",
            "3. Perform a flame test and record the emission colour.",
            "4. Determine the valence from the chloride and oxide formulas.",
            "5. Locate the group and period on the wall chart.",
            "6. Interpolate melting point and reactivity from neighbours and predict the extraction route.",
          ],
          shuffled: [
            "5. Locate the group and period on the wall chart.",
            "2. Test solubility in water, then in dilute acid, then in base.",
            "6. Interpolate melting point and reactivity from neighbours and predict the extraction route.",
            "1. Measure density and hardness (physical, intensive properties).",
            "4. Determine the valence from the chloride and oxide formulas.",
            "3. Perform a flame test and record the emission colour.",
          ],
          trap: "You cannot place an element on the chart (5) before you know its valence (4), and valence comes from formulas, not from colour.",
        },
      },
    ],
    outro: [
      { s: "tala", t: "It is limestone. It costs nothing, and it builds walls, makes mortar, and slakes to lime for the fields. Vex has been selling us the ground under our feet.", e: "smug" },
      { s: "vex", t: "The ground IS sacred! That is the point you keep missing!", e: "angry" },
      { s: "kira", t: "Now we can predict what we have not found. Next: WHY atoms bond at all — and the energy well that makes it happen.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — The Predictive Periodic Wall & Ore Assay Station. Element badges: Li, F, Al, Si." },
    ],
    reward: "The Predictive Periodic Wall & Ore Assay Station",
  },
};

/* ─────────────── CHAPTER 9 · COMPOUNDS AND BONDING ──────────────────────── */

const ch9: Chapter = {
  id: 9,
  arc: 3,
  title: "Compounds and Bonding",
  subtitle: "Forge lightning-hard ceramics and stabilise the NO signal molecule",
  crisis:
    "The Kingdom's first electrical grid needs insulators that survive a lightning strike, and its medicine stores need a way to handle nitric oxide — a gas that is simultaneously a signal molecule and a poison. Both require understanding why electrons are shared, transferred or smeared across several atoms at once.",
  invention: {
    name: "Ionic Ceramic Forge & NO Handling Line",
    icon: "🏺",
    desc: "A kiln producing MgO/Al₂O₃ refractory ceramics with measured lattice energies, plus a sealed gas line with scrubbers for reactive small molecules.",
  },
  prerequisites: [7, 8],
  elementBadges: ["O", "N", "Mg", "F"],
  sections: [
    "9.1 Lewis dot symbols and the octet rule",
    "9.2 Ionic bonding: formation, lattice energy and the Born–Haber cycle",
    "9.3 Covalent bonding; bond length and bond enthalpy",
    "9.4 Electronegativity and bond polarity; percent ionic character",
    "9.5 Drawing Lewis structures for molecules and polyatomic ions",
    "9.6 Formal charge and choosing the best Lewis structure",
    "9.7 Resonance and delocalisation",
    "9.8 Octet-rule exceptions: incomplete octets (Be, B), odd-electron species (NO), expanded octets (P, S, Cl, period 3+)",
    "9.9 Estimating ΔH of reaction from bond enthalpies",
  ],
  equations: [
    { eq: "formal charge = V − L − ½S", name: "Formal charge", note: "V = valence e⁻, L = lone-pair e⁻, S = shared e⁻. Best structures minimise formal charge and put negative charge on the more electronegative atom." },
    { eq: "ΔH_rxn ≈ Σ BE(bonds broken) − Σ BE(bonds formed)", name: "Bond enthalpy estimate", note: "Reactants minus products — the reverse order of the ΔHf° formula." },
    { eq: "U ∝ (z⁺·z⁻)/(r⁺ + r⁻)", name: "Lattice energy scaling", note: "Charge dominates: MgO (2+/2−) has U ≈ 3795 kJ/mol vs NaCl (1+/1−) ≈ 787 kJ/mol." },
    { eq: "% ionic ≈ 16Δχ + 3.5Δχ²", name: "Ionic character", note: "Δχ ≈ 1.7 gives ~50 % ionic character; above ~2 the bond is treated as ionic." },
    { eq: "ΔHf°(MX) via Born–Haber", name: "Born–Haber cycle", note: "ΔHf = ΔH_sub + IE + ½ΔH_diss + EA + U — a Hess's-law ladder for an ionic solid." },
  ],
  vocab: [
    { term: "Lattice energy U", def: "Energy released when gaseous ions form one mole of solid; the reason ionic compounds exist at all." },
    { term: "Resonance structure", def: "One of several contributing Lewis drawings for a molecule whose electrons are actually delocalised." },
    { term: "Bond enthalpy", def: "Energy required to break one mole of bonds in the gas phase; always positive for breaking." },
    { term: "Expanded octet", def: "More than 8 valence electrons, possible only from period 3 onward (available d orbitals)." },
    { term: "Dipole moment μ", def: "μ = Q × r; a vector quantity measured in debye (1 D = 3.336 × 10⁻³⁰ C·m)." },
  ],
  traps: [
    "Bond enthalpy sums go REACTANTS − PRODUCTS. Getting the order backwards flips the sign of ΔH.",
    "Resonance structures are not in equilibrium and bonds do not flip; the real molecule is a single averaged structure.",
    "Formal charge is bookkeeping, NOT real charge. Real charge distribution follows electronegativity.",
    "NO has 11 valence electrons — an odd-electron species that cannot satisfy the octet rule for both atoms.",
    "Only period-3+ elements expand their octet. Never draw 10 electrons around carbon or nitrogen.",
  ],
  coldOpen: [
    { s: "bram", t: "You showed me electrons in a box. Fine. But WHY do two hydrogens stick together at all? Minuses repel minuses, pluses repel pluses — there is a minus between two pluses. That should blow apart!", e: "shock" },
    { s: "kira", t: "It should! And it does — if you push them too close. But there is a sweet spot where the shared electron density BETWEEN the nuclei pulls both of them inward harder than they repel each other.", e: "think" },
    { s: "bram", t: "So the bond is a tug-of-war with a winner?", e: "think" },
    { s: "kira", t: "The bond is a tug-of-war with a MINIMUM. Drag the two atoms together and watch the energy fall into a well, then spike when the nuclei touch. That well IS the bond.", e: "hype" },
    { s: "tala", t: "And when one atom wins the tug entirely?", e: "think" },
    { s: "kira", t: "Then the electron transfers, you get ions, and they stack into a ceramic that laughs at lightning. Which is exactly what the grid needs.", e: "hype" },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "Three tabs of the bonding lab: the well, the ΔEN tug-of-war, and resonance. Do not skip resonance — it is the most misunderstood idea in the book.", e: "think" },
    ],
    sims: [
      { id: "bond", variant: "well", title: "Potential Energy Well", why: "Drag the internuclear distance and plot E(r) live: the minimum is the bond length, its depth is the bond enthalpy, and the wall on the left is nuclear repulsion." },
      { id: "bond", variant: "en", title: "ΔEN Tug-of-War", why: "Slide electronegativity difference from 0 to 3.3 and watch density deform, dipoles grow and — past Δχ ≈ 1.9 — the electron jump to form a lattice with a live Born–Landé energy." },
      { id: "bond", variant: "resonance", title: "Resonance Delocalisation", why: "Compare the true delocalised cloud with the myth of flipping bonds for benzene, ozone, carbonate and nitrate." },
    ],
    objectives: [
      { id: SIM_GOALS.bond[0], text: "Find the H₂ well minimum within ±4 pm (74 pm) and read the bond enthalpy (436 kJ/mol) from its depth.", sim: "bond" },
      { id: SIM_GOALS.bond[1], text: "Push ΔEN past ≈1.9 and watch the electron transfer, then halve an ion radius and see the lattice energy rise.", sim: "bond" },
      { id: SIM_GOALS.bond[2], text: "Toggle resonance to delocalised mode and confirm identical bond orders (1.5 for benzene/ozone).", sim: "bond" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "The grid insulator must not conduct, must not crack, and must survive 2000 °C. Draw the Lewis structure of the candidate, count its domains, and tell me whether it is ionic or covalent before I fire a kiln.", e: "smug" },
    ],
    puzzle: {
      kind: "lewis",
      brief: "Characterise the refractory candidate: build the Lewis structure, count electron domains, and decide geometry, hybridisation and polarity.",
      molecule: "CO₃²⁻",
      valenceElectrons: 24,
      domains: 3,
      lonePairs: 0,
      geometry: "trigonal planar",
      hybridization: "sp²",
      polar: false,
      trap: "Carbon has 4 + 3 × 6 oxygens = 22, plus 2 for the charge = 24 valence electrons. Three domains, no lone pairs on carbon → trigonal planar, sp², and the three C–O bonds are equivalent with bond order 1.33 because of resonance. The ion as a whole is symmetric so its bonds cancel — but the CHARGE makes every carbonate salt ionic.",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "You claim to know why salt shatters along flat planes and why a diamond does not shatter at all. Explain it without invoking blessings.", e: "smug" },
      { s: "kira", t: "Lattice energy and bond network. Salt is a stack of alternating ions held by 3795 kJ/mol of electrostatics in MgO's case; diamond is one continuous covalent molecule the size of the stone.", e: "hype" },
    ],
    problems: [
      tpl("c9-p1", "Lattice energy ranking", "ionic bonding", 2, (rng) => {
        const sets = [
          { list: "NaCl, MgO, NaF, MgS", correct: "MgO > MgS > NaF > NaCl", why: "Charge dominates (2+/2− over 1+/1−); then smaller ions win, so MgO > MgS and NaF > NaCl." },
          { list: "LiF, LiCl, LiBr, LiI", correct: "LiF > LiCl > LiBr > LiI", why: "Same cation and all 1+/1−, so anion radius decides: F⁻ is smallest and gives the largest U." },
          { list: "CaO, CaS, KCl, KF", correct: "CaO > CaS > KF > KCl", why: "Calcium's 2+ charge beats potassium's 1+; within each pair the smaller anion wins." },
        ];
        const p = rng.pick(sets);
        const opts = rng.shuffled([p.correct, p.correct.split(" > ").reverse().join(" > "), "NaCl > MgO > NaF > MgS", "All are equal — lattice energy depends only on charge"]);
        return choice("c9-p1", "Lattice energy ranking", "ionic bonding", {
          prompt: `Rank these ionic solids in order of DECREASING lattice energy: ${p.list}.`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(p.correct),
          tiers: [
            "U ∝ |z⁺z⁻|/(r⁺ + r⁻). Charge first, size second. Double charges quadruple the attraction.",
            `Split ${p.list} by charge product, then order within each group by ionic radius sum.`,
            p.why,
          ],
          steps: [p.list, "charge product decides first", "smaller radius sum decides second", p.correct],
          trap: "MgO melts at 2852 °C and NaCl at 801 °C — the lattice energy difference you just ranked is the reason a ceramic survives a forge.",
        });
      }),
      tpl("c9-p2", "Born–Haber cycle", "Born–Haber", 3, (rng) => {
        void rng;
        const sub = 109;
        const ie = 495;
        const diss = 243;
        const ea = -349;
        const dHf = -411;
        const U = dHf - (sub + ie + 0.5 * diss + ea);
        return numeric("c9-p2", "Born–Haber cycle", "Born–Haber", {
          prompt: `For NaCl: ΔH_sub(Na) = +109 kJ/mol, IE₁(Na) = +495 kJ/mol, ½ΔH_diss(Cl₂) = +121.5 kJ/mol, EA(Cl) = −349 kJ/mol, ΔHf°(NaCl) = −411 kJ/mol. Compute the lattice energy U (defined here as the enthalpy change for Na⁺(g) + Cl⁻(g) → NaCl(s)) in kJ/mol.`,
          givens: `ΔHf = ΔH_sub + IE + ½ΔH_diss + EA + U → U = ΔHf − (all others)`,
          answer: U,
          unit: "kJ/mol",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "The Born–Haber cycle is Hess's law wrapped around an ionic solid: atomise, ionise, dissociate, add the electron, then lattice-form.",
            `U = ΔHf − [ΔH_sub + IE + ½ΔH_diss + EA] = −411 − [109 + 495 + 121.5 + (−349)].`,
            `sum of steps = ${sub + ie + 0.5 * diss + ea} kJ/mol → U = −411 − ${sub + ie + 0.5 * diss + ea} = ${U.toFixed(1)} kJ/mol (exothermic, as it must be).`,
          ],
          steps: [`steps: +109 + 495 + 121.5 − 349 = ${sub + ie + 0.5 * diss + ea} kJ/mol`, `U = −411 − ${sub + ie + 0.5 * diss + ea}`, `= ${U.toFixed(1)} kJ/mol`],
          trap: "The lattice energy must be large and negative enough to pay for the endothermic ionisation — otherwise the ionic solid would not exist.",
        });
      }),
      tpl("c9-p3", "Bond enthalpy ΔH estimate", "bond enthalpies", 3, (rng) => {
        const cases = [
          {
            eq: "H₂(g) + Cl₂(g) → 2 HCl(g)",
            broken: 436.4 + 242.7,
            formed: 2 * 431.9,
            detail: "break H–H (436.4) + Cl–Cl (242.7); form 2 × H–Cl (431.9)",
          },
          {
            eq: "CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(g)",
            broken: 4 * 414 + 2 * 498.7,
            formed: 2 * 799 + 4 * 460,
            detail: "break 4 C–H (414) + 2 O=O (498.7); form 2 C=O (799) + 4 O–H (460)",
          },
          {
            eq: "N₂(g) + 3 H₂(g) → 2 NH₃(g)",
            broken: 941.4 + 3 * 436.4,
            formed: 6 * 393,
            detail: "break N≡N (941.4) + 3 H–H (436.4); form 6 N–H (393)",
          },
        ];
        const c = rng.pick(cases);
        const dH = c.broken - c.formed;
        return numeric("c9-p3", "Bond enthalpy ΔH estimate", "bond enthalpies", {
          prompt: `Estimate ΔH° for ${c.eq} using average bond enthalpies.`,
          givens: c.detail + " · ΔH = Σ BE(broken) − Σ BE(formed)",
          answer: dH,
          unit: "kJ",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Breaking bonds COSTS energy (+); forming bonds PAYS (−). So the formula is reactant bonds minus product bonds.",
            `Total broken = ${c.broken.toFixed(1)} kJ; total formed = ${c.formed.toFixed(1)} kJ; ΔH = broken − formed.`,
            `ΔH = ${c.broken.toFixed(1)} − ${c.formed.toFixed(1)} = ${dH.toFixed(1)} kJ (${dH < 0 ? "exothermic" : "endothermic"}).`,
          ],
          steps: [`Σ BE broken = ${c.broken.toFixed(1)} kJ`, `Σ BE formed = ${c.formed.toFixed(1)} kJ`, `ΔH = ${dH.toFixed(1)} kJ`],
          trap: "Bond-enthalpy estimates use GAS-PHASE averages, so they disagree with ΔHf°-based values by tens of kJ when liquids are involved.",
        });
      }),
      tpl("c9-p4", "Formal charge", "Lewis structures", 2, (rng) => {
        const pool = [
          { ion: "the central S in SO₄²⁻ drawn with four single S–O bonds and each O carrying three lone pairs", fc: 2, why: "FC = 6 − 0 − ½(8) = +2. The better structure uses two S=O double bonds, giving S a formal charge of 0." },
          { ion: "the N in the nitrosonium ion NO⁺ (N≡O)", fc: 1, why: "FC(N) = 5 − 2 − ½(6) = 0 for a triple bond with one lone pair on each atom; the +1 charge sits on... check both: FC(N) = 5 − 2 − 3 = 0, FC(O) = 6 − 2 − 3 = +1." },
          { ion: "the O in a hydroxide ion OH⁻", fc: -1, why: "FC = 6 − 6 − ½(2) = −1, which matches the ion's charge." },
          { ion: "the C in the cyanide ion CN⁻ (C≡N)", fc: -1, why: "FC(C) = 4 − 2 − ½(6) = −1 and FC(N) = 5 − 2 − 3 = 0, so the negative charge lives on carbon — which is why carbon is the donor atom in metal cyanides." },
          { ion: "the central C in carbonate CO₃²⁻ with one C=O and two C–O⁻", fc: 0, why: "FC(C) = 4 − 0 − ½(8) = 0; the two single-bonded oxygens each carry −1, giving the ion its 2− charge." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([...new Set([String(p.fc), String(p.fc + 1), String(p.fc - 1), String(-p.fc)])]);
        return numeric("c9-p4", "Formal charge", "Lewis structures", {
          prompt: `Compute the formal charge on ${p.ion}. Report as an integer (use a minus sign for negative).`,
          givens: "FC = V − L − ½S (valence electrons − lone-pair electrons − half the shared electrons)",
          answer: p.fc,
          sigFigs: 2,
          relTol: 0.01,
          tiers: [
            "Count three things on the atom in question: its valence electrons from the periodic table, the electrons in its lone pairs, and half the electrons in its bonds.",
            "FC = V − L − ½S. Be careful with double/triple bonds: a double bond contributes 2 (half of 4) to S.",
            p.why,
          ],
          steps: [p.ion, p.why, `formal charge = ${p.fc}`],
          trap: "The best Lewis structure minimises formal charge AND places any negative formal charge on the most electronegative atom.",
        });
      }),
      tpl("c9-p5", "Octet exceptions", "octet rule exceptions", 2, (rng) => {
        const pool = [
          { sp: "BF₃", kind: "incomplete octet (6 e⁻ around B)", why: "Boron is stable with only six valence electrons; that electron deficiency is exactly why BF₃ is a powerful Lewis acid." },
          { sp: "NO", kind: "odd-electron species (11 valence e⁻)", why: "11 electrons cannot be paired completely, so no atom achieves a full octet; NO is a radical and a biological signal molecule." },
          { sp: "SF₆", kind: "expanded octet (12 e⁻ around S)", why: "Sulfur is period 3 and can accommodate more than 8 electrons." },
          { sp: "PCl₅", kind: "expanded octet (10 e⁻ around P)", why: "Phosphorus (period 3) uses five bonding pairs." },
          { sp: "BeH₂", kind: "incomplete octet (4 e⁻ around Be)", why: "Beryllium commonly forms two bonds only, leaving four valence electrons around it." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.kind, "obeys the octet rule exactly", "violates the octet rule by having 10 electrons (expanded)", "cannot be drawn as a Lewis structure"]);
        return choice("c9-p5", "Octet exceptions", "octet rule exceptions", {
          prompt: `Classify the octet behaviour of ${p.sp}.`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(p.kind),
          tiers: [
            "Count the valence electrons around the CENTRAL atom in the best Lewis structure. Three exception families exist: incomplete, odd-electron, expanded.",
            `${p.sp}: count bonds × 2 plus lone pairs on the central atom, then compare with 8.`,
            p.why + ` Classification: ${p.kind}.`,
          ],
          steps: [p.sp, p.why, p.kind],
          trap: "Only elements in period 3 or beyond can expand their octet. Second-period atoms (C, N, O, F) never exceed 8 — hypervalent carbon does not exist.",
        });
      }),
      tpl("c9-p6", "Percent ionic character", "bond polarity", 3, (rng) => {
        const pairs = [
          { a: "H", b: "F", ea: 2.2, eb: 3.98, mu: 1.82, r: 92 },
          { a: "H", b: "Cl", ea: 2.2, eb: 3.16, mu: 1.08, r: 127 },
          { a: "C", b: "O", ea: 2.55, eb: 3.44, mu: 0.11, r: 113 },
        ];
        const p = rng.pick(pairs);
        const dChi = Math.abs(p.eb - p.ea);
        const qFractional = (p.mu * 3.336e-30) / (p.r * 1e-12 * 1.602e-19);
        return numeric("c9-p6", "Percent ionic character", "bond polarity", {
          prompt: `The ${p.a}–${p.b} bond has a measured dipole moment of ${p.mu} D and a bond length of ${p.r} pm. Compute the fractional charge on each atom (i.e. the observed ionic character as a decimal fraction, e.g. 0.41).`,
          givens: `μ = Q·r · 1 D = 3.336 × 10⁻³⁰ C·m · e = 1.602 × 10⁻¹⁹ C · Δχ = ${dChi.toFixed(2)}`,
          answer: qFractional,
          sigFigs: 2,
          relTol: 0.06,
          tiers: [
            "Assume full charge transfer would give μ_full = e × r. The observed μ is smaller; the ratio is the ionic character.",
            `Q = μ/r = (${p.mu} × 3.336e-30 C·m)/(${p.r}e-12 m), then divide by e = 1.602e-19 C to get the fraction of an electron transferred.`,
            `Q = ${((p.mu * 3.336e-30) / (p.r * 1e-12)).toExponential(3)} C → fraction = ${qFractional.toFixed(2)} (${(qFractional * 100).toFixed(0)} % ionic, consistent with Δχ = ${dChi.toFixed(2)}).`,
          ],
          steps: [`μ = ${p.mu} D = ${(p.mu * 3.336e-30).toExponential(3)} C·m`, `r = ${(p.r * 1e-12).toExponential(3)} m`, `Q = μ/r = ${((p.mu * 3.336e-30) / (p.r * 1e-12)).toExponential(3)} C`, `fraction = Q/e = ${qFractional.toFixed(2)}`],
          trap: "Even HF, the most polar single bond in common use, is only ~41 % ionic. 'Ionic' and 'covalent' are ends of a continuum.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Ceramic That Ate a Lightning Bolt",
    mystery:
      "Chemistry in Action: a strike destroyed the first grid insulator (a fired clay rich in silica and water). Choose and justify a replacement by lattice energy, draw its Lewis structure, compute the enthalpy of its formation from bond enthalpies, and explain why resonance stabilises the carbonate flux used in the glaze.",
    intro: [
      { s: "tala", t: "The insulator shattered. Not melted — SHATTERED. The clay held water in its lattice and the steam blew it apart.", e: "grim" },
      { s: "kira", t: "Then we need an anhydrous, high-lattice-energy oxide. MgO: 2+/2− charges, tiny ions, 3795 kJ/mol of lattice energy, melting point 2852 °C. No water to boil.", e: "hype" },
      { s: "bram", t: "Can we make it? From what?", e: "think" },
      { s: "kira", t: "From the blessed earth Vex sold us — limestone — plus seawater magnesium. Two wastes, one ceramic.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · why MgO and not NaCl",
        template: tpl("c9-b1", "Lattice energy comparison", "lattice energy", 3, () => {
          const ratio = 3795 / 787;
          return numeric("c9-b1", "Lattice energy comparison", "lattice energy", {
            prompt: `MgO has U ≈ 3795 kJ/mol and NaCl has U ≈ 787 kJ/mol. By what factor is MgO's lattice energy greater, and which single feature explains most of it? (Report the factor.)`,
            givens: `U ∝ (z⁺z⁻)/(r⁺+r⁻) · MgO: z⁺z⁻ = 4, r ≈ 210 pm · NaCl: z⁺z⁻ = 1, r ≈ 281 pm`,
            answer: ratio,
            sigFigs: 3,
            relTol: 0.02,
            tiers: [
              "Divide the two lattice energies, then decompose the ratio into its charge factor and its radius factor.",
              `factor = 3795/787. Charge contributes 4/1 = 4×; radius contributes 281/210 ≈ 1.34×; product ≈ 5.4.`,
              `factor = ${ratio.toFixed(2)} — dominated by the charge product (2+ × 2− = 4 vs 1+ × 1− = 1).`,
            ],
            steps: [`3795/787 = ${ratio.toFixed(2)}`, `charge factor 4×, radius factor 1.34× → 4 × 1.34 ≈ 5.4`, `charge dominates`],
            trap: "This is why MgO is a refractory and NaCl is a seasoning: the same structure type (rock salt), four times the electrostatics.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 2 · the carbonate flux",
        puzzle: {
          kind: "lewis",
          brief: "The glaze flux is calcium carbonate. Characterise the carbonate ion before firing.",
          molecule: "CO₃²⁻",
          valenceElectrons: 24,
          domains: 3,
          lonePairs: 0,
          geometry: "trigonal planar",
          hybridization: "sp²",
          polar: false,
          trap: "24 valence electrons, three equivalent C–O bonds with bond order 1.33 through resonance, no lone pairs on carbon → trigonal planar sp². The ion is symmetric so bond dipoles cancel, yet the 2− charge makes every carbonate strongly ionic with metals.",
        },
      },
      {
        kind: "problem",
        label: "Stage 3 · enthalpy of the kiln reaction",
        template: tpl("c9-b2", "Kiln reaction enthalpy", "bond enthalpies + ΔHf", 3, () => {
          const dH = -635.6 + -393.5 - -1206.9;
          return numeric("c9-b2", "Kiln reaction enthalpy", "bond enthalpies + ΔHf", {
            prompt: `The kiln drives CaCO₃(s) → CaO(s) + CO₂(g). Using ΔHf° values (CaCO₃ −1206.9, CaO −635.6, CO₂ −393.5 kJ/mol), compute ΔH° for the reaction and state whether the kiln must be heated or cooled.`,
            givens: "ΔH°rxn = Σ ΔHf°(products) − Σ ΔHf°(reactants)",
            answer: dH,
            unit: "kJ",
            sigFigs: 4,
            relTol: 0.02,
            tiers: [
              "Products minus reactants. A positive result means the kiln must SUPPLY heat (endothermic decomposition).",
              `ΔH° = [−635.6 + (−393.5)] − [−1206.9].`,
              `ΔH° = −1029.1 + 1206.9 = +${dH.toFixed(1)} kJ/mol → strongly endothermic; the lime kiln must burn fuel continuously at ≈900 °C.`,
            ],
            steps: [`Σ products = −635.6 − 393.5 = −1029.1 kJ`, `Σ reactants = −1206.9 kJ`, `ΔH° = −1029.1 − (−1206.9) = +${dH.toFixed(1)} kJ`],
            trap: "This single endothermic step is why lime-burning consumes so much fuel — and why CO₂ is released both from the carbonate and from the fire.",
          });
        }),
      },
    ],
    outro: [
      { s: "tala", t: "MgO insulators, carbonate-fluxed glaze, and a kiln schedule I can defend with numbers. The grid will survive the next storm.", e: "calm" },
      { s: "kira", t: "And the shape of a molecule decides whether it is polar — which decides whether water can dissolve it. Chapter 10: geometry.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Ionic Ceramic Forge & NO Handling Line. Element badges: O, N, Mg, F." },
    ],
    reward: "Ionic Ceramic Forge & NO Handling Line",
  },
};

/* ───────────── CHAPTER 10 · STRUCTURE AND BONDING THEORIES ──────────────── */

const ch10: Chapter = {
  id: 10,
  arc: 3,
  title: "Structure and Bonding Theories",
  subtitle: "VSEPR, valence bond, hybridisation and molecular orbitals",
  crisis:
    "A microwave-frequency detector needs a molecule with a permanent dipole that rotates in the field, and the salvagers have found a cage of carbon that is stronger than steel yet weighs almost nothing. Both puzzles are geometry: VSEPR for the dipole, molecular orbital theory for the impossible strength of the fullerene.",
  invention: {
    name: "Dipole Detector & Fullerene Cage Analysis",
    icon: "📡",
    desc: "A cavity detector that responds only to polar molecules, and a carbon-cage model explaining aromatic delocalisation over a curved surface.",
  },
  prerequisites: [9],
  elementBadges: ["B", "C", "N", "O"],
  sections: [
    "10.1 Molecular geometry: VSEPR for 2–6 electron domains, including lone-pair effects",
    "10.2 Dipole moments and molecular polarity",
    "10.3 Valence bond theory and energy minimisation",
    "10.4 Hybridisation: sp, sp², sp³, sp³d, sp³d²",
    "10.5 Sigma and pi bonds; restricted rotation about double bonds; cis–trans isomerism",
    "10.6 Molecular orbital theory: bonding/antibonding, bond order, σ and π MOs",
    "10.7 MO configurations of the homonuclear diatomics; paramagnetism of O₂",
    "10.8 Delocalised molecular orbitals and resonance in benzene and the fullerenes",
  ],
  equations: [
    { eq: "AXₙEₘ", name: "VSEPR notation", note: "A = central atom, X = bonded atom, E = lone pair. Domains = n + m set the electron geometry." },
    { eq: "bond order = ½(n_bonding − n_antibonding)", name: "MO bond order", note: "0 → no bond (He₂); fractional orders exist (He₂⁺ = 0.5)." },
    { eq: "domains → geometry", name: "VSEPR map", note: "2 linear 180° · 3 trigonal planar 120° · 4 tetrahedral 109.5° · 5 trigonal bipyramidal 90/120° · 6 octahedral 90°" },
    { eq: "μ = Q·r (vector sum)", name: "Dipole moment", note: "Symmetric shapes cancel their bond dipoles; bent and pyramidal shapes do not." },
  ],
  vocab: [
    { term: "Electron domain", def: "A bond (single, double or triple all count as ONE domain) or a lone pair." },
    { term: "Hybrid orbital", def: "A mathematical mix of s and p (and d) orbitals that reproduces observed geometries." },
    { term: "σ bond", def: "End-on overlap along the internuclear axis; free to rotate." },
    { term: "π bond", def: "Side-on p-orbital overlap above and below the axis; locks rotation, creating cis/trans isomers." },
    { term: "Bonding / antibonding MO", def: "In-phase combination (lower energy, no node) vs out-of-phase (higher energy, node between nuclei)." },
    { term: "Paramagnetic", def: "Has unpaired electrons; attracted into a magnetic field. O₂ is the classic example." },
  ],
  traps: [
    "A double bond counts as ONE domain for geometry, but its electrons repel slightly more, shrinking neighbouring angles.",
    "Electron geometry and MOLECULAR geometry differ whenever lone pairs are present (H₂O: tetrahedral electron geometry, bent molecular geometry).",
    "Lone pairs repel harder: 109.5° (CH₄) → 107° (NH₃) → 104.5° (H₂O).",
    "O₂ has two unpaired electrons in π* — Lewis structures cannot show this, MO theory can.",
    "Hybridisation follows the ELECTRON DOMAIN count, not the number of bonds: NH₃ is sp³ (4 domains) despite having only 3 bonds.",
  ],
  coldOpen: [
    { s: "tala", t: "Salvagers brought back a soot that conducts nothing, weighs nothing, and stops a chisel. It is carbon. Carbon is soot and diamond. This is neither.", e: "shock" },
    { s: "kira", t: "It is a cage. Sixty carbons in pentagons and hexagons — a buckyball. Its strength is delocalised π electrons spread over a curved surface, exactly like benzene but closed.", e: "hype" },
    { s: "bram", t: "WAIT — how do you know the SHAPE of something you cannot see? And why does shape matter at all?", e: "shock" },
    { s: "kira", t: "Because shape decides polarity, and polarity decides everything: whether water dissolves it, whether it boils at −80 or +100 °C, whether a microwave can grab it and spin it. Electron pairs hate each other, so they get as far apart as geometry allows.", e: "think" },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "The VSEPR bench relaxes real springs in three dimensions — drag it, add a lone pair, watch the angles squeeze. Then the MO tab shows why O₂ is magnetic and He₂ does not exist.", e: "hype" },
    ],
    sims: [
      { id: "vsepr", title: "VSEPR Repulsion Bench", why: "Spring-relaxed 3D domains with fat lone-pair clouds squeezing bond angles, and live bond-dipole vectors that cancel or add." },
      { id: "bond", variant: "mo", title: "MO Wave Interference", why: "In-phase (bonding) vs out-of-phase (antibonding) combinations, filled diagrams, bond order and the paramagnetism of O₂." },
      { id: "bond", variant: "hybrid", title: "Hybridisation & π Lock", why: "Morph s + p into sp/sp²/sp³, then twist a C=C bond and watch the π cloud shear apart and glow red." },
    ],
    objectives: [
      { id: SIM_GOALS.vsepr[1], text: "Add a lone pair (NH₃ then H₂O) and measure the bond angle falling from 109.5° to 107° to 104.5°.", sim: "vsepr" },
      { id: SIM_GOALS.vsepr[2], text: "Judge CCl₄ as nonpolar and H₂O as polar using the live dipole-vector sum.", sim: "vsepr" },
      { id: SIM_GOALS.bond[2], text: "In the hybridisation tab, twist a C=C past 60° and break the π overlap (then load O₂ in the MO tab and find its unpaired electrons).", sim: "bond" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "The detector cavity only responds to molecules with a permanent dipole. Give me a molecule that will rotate in the field and one that will not, and explain the difference in one sentence each.", e: "smug" },
    ],
    puzzle: {
      kind: "lewis",
      brief: "Design the detector's reference molecule: water — the canonical bent dipole.",
      molecule: "H₂O",
      valenceElectrons: 8,
      domains: 4,
      lonePairs: 2,
      geometry: "bent (tetrahedral electron geometry)",
      hybridization: "sp³",
      polar: true,
      trap: "8 valence electrons (6 from O + 2 from H), four domains, two lone pairs → bent with 104.5°. The two O–H dipoles do NOT cancel because the shape is bent; μ = 1.85 D. Compare CO₂: two domains, linear, μ = 0 despite very polar C=O bonds.",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "Shapes. You are drawing shapes and calling them science.", e: "smug" },
      { s: "kira", t: "Shapes are why you are alive: bent water dissolves your food, linear CO₂ does not condense into your blood, and the cis-platinum complex kills tumours while the trans one does nothing. Geometry is medicine.", e: "hype" },
    ],
    problems: [
      tpl("c10-p1", "Molecular geometry", "VSEPR", 1, (rng) => {
        const pool = [
          { sp: "SF₆", geom: "octahedral", domains: "6 bonding, 0 lone", hyb: "sp³d²" },
          { sp: "PCl₅", geom: "trigonal bipyramidal", domains: "5 bonding, 0 lone", hyb: "sp³d" },
          { sp: "XeF₄", geom: "square planar", domains: "4 bonding, 2 lone", hyb: "sp³d²" },
          { sp: "NH₃", geom: "trigonal pyramidal", domains: "3 bonding, 1 lone", hyb: "sp³" },
          { sp: "SO₂", geom: "bent", domains: "2 bonding, 1 lone", hyb: "sp²" },
          { sp: "CH₄", geom: "tetrahedral", domains: "4 bonding, 0 lone", hyb: "sp³" },
          { sp: "BF₃", geom: "trigonal planar", domains: "3 bonding, 0 lone", hyb: "sp²" },
          { sp: "ClF₃", geom: "T-shaped", domains: "3 bonding, 2 lone", hyb: "sp³d" },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([...new Set([p.geom, "tetrahedral", "trigonal planar", "linear"])]);
        return choice("c10-p1", "Molecular geometry", "VSEPR", {
          prompt: `Predict the MOLECULAR geometry of ${p.sp}.`,
          choices: opts,
          answer: opts.indexOf(p.geom),
          tiers: [
            "Count electron domains around the central atom (each bond = 1 domain regardless of order, each lone pair = 1). Then name the geometry using only the ATOMS.",
            `${p.sp}: ${p.domains} domains. Electron geometry comes from the domain count; molecular geometry ignores the lone pairs' positions.`,
            `${p.sp} → ${p.geom} (hybridisation ${p.hyb}).`,
          ],
          steps: [`${p.sp}: ${p.domains}`, "domain count → electron geometry", "remove lone-pair positions → molecular geometry", p.geom],
          trap: "Electron geometry of H₂O is tetrahedral; MOLECULAR geometry is bent. The question decides which you report.",
        });
      }),
      tpl("c10-p2", "Hybridisation", "valence bond theory", 2, (rng) => {
        const pool = [
          { sp: "the carbon atoms in ethyne, C₂H₂", hyb: "sp", why: "Two domains per carbon (one σ to H, one σ to C) → sp, linear, 180°, with two π bonds making the triple bond." },
          { sp: "the carbon in ethene, C₂H₄", hyb: "sp²", why: "Three domains → sp², trigonal planar 120°, one unhybridised p making the π bond." },
          { sp: "the nitrogen in NH₃", hyb: "sp³", why: "Four domains (3 bonds + 1 lone pair) → sp³, tetrahedral electron geometry." },
          { sp: "the sulfur in SF₆", hyb: "sp³d²", why: "Six domains → sp³d², octahedral." },
          { sp: "the carbon in diamond", hyb: "sp³", why: "Four σ bonds in a tetrahedral network — the reason diamond is hard and an insulator." },
          { sp: "the boron in BF₃", hyb: "sp²", why: "Three domains, no lone pair → sp², trigonal planar, and an empty p orbital that makes BF₃ a Lewis acid." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([...new Set([p.hyb, "sp", "sp²", "sp³", "sp³d"])]).slice(0, 4);
        return choice("c10-p2", "Hybridisation", "valence bond theory", {
          prompt: `Assign the hybridisation of ${p.sp}.`,
          choices: opts.includes(p.hyb) ? opts : [p.hyb, ...opts.slice(0, 3)],
          answer: (opts.includes(p.hyb) ? opts : [p.hyb, ...opts.slice(0, 3)]).indexOf(p.hyb),
          tiers: [
            "Hybridisation is set by the ELECTRON DOMAIN count: 2 → sp, 3 → sp², 4 → sp³, 5 → sp³d, 6 → sp³d².",
            `Count bonds (each multiple bond counts once) plus lone pairs on the atom in question.`,
            p.why,
          ],
          steps: [p.sp, p.why, `→ ${p.hyb}`],
          trap: "Count the lone pair! NH₃ has 3 bonds but 4 domains — it is sp³, not sp².",
        });
      }),
      tpl("c10-p3", "Bond order and magnetism from MO theory", "MO theory", 3, (rng) => {
        const pool = [
          { sp: "O₂", b: 8, a: 4, order: 2, mag: "paramagnetic (two unpaired electrons in degenerate π* orbitals)" },
          { sp: "N₂", b: 8, a: 2, order: 3, mag: "diamagnetic (all electrons paired)" },
          { sp: "He₂", b: 2, a: 2, order: 0, mag: "no bond — bond order zero, so He₂ does not exist" },
          { sp: "F₂", b: 8, a: 6, order: 1, mag: "diamagnetic" },
          { sp: "NO", b: 8, a: 3, order: 2.5, mag: "paramagnetic (one unpaired electron in π*)" },
        ];
        const p = rng.pick(pool);
        const order = (p.b - p.a) / 2;
        return numeric("c10-p3", "Bond order and magnetism from MO theory", "MO theory", {
          prompt: `${p.sp} has ${p.b} electrons in bonding MOs and ${p.a} in antibonding MOs. Compute its bond order (decimals allowed) and state its magnetic behaviour in your working.`,
          givens: "bond order = ½(bonding − antibonding)",
          answer: order,
          sigFigs: 3,
          relTol: 0.01,
          tiers: [
            "Bond order is half the difference between bonding and antibonding electrons. Zero means no bond at all.",
            `order = ½(${p.b} − ${p.a}).`,
            `order = ${order.toFixed(1)} → ${p.mag}.`,
          ],
          steps: [`bond order = ½(${p.b} − ${p.a})`, `= ${order.toFixed(1)}`, p.mag],
          trap: "Liquid oxygen sticks between the poles of a magnet — the visible proof that Lewis structures get O₂ wrong.",
        });
      }),
      tpl("c10-p4", "Polarity verdict", "molecular polarity", 2, (rng) => {
        const pool = [
          { sp: "CCl₄", pol: false, why: "Four identical C–Cl dipoles arranged tetrahedrally cancel exactly: μ = 0 despite very polar bonds." },
          { sp: "CHCl₃", pol: true, why: "Three Cl and one H are not equivalent, so the dipoles do not cancel: μ ≈ 1.0 D." },
          { sp: "CO₂", pol: false, why: "Linear and symmetric: the two C=O dipoles are equal and opposite." },
          { sp: "SO₂", pol: true, why: "Bent with a lone pair on sulfur: the dipoles add, μ ≈ 1.6 D." },
          { sp: "BF₃", pol: false, why: "Trigonal planar and symmetric; the three B–F dipoles cancel at 120°." },
          { sp: "NH₃", pol: true, why: "Trigonal pyramidal with a lone pair; μ = 1.47 D — the reason ammonia is so soluble in water." },
          { sp: "SF₆", pol: false, why: "Perfect octahedral symmetry cancels all six S–F dipoles." },
          { sp: "H₂O", pol: true, why: "Bent at 104.5°; μ = 1.85 D, the origin of hydrogen bonding and of water's anomalous properties." },
        ];
        const p = rng.pick(pool);
        const verdict = p.pol ? "polar — bond dipoles do NOT cancel" : "nonpolar — bond dipoles cancel by symmetry";
        const opts = rng.shuffled([verdict, p.pol ? "nonpolar — bond dipoles cancel by symmetry" : "polar — bond dipoles do NOT cancel", "cannot be polar because it contains no lone pairs", "polarity depends on the solvent, not the molecule"]);
        return choice("c10-p4", "Polarity verdict", "molecular polarity", {
          prompt: `Is ${p.sp} polar or nonpolar, and why?`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(verdict),
          tiers: [
            "Two conditions for a polar molecule: polar bonds AND an asymmetric shape. Symmetry can cancel very polar bonds.",
            `Draw ${p.sp} with VSEPR, add dipole arrows toward the more electronegative atom, then vector-sum them.`,
            p.why,
          ],
          steps: [p.sp, "polar bonds?", "symmetric shape?", p.why],
          trap: "CCl₄ and CO₂ are the two classic 'polar bonds, nonpolar molecule' traps on every exam.",
        });
      }),
      tpl("c10-p5", "π bonds and isomerism", "sigma & pi bonds", 2, (rng) => {
        void rng;
        return choice("c10-p5", "π bonds and isomerism", "sigma & pi bonds", {
          prompt: "Why do cis- and trans-2-butene exist as separate, non-interconverting compounds, while the conformations of butane interconvert freely at room temperature?",
          choices: [
            "The C=C π bond is side-on p overlap; rotating either carbon by 90° destroys that overlap and costs ≈ 260 kJ/mol, so rotation is locked. C–C single bonds are σ only, so rotation costs almost nothing",
            "Cis and trans differ in the atoms' connectivity, so they are constitutional isomers",
            "The methyl groups repel each other, and repulsion freezes the double bond",
            "Double bonds are shorter, so there is no room to rotate",
          ],
          answer: 0,
          tiers: [
            "Ask which bond type must BREAK for rotation to occur. σ bonds are cylindrically symmetric; π bonds are not.",
            "Rotation about a σ bond keeps head-on overlap intact. Rotation about a π bond twists the parallel p orbitals out of alignment.",
            "Twisting a C=C to 90° reduces π overlap to zero (cos 90° = 0), costing roughly the π bond energy ≈ 260 kJ/mol — far more than room temperature provides. Hence locked geometry and geometric isomers.",
          ],
          steps: ["C=C = one σ + one π", "π requires parallel p orbitals", "rotation → overlap → 0 → locked → cis/trans isomers"],
          trap: "This is also why retinal's cis–trans photoisomerisation is the trigger for vision — light supplies the energy the thermal world cannot.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Cage of Sixty Carbons",
    mystery:
      "Chemistry in Action (fullerenes): explain why a closed carbon cage can be simultaneously an electrical insulator, a superb lubricant and stronger than steel per unit mass, and why it must contain exactly twelve pentagons. Then choose the detector's polar reference gas by geometry.",
    intro: [
      { s: "tala", t: "The soot cage stops a chisel, conducts nothing, and makes the axle grease slippery. Three unrelated properties from one substance. Explain it or I melt it down.", e: "smug" },
      { s: "kira", t: "Every carbon is sp² with one p orbital pointing outward. On a FLAT sheet those p orbitals delocalise and conduct (graphite). Curve the sheet into a cage and the orbitals tilt, the overlap worsens, and it becomes a semiconductor-insulator. Strength comes from the σ network; slipperiness from weak forces BETWEEN cages.", e: "hype" },
      { s: "bram", t: "And the pentagons?", e: "think" },
      { s: "kira", t: "Euler's rule: you cannot close a sphere out of hexagons alone. Exactly twelve pentagons are required, however many hexagons you add. That is a theorem, and it is why C₆₀ looks like a football.", e: "think" },
    ],
    stages: [
      {
        kind: "puzzle",
        label: "Stage 1 · geometry of the cage carbon",
        puzzle: {
          kind: "lewis",
          brief: "Characterise one carbon in the C₆₀ cage (bonded to three other carbons, no lone pairs).",
          molecule: "C (in C₆₀)",
          valenceElectrons: 4,
          domains: 3,
          lonePairs: 0,
          geometry: "trigonal planar (locally, slightly pyramidalised by curvature)",
          hybridization: "sp²",
          polar: false,
          trap: "Three σ-bond domains and one leftover p electron → sp². On a curved surface the ideal 120° is strained, which is why fullerenes are reactive toward addition reactions: the strain is released when a carbon re-hybridises to sp³.",
        },
      },
      {
        kind: "problem",
        label: "Stage 2 · how many bonds in the cage?",
        template: tpl("c10-b1", "Fullerene bookkeeping", "bonding & geometry", 3, () => {
          const sigmaBonds = 90;
          return numeric("c10-b1", "Fullerene bookkeeping", "bonding & geometry", {
            prompt: `C₆₀ has 60 carbon atoms, 12 pentagonal and 20 hexagonal faces, and 90 edges (bonds). Each carbon forms 3 σ bonds and contributes 1 electron to the delocalised π system. How many π electrons are delocalised over the whole cage?`,
            givens: "60 C atoms × 1 π electron each",
            answer: 60,
            sigFigs: 2,
            relTol: 0.001,
            tiers: [
              "Count the p electrons, not the bonds. Every sp² carbon keeps one electron in its unhybridised p orbital.",
              "π electrons = number of sp² carbons × 1 = 60 × 1.",
              "60 π electrons delocalised over the cage — a giant aromatic system, but a poor conductor because the curvature breaks the planar overlap.",
            ],
            steps: ["each C is sp² with one p electron", "60 × 1 = 60 π electrons", `and ${sigmaBonds} σ bonds (the 90 edges)`],
            trap: "Graphite's flat sheets let those same π electrons move freely, which is why graphite conducts and C₆₀ does not.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 3 · pick the detector's polar gas",
        template: tpl("c10-b2", "Detector gas selection", "molecular polarity", 2, () =>
          choice("c10-b2", "Detector gas selection", "molecular polarity", {
            prompt: "The microwave cavity detector responds only to molecules with a permanent dipole that can be driven to rotate. Which of these gases gives the strongest response, and why?",
            choices: [
              "NH₃ — trigonal pyramidal with a lone pair, μ = 1.47 D; the dipoles cannot cancel",
              "CCl₄ — four very polar C–Cl bonds make it strongly dipolar",
              "CO₂ — its two C=O dipoles are large so it responds strongly",
              "CH₄ — symmetric molecules resonate best in a microwave field",
            ],
            answer: 0,
            tiers: [
              "Only a molecule with a NET dipole can couple to the rotating field. Symmetry cancels dipoles.",
              "Check each: CCl₄ (tetrahedral), CO₂ (linear), CH₄ (tetrahedral) are all symmetric. NH₃ is pyramidal.",
              "NH₃ has μ = 1.47 D from its lone pair and bent pyramid; the others have μ = 0. (Ammonia's inversion transition is literally what the first maser used.)",
            ],
            steps: ["net dipole required", "CCl₄, CO₂, CH₄ → μ = 0 by symmetry", "NH₃ → μ = 1.47 D"],
            trap: "Water (1.85 D) would be stronger still — and it is the reason microwave ovens heat food.",
          }),
        ),
      },
    ],
    outro: [
      { s: "tala", t: "A cage of carbon, twelve pentagons, sixty π electrons and one very useful lubricant. I will stop threatening to melt it.", e: "calm" },
      { s: "kira", t: "Geometry done. Now the forces BETWEEN molecules — the weak ones that decide whether a substance is a gas, a liquid or armour.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Dipole Detector & Fullerene Cage Analysis. Element badges: B, C, N, O." },
    ],
    reward: "Dipole Detector & Fullerene Cage Analysis",
  },
};

/* ───── CHAPTER 11 · INTERMOLECULAR FORCES, LIQUIDS AND SOLIDS ───────────── */

const ch11: Chapter = {
  id: 11,
  arc: 3,
  title: "Intermolecular Forces and Liquids and Solids",
  subtitle: "Stop the pipes bursting, build the pressure cooker, read the crystal armour",
  crisis:
    "Winter splits every water pipe in the settlement because ice expands, the mountain outpost cannot cook at altitude because water boils at 84 °C, and the salvagers have brought back an unknown crystal armour whose identity can only be settled by X-ray diffraction.",
  invention: {
    name: "Pressure Cooker, Insulated Aqueduct & X-ray Diffractometer",
    icon: "🧊",
    desc: "A sealed cooker with a weighted valve, an aqueduct jacketed against freezing, and a diffractometer that reads lattice spacings from Bragg angles.",
  },
  prerequisites: [10],
  elementBadges: ["Si", "Cl", "Ar", "I"],
  sections: [
    "11.1 Intermolecular forces: ion–dipole, dipole–dipole, hydrogen bonding, London dispersion",
    "11.2 Properties of liquids: surface tension, capillary action, viscosity",
    "11.3 Crystalline vs amorphous solids; unit cells (SC, BCC, FCC) and packing efficiency",
    "11.4 X-ray diffraction of crystals and Bragg's law",
    "11.5 Types of crystals: ionic, covalent network, molecular, metallic",
    "11.6 Phase changes: vapour pressure, boiling point, heating curves, Clausius–Clapeyron equation",
    "11.7 Phase diagrams: triple point, critical point, supercritical fluids, water's negative fusion slope",
  ],
  equations: [
    { eq: "2d·sinθ = nλ", name: "Bragg's law", note: "d = plane spacing, θ = glancing angle (not the incident angle!), n = order." },
    { eq: "ln(P₂/P₁) = −(ΔH_vap/R)(1/T₂ − 1/T₁)", name: "Clausius–Clapeyron", note: "Explains why water boils at 84 °C on a 4500 m mountain." },
    { eq: "ρ = n·M/(Nₐ·a³)", name: "Crystal density", note: "n = atoms per unit cell (SC 1, BCC 2, FCC 4), a = edge length." },
    { eq: "SC a = 2r · BCC a = 4r/√3 · FCC a = 4r/√2", name: "Edge–radius relations", note: "Packing efficiency 52.4 %, 68.0 %, 74.0 % respectively." },
  ],
  vocab: [
    { term: "Hydrogen bond", def: "A strong dipole–dipole attraction between H bonded to N, O or F and a lone pair on another N, O or F (≈ 20 kJ/mol)." },
    { term: "London dispersion force", def: "Instantaneous-dipole attraction present in ALL molecules; strength grows with molar mass and polarisability." },
    { term: "Vapour pressure", def: "The equilibrium pressure of a vapour above its liquid; boiling occurs when it equals the external pressure." },
    { term: "Triple point", def: "The single T, P where solid, liquid and gas coexist (water: 0.01 °C, 0.006 atm)." },
    { term: "Critical point", def: "Above it no liquid can exist, however high the pressure (water: 374 °C, 218 atm)." },
    { term: "Amorphous solid", def: "No long-range order — glass; it softens over a range rather than melting sharply." },
  ],
  traps: [
    "Hydrogen bonding requires H directly bonded to N, O or F. HCl and H₂S do NOT hydrogen bond.",
    "Dispersion forces are the ONLY forces between nonpolar molecules, yet they hold I₂ solid and make octane a liquid.",
    "Boiling point depends on external pressure; the substance does not change.",
    "Water's solid–liquid line slopes NEGATIVELY — almost unique, and the reason ice floats.",
    "Bragg's θ is measured from the PLANE, not from the normal. Doubling θ is not the same as doubling the angle of incidence.",
  ],
  coldOpen: [
    { s: "bram", t: "Every pipe in the settlement split overnight. Water does not do that. Water shrinks when it gets cold. I have watched it shrink for forty years!", e: "shock" },
    { s: "kira", t: "Until 4 °C it shrinks. Below that, hydrogen bonds start locking the molecules into an OPEN hexagonal lattice with holes in it. Ice is 9 % bigger than the water it came from, and it pushes with the strength of a hydraulic press.", e: "think" },
    { s: "tala", t: "And on the mountain, my cooks cannot boil an egg. The water is bubbling at 84 °C and the egg is still raw.", e: "grim" },
    { s: "kira", t: "Boiling is not a temperature, it is an equality: vapour pressure equals external pressure. Thin air, low pressure, low boiling point. So we trap the vapour and let the pressure climb — a cooker with a weighted valve.", e: "hype" },
    { s: "bram", t: "WAIT — WHY do the molecules lock into an open shape? That is just dumb. Things pack tighter when they freeze!", e: "shock" },
    { s: "kira", t: "Almost everything does. Water pays for its hydrogen bonds with wasted space — and that waste is why fish survive winter under the ice. Come look at the lattice.", e: "hype" },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "Three instruments: the IMF box (cool a liquid into an open H-bonded solid), the lattice slicer (SC/BCC/FCC with density and Bragg angles), and the phase explorer (triple and critical points for water and CO₂).", e: "think" },
    ],
    sims: [
      { id: "gas", variant: "imf", title: "IMF & Phase Change Box", why: "Attraction slider plus temperature: watch clustering, condensation, and the open hydrogen-bonded lattice that makes ice float." },
      { id: "lattice", title: "Unit Cell & Bragg Diffractometer", why: "Rotate SC/BCC/FCC cells, read coordination number, packing and density, then tune θ until 2d·sinθ = nλ lights up." },
      { id: "plot", variant: "phase", title: "Phase Diagram Explorer", why: "Water vs CO₂: triple point, critical point, supercritical region and water's negative fusion slope." },
      { id: "plot", variant: "clausius", title: "Clausius–Clapeyron Plot", why: "ln P vs 1/T with slope −ΔH_vap/R — how you predict boiling points at altitude." },
    ],
    objectives: [
      { id: SIM_GOALS.gas[1], text: "Cool the water box below 273 K and watch the open H-bond lattice form — then explain why lakes freeze from the top down.", sim: "gas" },
      { id: SIM_GOALS.lattice[2], text: "Tune the Bragg angle until constructive interference fires, and read the plane spacing that produced it.", sim: "lattice" },
      { id: SIM_GOALS.lattice[0], text: "Count the atoms per FCC cell (4) from corner/face sharing and confirm the density formula.", sim: "lattice" },
      { id: SIM_GOALS.plot[1], text: "Locate water's triple point and critical point on the phase explorer.", sim: "plot" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "The unknown crystal armour: I need its lattice spacing before I can decide whether to trust it. Give me the diffraction protocol and the density calculation.", e: "smug" },
    ],
    puzzle: {
      kind: "sequence",
      brief: "Identify an unknown crystal by X-ray diffraction, in the correct order.",
      steps: [
        "1. Mount the crystal and expose it to monochromatic X-rays of known λ (Cu Kα = 154 pm).",
        "2. Rotate the crystal and record the angles θ at which reflected beams reinforce.",
        "3. Apply 2d·sinθ = nλ to convert each θ into a plane spacing d.",
        "4. Measure the sample's macroscopic density by displacement.",
        "5. Use ρ = n·M/(Nₐ·a³) to solve for the atoms per cell and the edge length a.",
        "6. Match the d-spacing pattern to SC/BCC/FCC selection rules and identify the structure.",
      ],
      shuffled: [
        "5. Use ρ = n·M/(Nₐ·a³) to solve for the atoms per cell and the edge length a.",
        "1. Mount the crystal and expose it to monochromatic X-rays of known λ (Cu Kα = 154 pm).",
        "3. Apply 2d·sinθ = nλ to convert each θ into a plane spacing d.",
        "6. Match the d-spacing pattern to SC/BCC/FCC selection rules and identify the structure.",
        "2. Rotate the crystal and record the angles θ at which reflected beams reinforce.",
        "4. Measure the sample's macroscopic density by displacement.",
      ],
      trap: "BCC and FCC have systematic absences (missing reflections) that identify them immediately — but only if you recorded θ first (step 2) and converted with Bragg (step 3).",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "Invisible forces between molecules? You invent attractions whenever your story needs one.", e: "smug" },
      { s: "kira", t: "Then why does I₂ sublime as a violet vapour while NaCl melts at 801 °C? Why does HF boil at 19.5 °C while HCl boils at −85 °C with a HIGHER molar mass? The forces are measurable, ranked, and they explain every one of those.", e: "hype" },
    ],
    problems: [
      tpl("c11-p1", "Ranking intermolecular forces", "IMF", 2, (rng) => {
        const sets = [
          { list: "CH₄, CH₃Cl, CH₃OH", correct: "CH₄ < CH₃Cl < CH₃OH", why: "CH₄ has dispersion only; CH₃Cl adds dipole–dipole; CH₃OH adds hydrogen bonding (H on O). Boiling points: −161, −24, +65 °C." },
          { list: "F₂, Cl₂, Br₂, I₂", correct: "F₂ < Cl₂ < Br₂ < I₂", why: "All nonpolar, so only dispersion — which grows with molar mass and polarisability. F₂ gas, I₂ solid at room temperature." },
          { list: "HF, HCl, HBr, HI", correct: "HCl < HBr < HI < HF", why: "HF is lifted above the trend by hydrogen bonding; the rest follow dispersion (molar mass)." },
          { list: "C₂H₆, C₃H₈, C₄H₁₀", correct: "C₂H₆ < C₃H₈ < C₄H₁₀", why: "Homologous alkanes: dispersion grows with chain length and surface contact." },
        ];
        const p = rng.pick(sets);
        const opts = rng.shuffled([p.correct, p.correct.split(" < ").reverse().join(" < "), "All equal — they are all molecular substances", "Cannot be ranked without molar masses"]);
        return choice("c11-p1", "Ranking intermolecular forces", "IMF", {
          prompt: `Rank these substances in order of INCREASING strength of intermolecular forces (equivalently, increasing boiling point): ${p.list}.`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(p.correct),
          tiers: [
            "Rank the force TYPES first (ion–dipole > H-bond > dipole–dipole > dispersion), then within a single type use molar mass/size.",
            `Ask of each substance in ${p.list}: does it hydrogen bond? Is it polar? Otherwise dispersion scales with mass and surface area.`,
            p.why,
          ],
          steps: [p.list, "classify the strongest force in each", "within one class, compare size", p.correct],
          trap: "H-bonding beats molar mass every time: HF (20 g/mol) boils higher than HI (128 g/mol).",
        });
      }),
      tpl("c11-p2", "Bragg's law", "X-ray diffraction", 2, (rng) => {
        const lam = rng.pick([154, 71, 194]);
        const theta = rng.pick([12.5, 15.2, 19.0, 22.4]);
        const n = rng.pick([1, 2]);
        const d = (n * lam) / (2 * Math.sin((theta * Math.PI) / 180));
        return numeric("c11-p2", "Bragg's law", "X-ray diffraction", {
          prompt: `An X-ray diffractometer using λ = ${lam} pm records a strong reflection at θ = ${theta}° in order n = ${n}. Compute the spacing d between the diffracting planes in pm.`,
          givens: `2d·sinθ = nλ → d = nλ/(2 sinθ)`,
          answer: d,
          unit: "pm",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Rearrange Bragg's law for d. θ is the GLANCING angle measured from the crystal plane.",
            `d = (${n} × ${lam})/(2 × sin ${theta}°).`,
            `sin ${theta}° = ${Math.sin((theta * Math.PI) / 180).toFixed(4)} → d = ${d.toFixed(1)} pm — a typical interplanar spacing in a metal crystal.`,
          ],
          steps: [`2d sinθ = nλ`, `d = ${n} × ${lam}/(2 × ${Math.sin((theta * Math.PI) / 180).toFixed(4)})`, `= ${d.toFixed(1)} pm`],
          trap: "Using the angle from the NORMAL instead of from the plane gives a complementary sine and a wrong spacing.",
        });
      }),
      tpl("c11-p3", "Unit cell density", "crystal structure", 3, (rng) => {
        const pool = [
          { m: "Al", M: 26.98, r: 143, cell: "FCC", n: 4 },
          { m: "Cu", M: 63.55, r: 128, cell: "FCC", n: 4 },
          { m: "Fe", M: 55.85, r: 126, cell: "BCC", n: 2 },
          { m: "Na", M: 22.99, r: 186, cell: "BCC", n: 2 },
        ];
        const p = rng.pick(pool);
        const a = p.cell === "FCC" ? (4 * p.r) / Math.SQRT2 : (4 * p.r) / Math.sqrt(3);
        const rho = (p.n * p.M) / (NA * Math.pow(a * 1e-10, 3));
        return numeric("c11-p3", "Unit cell density", "crystal structure", {
          prompt: `${p.m} crystallises in a ${p.cell} lattice with an atomic radius of ${p.r} pm. Compute its density in g/cm³.`,
          givens: p.cell === "FCC" ? "FCC: a = 4r/√2, n = 4 atoms/cell" : "BCC: a = 4r/√3, n = 2 atoms/cell",
          answer: rho,
          unit: "g/cm³",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Two steps: use the geometry of the cell to get the edge length a from r, then use ρ = n·M/(Nₐ·a³).",
            `a = ${p.cell === "FCC" ? `4×${p.r}/√2` : `4×${p.r}/√3`} = ${a.toFixed(1)} pm = ${(a * 1e-10).toExponential(3)} cm (1 pm = 10⁻¹⁰ cm), so the density comes out in g/cm³.`,
            `a = ${a.toFixed(1)} pm → V = ${Math.pow(a * 1e-10, 3).toExponential(3)} cm³ → ρ = ${p.n} × ${p.M}/(6.022e23 × V) = ${rho.toFixed(3)} g/cm³.`,
          ],
          steps: [`a = ${a.toFixed(2)} pm`, `V_cell = ${Math.pow(a * 1e-10, 3).toExponential(3)} cm³`, `mass/cell = ${p.n} × ${p.M}/6.022e23 = ${(p.n * p.M / NA).toExponential(3)} g`, `ρ = ${rho.toFixed(3)} g/cm³`],
          trap: "pm³ → cm³ is a factor of 10⁻³⁰ in volume. One slip and aluminium reads as 2.7 × 10⁶ g/cm³.",
        });
      }),
      tpl("c11-p4", "Clausius–Clapeyron boiling point", "vapour pressure", 3, (rng) => {
        const p1 = 760;
        const t1 = 100;
        const p2 = rng.pick([400, 500, 300, 600]);
        const dHvap = 40.65;
        const inv = 1 / (t1 + 273.15) - (R_GAS_C * Math.log(p2 / p1)) / (dHvap * 1000);
        const t2 = 1 / inv - 273.15;
        return numeric("c11-p4", "Clausius–Clapeyron boiling point", "vapour pressure", {
          prompt: `Water boils at ${t1} °C when the pressure is ${p1} mmHg. Estimate its boiling point at ${p2} mmHg (a mountain outpost), given ΔH_vap = ${dHvap} kJ/mol.`,
          givens: `ln(P₂/P₁) = −(ΔH_vap/R)(1/T₂ − 1/T₁) · R = 8.314 J/(mol·K)`,
          answer: t2,
          unit: "°C",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Rearrange the two-point Clausius–Clapeyron equation for 1/T₂. Everything must be in kelvin and consistent energy units (J, not kJ).",
            `1/T₂ = 1/T₁ − (R·ln(P₂/P₁))/ΔH_vap = 1/${t1 + 273.15} − (8.314 × ln(${p2}/${p1}))/${dHvap * 1000}.`,
            `1/T₂ = ${inv.toExponential(4)} K⁻¹ → T₂ = ${(1 / inv).toFixed(2)} K = ${t2.toFixed(1)} °C. Lower pressure, lower boiling point — the cooks need a pressure cooker.`,
          ],
          steps: [`ln(${p2}/${p1}) = ${Math.log(p2 / p1).toFixed(4)}`, `1/T₂ = 1/${t1 + 273.15} − (8.314 × ${Math.log(p2 / p1).toFixed(4)})/${dHvap * 1000}`, `T₂ = ${(1 / inv).toFixed(2)} K = ${t2.toFixed(1)} °C`],
          trap: "Using ΔH_vap in kJ while R is in J gives a boiling point near absolute zero. Unit discipline is the whole problem.",
        });
      }),
      tpl("c11-p5", "Crystal type and properties", "types of solids", 2, (rng) => {
        const pool = [
          { sp: "Diamond", type: "covalent network crystal", why: "Every carbon is covalently bonded to four others in one continuous 3-D network — hence extreme hardness, very high melting point and no conductivity." },
          { sp: "Dry ice (solid CO₂)", type: "molecular crystal", why: "Discrete CO₂ molecules held only by dispersion forces — soft, sublimes at −78 °C, non-conducting." },
          { sp: "NaCl", type: "ionic crystal", why: "Alternating Na⁺ and Cl⁻ held by electrostatic lattice energy — hard, brittle, high melting, conducts only when molten or dissolved." },
          { sp: "Brass (Cu/Zn)", type: "metallic crystal", why: "Cations in a sea of delocalised electrons — conducts in the solid state, malleable, lustrous." },
          { sp: "Quartz (SiO₂)", type: "covalent network crystal", why: "A continuous Si–O tetrahedral network; unlike glass (amorphous SiO₂) it has a sharp melting point." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([...new Set([p.type, "ionic crystal", "molecular crystal", "metallic crystal", "covalent network crystal"])]).slice(0, 4);
        const finalOpts = opts.includes(p.type) ? opts : [p.type, ...opts.slice(0, 3)];
        return choice("c11-p5", "Crystal type and properties", "types of solids", {
          prompt: `Classify the crystal type of ${p.sp} and justify it from its properties.`,
          choices: finalOpts,
          answer: finalOpts.indexOf(p.type),
          tiers: [
            "Ask what the particles ARE (ions, molecules, atoms, cations+electrons) and what holds them together.",
            "Hard + high melting + non-conducting = network or ionic (test solubility/conductivity when molten). Soft + low melting = molecular. Conducting + malleable = metallic.",
            p.why,
          ],
          steps: [p.sp, p.why, `→ ${p.type}`],
          trap: "Glass and quartz are the SAME composition (SiO₂) but different order: amorphous vs crystalline. Order, not composition, defines a crystal.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Armour of Unknown Crystal",
    mystery:
      "Chemical Mystery: salvagers recovered a light, hard, transparent plate. Is it diamond (network), sapphire-like ionic oxide, or glass (amorphous)? Diffraction settles it: a sharp Bragg pattern means crystalline, a diffuse halo means glass. Then design the pressure cooker that lets the mountain outpost cook at 120 °C.",
    intro: [
      { s: "tala", t: "It stops a chisel, it is transparent, and it weighs almost nothing. Vex wants it for the temple window and offers a winter of grain.", e: "think" },
      { s: "kira", t: "Then it is worth knowing what it is. Crystalline solids give sharp Bragg peaks; amorphous glass gives a broad halo. One diffraction run settles a winter of grain.", e: "hype" },
      { s: "bram", t: "And if it is just glass?", e: "think" },
      { s: "kira", t: "Then we keep it, because a hard transparent plate is a window, a lens and a spectrometer slit — and we make our own from the blessed earth.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · measure the lattice spacing",
        template: tpl("c11-b1", "Bragg measurement", "X-ray diffraction", 3, () => {
          const lam = 154;
          const theta = 21.9;
          const d = lam / (2 * Math.sin((theta * Math.PI) / 180));
          return numeric("c11-b1", "Bragg measurement", "X-ray diffraction", {
            prompt: `The plate gives a first-order (n = 1) reflection at θ = ${theta}° with Cu Kα radiation (λ = ${lam} pm). Compute the plane spacing d in pm, and state what a SHARP peak implies about the material.`,
            givens: `2d sinθ = nλ · n = 1`,
            answer: d,
            unit: "pm",
            sigFigs: 3,
            relTol: 0.02,
            tiers: [
              "First order means n = 1, so d = λ/(2 sinθ). Sharp peaks require long-range periodic order.",
              `d = ${lam}/(2 × sin ${theta}°).`,
              `sin ${theta}° = ${Math.sin((theta * Math.PI) / 180).toFixed(4)} → d = ${d.toFixed(1)} pm ≈ 206 pm — consistent with an ionic oxide lattice. A sharp peak proves the plate is CRYSTALLINE, not glass.`,
            ],
            steps: [`d = nλ/(2 sinθ)`, `= ${lam}/(2 × ${Math.sin((theta * Math.PI) / 180).toFixed(4)})`, `= ${d.toFixed(1)} pm`, "sharp peak → crystalline long-range order"],
            trap: "Glass would give a broad diffuse halo centred near 20–25° 2θ — the classic amorphous signature.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · density check",
        template: tpl("c11-b2", "Crystal density check", "unit cells", 3, () => {
          const a = 554;
          const n = 4;
          const M = 101.96;
          const rho = (n * M) / (NA * Math.pow(a * 1e-10, 3));
          return numeric("c11-b2", "Crystal density check", "unit cells", {
            prompt: `Diffraction gives a cubic cell with a = ${a} pm containing ${n} formula units of Al₂O₃ (M = ${M} g/mol). Compute the density in g/cm³ and compare with the measured 3.99 g/cm³.`,
            givens: `ρ = n·M/(Nₐ·a³)`,
            answer: rho,
            unit: "g/cm³",
            sigFigs: 3,
            relTol: 0.05,
            tiers: [
              "Convert the edge from pm to cm (×10⁻¹⁰), cube it, then divide the cell mass by the cell volume.",
              `V = (${a}e-10 cm)³; mass = ${n} × ${M}/6.022e23 g; ρ = mass/V.`,
              `V = ${Math.pow(a * 1e-10, 3).toExponential(3)} cm³, mass = ${(n * M / NA).toExponential(3)} g → ρ = ${rho.toFixed(2)} g/cm³, matching corundum's measured 3.99 g/cm³: the plate is crystalline alumina.`,
            ],
            steps: [`a = ${a} pm = ${(a * 1e-10).toExponential(3)} cm`, `V = ${Math.pow(a * 1e-10, 3).toExponential(3)} cm³`, `mass/cell = ${(n * M / NA).toExponential(3)} g`, `ρ = ${rho.toFixed(2)} g/cm³`],
            trap: "Real corundum (α-Al₂O₃) is hexagonal; this cubic cell is a teaching simplification with the same density. A measured density well below 3.99 would point to a porous or forged sample.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · the pressure cooker",
        puzzle: {
          kind: "sequence",
          brief: "Design the cooker so the outpost boils water at 120 °C instead of 84 °C.",
          steps: [
            "1. Seal the vessel so vapour cannot escape.",
            "2. Heat until the internal vapour pressure exceeds atmospheric.",
            "3. Set a weighted relief valve to hold the pressure at the target (≈ 2 atm for 120 °C).",
            "4. Boiling now occurs only when P_vapour equals the HIGHER internal pressure.",
            "5. Include an interlock so the lid cannot open while pressurised.",
            "6. Log temperature and pressure so the cooking time can be standardised.",
          ],
          shuffled: [
            "4. Boiling now occurs only when P_vapour equals the HIGHER internal pressure.",
            "1. Seal the vessel so vapour cannot escape.",
            "6. Log temperature and pressure so the cooking time can be standardised.",
            "3. Set a weighted relief valve to hold the pressure at the target (≈ 2 atm for 120 °C).",
            "5. Include an interlock so the lid cannot open while pressurised.",
            "2. Heat until the internal vapour pressure exceeds atmospheric.",
          ],
          trap: "A sealed vessel with no relief valve is the exploding cylinder from Chapter 5 again. Step 3 is a safety requirement, not a convenience.",
        },
      },
    ],
    outro: [
      { s: "tala", t: "Crystalline alumina, sharp peaks, and a cooker that reaches 120 °C at four thousand metres. The temple can have its grain back.", e: "smug" },
      { s: "kira", t: "ARC III COMPLETE. We can now see atoms, predict them, bond them and stack them. Next: scale. Solutions, speed, balance and power.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Pressure Cooker, Insulated Aqueduct & X-ray Diffractometer. Element badges: Si, Cl, Ar, I. ARC IV awaits." },
    ],
    reward: "Pressure Cooker, Insulated Aqueduct & X-ray Diffractometer",
  },
};

const R_GAS_C = 8.314;
void clean; void MM;

export const ARC3_CHAPTERS: Chapter[] = [ch7, ch8, ch9, ch10, ch11];
