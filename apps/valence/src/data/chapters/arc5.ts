import type { Chapter } from "./types";
import { SIM_GOALS } from "./types";
import { choice, clean, numeric, tpl } from "./helpers";

/* ═══════════════════════════════════════════════════════════════════════════
   ARC V — THE MODERN FRONTIER (Chapters 19–25)
   ═══════════════════════════════════════════════════════════════════════════ */

const C2 = 2.998e8;
const F = 96485;

/* ───────────────────── CHAPTER 19 · NUCLEAR CHEMISTRY ───────────────────── */

const ch19: Chapter = {
  id: 19, arc: 5,
  title: "Nuclear Chemistry",
  subtitle: "Investigate a natural fission reactor, stop the fallout, and diagnose with tracers",
  crisis:
    "A survey team found a uranium deposit that has been quietly running its own chain reaction for two billion years — the Oklo phenomenon — and, nearby, a rusting cask from the Old World leaking radiation into the grain store. The Kingdom needs shielding, dosimetry and a tracer technique for medicine.",
  invention: { name: "Geiger Counting Station, Shielded Cask & Tracer Clinic", icon: "☢️", desc: "A lead-and-boron shielded store, a counting station with half-life charts, and a tracer protocol for diagnosing blockages without surgery." },
  prerequisites: [18],
  elementBadges: ["U", "Ra", "Tc", "I"],
  sections: [
    "19.1 Balancing nuclear equations; conservation of mass number and atomic number",
    "19.2 Nuclear stability: the belt of stability, neutron/proton ratio, binding energy and mass defect",
    "19.3 Natural radioactivity: alpha, beta (β⁻, β⁺), gamma and electron capture; decay series",
    "19.4 Radioactive decay kinetics: first-order, half-life and radiometric dating",
    "19.5 Nuclear transmutation and induced reactions; particle accelerators",
    "19.6 Nuclear fission: chain reactions, critical mass, reactors and breeding",
    "19.7 Nuclear fusion: the Sun, the mass–energy advantage and the confinement problem",
    "19.8 Isotopes as tracers; medical imaging (PET, SPECT) and radiotherapy",
    "19.9 Biological effects of radiation: absorbed dose (rad/Gy) and equivalent dose (rem/Sv)",
  ],
  equations: [
    { eq: "ΔE = Δm·c²", name: "Mass–energy equivalence", note: "1 u = 931.5 MeV. Mass defect is the binding energy that holds the nucleus together." },
    { eq: "N = N₀(1/2)^(t/t½)", name: "Decay law", note: "First order; t½ = 0.693/λ." },
    { eq: "⁴₂He, ⁰₋₁e, ⁰₀γ", name: "Radiation symbols", note: "α reduces A by 4 and Z by 2; β⁻ raises Z by 1 with A unchanged; γ changes neither." },
    { eq: "binding energy per nucleon ≈ 8.8 MeV at A ≈ 56", name: "Stability curve", note: "Fission of heavy nuclei and fusion of light nuclei both move toward Fe-56, releasing energy." },
    { eq: "Sv = Gy × weighting factor", name: "Dose equivalence", note: "α = 20, β/γ = 1 — alpha is far more damaging internally." },
  ],
  vocab: [
    { term: "Mass defect", def: "The mass missing from a nucleus compared with its separate nucleons; it is the binding energy." },
    { term: "Critical mass", def: "The minimum fissile mass in which neutron production equals neutron loss (k = 1)." },
    { term: "Transmutation", def: "Conversion of one element into another by nuclear reaction." },
    { term: "Tracer", def: "A radioisotope whose radiation can be followed through a chemical or biological process." },
    { term: "Positron emission", def: "p → n + e⁺ + ν; the basis of PET imaging when the positron annihilates to give two 511 keV photons." },
  ],
  traps: [
    "Balance A (superscripts) and Z (subscripts) separately in every nuclear equation.",
    "β⁻ decay INCREASES Z by 1 (a neutron becomes a proton); β⁺ DECREASES Z by 1.",
    "Half-life is independent of temperature, pressure and chemical form — you cannot speed up decay.",
    "Alpha particles are stopped by paper but are the most damaging if ingested (weighting factor 20).",
    "Fission releases energy for heavy nuclei only; for light nuclei fusion does. Iron-56 is the peak.",
  ],
  coldOpen: [
    { s: "tala", t: "The grain store next to the rusting cask has killed three rats in a day, and the surveyor's plate fogged in an hour.", e: "grim" },
    { s: "bram", t: "And two kilometres away there is a uranium seam that has been BURNING for two billion years without melting. Nobody lit it.", e: "shock" },
    { s: "kira", t: "Groundwater was the moderator. Uranium-235 was three percent of natural uranium back then — enough for a slow, self-regulating natural reactor. Oklo, Gabon, on the old world. This is the second one anybody has ever found.", e: "hype" },
    { s: "bram", t: "WAIT — WHY does the nucleus care about water?", e: "shock" },
    { s: "kira", t: "Because fission neutrons come out fast, and U-235 only catches slow ones. Water slows them. No water, the reaction stops; water returns, it starts. A natural control rod made of rain.", e: "think" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "Fire a neutron into the lattice, watch k_eff, then pull the rods. Then switch to the decay tab and measure a half-life by eye.", e: "think" }],
    sims: [
      { id: "nuclear", variant: "chain", title: "Fission Chain Reaction", why: "U-235 lattice, neutron multiplication, control rods and a live k_eff readout from subcritical to supercritical." },
      { id: "nuclear", variant: "decay", title: "Half-Life Decay Curve", why: "First-order decay plotted live with activity A = λN." },
      { id: "nuclear", variant: "deflect", title: "Radiation Deflector", why: "Separate α, β and γ in crossed electric and magnetic fields." },
    ],
    objectives: [
      { id: SIM_GOALS.nuclear[1], text: "Sustain a chain reaction (k_eff ≈ 1) by adjusting rod insertion and lattice size.", sim: "nuclear" },
      { id: SIM_GOALS.nuclear[0], text: "Measure one half-life from the decay curve and relate it to λ = 0.693/t½.", sim: "nuclear" },
      { id: SIM_GOALS.nuclear[2], text: "Identify each radiation type by its deflection direction and magnitude.", sim: "nuclear" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Shield the cask, set the exclusion radius and write the dosimetry protocol. I want it in a form a fourteen-year-old can follow.", e: "grim" }],
    puzzle: {
      kind: "sequence",
      brief: "Build a safe storage protocol for the leaking cask.",
      steps: [
        "1. Survey with a counter and map dose rate versus distance (inverse-square law).",
        "2. Identify the radiation type by absorption tests: paper stops α, aluminium stops β, lead attenuates γ.",
        "3. Apply TIME, DISTANCE, SHIELDING in that order of effectiveness.",
        "4. Repackage in lead plus a boron-containing inner layer for any neutron emission.",
        "5. Set the exclusion boundary where dose rate falls below the public limit.",
        "6. Log personal dose with film badges and rotate workers to stay below annual limits.",
      ],
      shuffled: [
        "4. Repackage in lead plus a boron-containing inner layer for any neutron emission.",
        "1. Survey with a counter and map dose rate versus distance (inverse-square law).",
        "6. Log personal dose with film badges and rotate workers to stay below annual limits.",
        "3. Apply TIME, DISTANCE, SHIELDING in that order of effectiveness.",
        "5. Set the exclusion boundary where dose rate falls below the public limit.",
        "2. Identify the radiation type by absorption tests: paper stops α, aluminium stops β, lead attenuates γ.",
      ],
      trap: "Distance is free and follows an inverse-square law — doubling distance quarters the dose. Most people reach for shielding first and waste their time budget.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "The cask is a reliquary. Its glow is holiness made visible.", e: "smug" }, { s: "kira", t: "Its glow is Cherenkov radiation and its dose rate is 40 mSv/h. Holiness does not fog photographic plates in an hour; ionising radiation does.", e: "hype" }],
    problems: [
      tpl("c19-p1", "Balancing nuclear equations", "nuclear equations", 2, (rng) => {
        const pool = [
          { eq: "²³⁸₉₂U → ? + ⁴₂He", a: "²³⁴₉₀Th", why: "α decay: A − 4 = 234, Z − 2 = 90, which is thorium." },
          { eq: "¹⁴₆C → ? + ⁰₋₁e", a: "¹⁴₇N", why: "β⁻ decay: A unchanged at 14, Z + 1 = 7, which is nitrogen." },
          { eq: "²³⁵₉₂U + ¹₀n → ¹⁴¹₅₆Ba + ? + 3 ¹₀n", a: "⁹²₃₆Kr", why: "Balance A: 235 + 1 = 141 + x + 3 → x = 92. Balance Z: 92 = 56 + y → y = 36, krypton." },
          { eq: "²²₆₈₈Ra → ? + ⁴₂He", a: "²²²₈₆Rn", why: "α decay of radium gives radon-222 — the gas that accumulates in basements." },
          { eq: "¹⁸₉F → ? + ⁰₊₁e", a: "¹⁸₈O", why: "β⁺ decay: Z − 1 = 8 (oxygen), A unchanged. This is the PET isotope." },
          { eq: "⁶⁰₂₇Co → ⁶⁰₂₈Ni + ?", a: "⁰₋₁e (beta particle)", why: "Z increases by 1 with A constant → β⁻ emission; cobalt-60 therapy sources." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.a, "²³⁴₉₂U", "¹⁴₅B", "⁹²₃₈Sr", "²²²₈₈Ra"]);
        return choice("c19-p1", "Balancing nuclear equations", "nuclear equations", {
          prompt: `Complete and identify the missing species: ${p.eq}`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(p.a),
          tiers: [
            "Two conservation laws: the sum of mass numbers (superscripts) and the sum of atomic numbers (subscripts) must each balance.",
            "Add up A and Z on both sides, solve for the unknown, then read the element from Z.",
            p.why,
          ],
          steps: [p.eq, p.why, `→ ${p.a}`],
          trap: "The element is defined by Z only. A = 234 with Z = 90 is thorium, whatever the mass number.",
        });
      }),
      tpl("c19-p2", "Mass defect and binding energy", "nuclear energetics", 3, (rng) => {
        const dm = clean(rng, 0.02, 0.22, 3);
        const e = dm * 931.5;
        return numeric("c19-p2", "Mass defect and binding energy", "nuclear energetics", {
          prompt: `A nucleus has a mass defect of ${dm} u. Compute its total binding energy in MeV (1 u = 931.5 MeV).`,
          givens: `ΔE = Δm·c² · 1 u ≡ 931.5 MeV/c²`,
          answer: e,
          unit: "MeV",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "The mass defect converted to energy using the u-to-MeV equivalence gives the binding energy directly.",
            `E = ${dm} × 931.5 MeV.`,
            `E = ${e.toFixed(1)} MeV total binding energy. Divide by the nucleon count for BE/nucleon — the stability curve peaks near 8.8 MeV at A ≈ 56.`,
          ],
          steps: [`ΔE = Δm × 931.5 MeV/u`, `= ${dm} × 931.5`, `= ${e.toFixed(1)} MeV`],
          trap: "Chemical bond energies are a few eV; nuclear binding is MeV — a factor of a million. That is the whole reason nuclear power exists.",
        });
      }),
      tpl("c19-p3", "Radiometric dating", "decay kinetics", 3, (rng) => {
        const isotopes = [
          { n: "¹⁴C", t12: 5730, unit: "years" },
          { n: "⁴⁰K", t12: 1.25e9, unit: "years" },
          { n: "²³⁸U", t12: 4.47e9, unit: "years" },
        ];
        const iso = rng.pick(isotopes);
        const frac = rng.pick([0.5, 0.25, 0.125, 0.75]);
        const t = (iso.t12 / Math.LN2) * Math.log(1 / frac);
        return numeric("c19-p3", "Radiometric dating", "decay kinetics", {
          prompt: `A mineral retains ${(frac * 100).toFixed(1)} % of its original ${iso.n} (t½ = ${iso.t12.toExponential(2)} a). Compute its age in years.`,
          givens: `t = (t½/0.693)·ln(N₀/N)`,
          answer: t,
          unit: "years",
          sigFigs: 3,
          relTol: 0.04,
          tiers: [
            "Count half-lives first as a sanity check, then use the logarithmic form for the exact answer.",
            `k = 0.693/${iso.t12.toExponential(2)}; t = ln(1/${frac})/k.`,
            `ln(1/${frac}) = ${Math.log(1 / frac).toFixed(4)} → t = ${t.toExponential(3)} years (${frac === 0.25 ? "exactly two half-lives" : frac === 0.5 ? "one half-life" : frac === 0.125 ? "three half-lives" : "a fraction of a half-life"}).`,
          ],
          steps: [`k = 0.693/t½ = ${(Math.LN2 / iso.t12).toExponential(3)} a⁻¹`, `t = ln(N₀/N)/k = ${Math.log(1 / frac).toFixed(4)}/${(Math.LN2 / iso.t12).toExponential(3)}`, `= ${t.toExponential(3)} a`],
          trap: "¹⁴C works only to ~50 000 years; beyond that use ⁴⁰K or ²³⁸U. Using carbon on a rock gives a meaningless 'modern' age.",
        });
      }),
      tpl("c19-p4", "Dose and shielding", "biological effects", 2, (rng) => {
        const gy = clean(rng, 0.05, 2.5, 2);
        const kind = rng.pick(["alpha", "beta", "gamma"]);
        const w = kind === "alpha" ? 20 : 1;
        const sv = gy * w;
        return numeric("c19-p4", "Dose and shielding", "biological effects", {
          prompt: `A worker receives an absorbed dose of ${gy} Gy from ${kind} radiation. Compute the equivalent dose in Sv.`,
          givens: `Sv = Gy × weighting factor (${kind}: ${w})`,
          answer: sv,
          unit: "Sv",
          sigFigs: 3,
          relTol: 0.01,
          tiers: [
            "The same energy deposited does different biological damage depending on the radiation's ionisation density.",
            `Equivalent dose = ${gy} × ${w}.`,
            `= ${sv.toFixed(2)} Sv. ${kind === "alpha" ? "Alpha's factor of 20 makes internal contamination far worse than an equal gamma dose." : "Beta and gamma carry a weighting factor of 1."}`,
          ],
          steps: [`absorbed dose = ${gy} Gy`, `weighting factor = ${w}`, `equivalent dose = ${sv.toFixed(2)} Sv`],
          trap: "A 5 Sv whole-body dose is roughly lethal; 0.05 Sv raises lifetime cancer risk measurably but is survivable. Context matters more than the number.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Two-Billion-Year Reactor",
    mystery: "Chemistry in Action (Oklo): explain how a natural uranium seam ran a self-regulating chain reaction, quantify the energy from a fission event, and set the exclusion zone around the leaking cask.",
    intro: [
      { s: "vex", t: "The glowing seam is a vein of the world's heart. Mine it and you doom us all.", e: "smug" },
      { s: "kira", t: "It has been burning by itself for two billion years and it has doomed nothing, because groundwater moderates and boils away in a cycle. The dangerous thing here is the cask, not the seam.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · energy per fission",
        template: tpl("c19-b1", "Fission energetics", "mass–energy", 3, () => {
          const dm = 0.2127;
          const mev = dm * 931.5;
          return numeric("c19-b1", "Fission energetics", "mass–energy", {
            prompt: `²³⁵U + n → ¹⁴¹Ba + ⁹²Kr + 3n has a mass defect of ${dm} u per fission. Compute the energy released in MeV, and the energy per MOLE of ²³⁵U in TJ/mol.`,
            givens: `1 u = 931.5 MeV · 1 MeV = 1.602 × 10⁻¹³ J · Nₐ = 6.022 × 10²³`,
            answer: mev,
            unit: "MeV",
            sigFigs: 3,
            relTol: 0.02,
            tiers: [
              "Convert the mass defect to MeV, then scale up by Avogadro's number and convert to joules.",
              `E = ${dm} × 931.5 = ${mev.toFixed(1)} MeV per fission; per mole = ${mev.toFixed(1)} × 1.602e-13 × 6.022e23 J.`,
              `E = ${mev.toFixed(1)} MeV/fission ≈ ${(mev * 1.602e-13 * 6.022e23 / 1e12).toFixed(1)} TJ/mol — about two million times the energy of burning the same mass of coal.`,
            ],
            steps: [`ΔE = 0.2127 × 931.5 = ${mev.toFixed(1)} MeV`, `× 1.602e-13 J/MeV = ${(mev * 1.602e-13).toExponential(3)} J per fission`, `× Nₐ = ${(mev * 1.602e-13 * 6.022e23 / 1e12).toFixed(1)} TJ/mol`],
            trap: "The 200 MeV appears mostly as kinetic energy of the fragments, which is what heats the reactor — not as the gamma flash.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 2 · why the natural reactor was safe",
        puzzle: {
          kind: "sequence",
          brief: "Explain the Oklo self-regulation cycle in order.",
          steps: [
            "1. Groundwater seeps into the uranium-rich seam and moderates (slows) the fission neutrons.",
            "2. Slow neutrons are captured by U-235, sustaining a chain reaction (k ≈ 1).",
            "3. The heat boils the water away, removing the moderator.",
            "4. Without moderation, neutrons stay fast and U-235 capture collapses — the reaction stops.",
            "5. The seam cools, water returns, and the cycle restarts.",
            "6. Over ~1 million years the U-235 fraction falls below the critical 3 %, and it stops for good.",
          ],
          shuffled: [
            "4. Without moderation, neutrons stay fast and U-235 capture collapses — the reaction stops.",
            "1. Groundwater seeps into the uranium-rich seam and moderates (slows) the fission neutrons.",
            "6. Over ~1 million years the U-235 fraction falls below the critical 3 %, and it stops for good.",
            "3. The heat boils the water away, removing the moderator.",
            "5. The seam cools, water returns, and the cycle restarts.",
            "2. Slow neutrons are captured by U-235, sustaining a chain reaction (k ≈ 1).",
          ],
          trap: "Two billion years ago natural uranium was ~3 % U-235 — the same enrichment used in power reactors today. Now it is 0.72 %, which is why Oklo cannot happen again.",
        },
      },
      {
        kind: "problem",
        label: "Stage 3 · the exclusion zone",
        template: tpl("c19-b2", "Inverse-square shielding", "dose safety", 2, () => {
          const d0 = 2.0;
          const r0 = 0.5;
          const limit = 0.0025;
          const r = r0 * Math.sqrt(d0 / limit);
          return numeric("c19-b2", "Inverse-square shielding", "dose safety", {
            prompt: `The cask gives ${d0} mSv/h at ${r0} m. Using the inverse-square law, at what distance (m) does the dose rate fall to the public limit of ${limit} mSv/h?`,
            givens: `dose ∝ 1/r² → r = r₀√(D₀/D)`,
            answer: r,
            unit: "m",
            sigFigs: 3,
            relTol: 0.03,
            tiers: [
              "Radiation from a point source spreads over a sphere, so intensity falls with the square of distance.",
              `r = ${r0} × √(${d0}/${limit}) = ${r0} × √${d0 / limit}.`,
              `r = ${r0} × ${Math.sqrt(d0 / limit).toFixed(1)} = ${r.toFixed(1)} m — that is the exclusion radius, before any shielding is added.`,
            ],
            steps: [`ratio = ${d0}/${limit} = ${d0 / limit}`, `√ratio = ${Math.sqrt(d0 / limit).toFixed(2)}`, `r = ${r0} × ${Math.sqrt(d0 / limit).toFixed(2)} = ${r.toFixed(1)} m`],
            trap: "Distance alone gives a factor of 800 here — cheaper and faster than any lead wall.",
          });
        }),
      },
    ],
    outro: [
      { s: "tala", t: "Exclusion fence at twenty metres, cask repackaged, grain store relocated, and the natural reactor left exactly alone as a research site.", e: "calm" },
      { s: "kira", t: "Two billion years of self-regulating fission, and the safety system was rain. Next: the sky itself.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Geiger Counting Station, Shielded Cask & Tracer Clinic. Element badges: U, Ra, Tc, I." },
    ],
    reward: "Geiger Counting Station, Shielded Cask & Tracer Clinic",
  },
};

/* ───────────────── CHAPTER 20 · CHEMISTRY IN THE ATMOSPHERE ─────────────── */

const ch20: Chapter = {
  id: 20, arc: 5,
  title: "Chemistry in the Atmosphere",
  subtitle: "Clear the dome's smog, save the marble towers, and read the ozone hole",
  crisis:
    "The rebuilt city sits under a temperature inversion and its charcoal-fired forges have filled the dome with photochemical smog. Acid rain is dissolving the marble towers that hold the Kingdom's records, and the high-altitude survey teams report unusual UV burns.",
  invention: { name: "Atmospheric Monitoring Mast & Flue-Gas Scrubber", icon: "🌫️", desc: "A mast carrying ozone, NOx, SO₂ and particulate sensors, plus a wet limestone scrubber on every forge stack." },
  prerequisites: [19],
  elementBadges: ["N", "O", "S", "C"],
  sections: [
    "20.1 Structure of the atmosphere: troposphere, stratosphere, mesosphere, thermosphere; temperature inversions",
    "20.2 Photochemistry of the upper atmosphere; aurorae and ionospheric phenomena",
    "20.3 The Chapman cycle and stratospheric ozone; catalytic destruction by CFCs and NOx",
    "20.4 Volcanic gases and their climate effects",
    "20.5 The greenhouse effect: IR-active molecules, vibrational modes and radiative forcing",
    "20.6 Acid rain: formation of H₂SO₄ and HNO₃, effects on carbonate stone and lakes, and remediation",
    "20.7 Photochemical smog: NOx, VOCs, PAN and tropospheric ozone",
    "20.8 Indoor air pollutants: CO, radon, formaldehyde and particulates",
  ],
  equations: [
    { eq: "O₂ + hν(<242 nm) → 2O · O + O₂ + M → O₃", name: "Ozone formation", note: "Chapman cycle step 1–2 in the stratosphere." },
    { eq: "O₃ + hν(<320 nm) → O₂ + O", name: "Ozone photolysis", note: "This absorption is what shields the surface from UV-B." },
    { eq: "Cl + O₃ → ClO + O₂ ; ClO + O → Cl + O₂", name: "Catalytic destruction", note: "One chlorine radical destroys ~100 000 ozone molecules before being sequestered." },
    { eq: "SO₂ → H₂SO₄ ; NO₂ → HNO₃", name: "Acid rain", note: "Oxidation in droplets and on particles, then deposition." },
    { eq: "CaCO₃ + H₂SO₄ → CaSO₄ + H₂O + CO₂", name: "Marble attack", note: "Gypsum (CaSO₄) is soluble and spalls off, destroying detail." },
    { eq: "NO₂ + hν → NO + O ; O + O₂ → O₃", name: "Photochemical smog", note: "Tropospheric ozone is a pollutant, not a shield." },
  ],
  vocab: [
    { term: "Temperature inversion", def: "Warm air above cold, trapping pollutants near the ground — the London and Donora killer smogs." },
    { term: "Catalytic ozone destruction", def: "A radical cycle (Cl, NO, OH) that regenerates the catalyst, so trace amounts do enormous damage." },
    { term: "Photochemical oxidant", def: "O₃, PAN and aldehydes formed by sunlight acting on NOx and VOCs." },
    { term: "Radiative forcing", def: "The imbalance in Earth's energy budget caused by IR-absorbing gases." },
    { term: "Radon", def: "A naturally radioactive noble gas from uranium-bearing rock; the leading cause of lung cancer in non-smokers indoors." },
  ],
  traps: [
    "Stratospheric ozone is protective; tropospheric ozone is a pollutant. Same molecule, opposite roles.",
    "CO₂ is IR-active because its bonds can change dipole during vibration; N₂ and O₂ cannot, so they are not greenhouse gases.",
    "CFCs are inert in the troposphere — that stability is exactly why they reach the stratosphere intact.",
    "Acid rain attacks carbonate stone chemically; it damages lakes by mobilising toxic Al³⁺ at low pH.",
    "CO binds haemoglobin ~200× more strongly than O₂ — it is a coordination-chemistry poison, not a simple asphyxiant.",
  ],
  coldOpen: [
    { s: "tala", t: "The dome has not cleared in nine days, the marble records are sweating and flaking, and the survey team came back with sunburn at altitude in winter.", e: "grim" },
    { s: "bram", t: "Three separate curses then.", e: "grim" },
    { s: "kira", t: "One curse: an inversion trapping forge NOx and VOCs, sunlight making ozone at ground level, and the same ozone MISSING from the stratosphere where it used to filter UV. Opposite problems, one chemistry.", e: "think" },
    { s: "bram", t: "WAIT — WHY would the good ozone up there and the bad ozone down here be the same molecule?", e: "shock" },
    { s: "kira", t: "Because chemistry does not care about altitude, only about what is nearby. Up there ozone absorbs UV before it reaches you. Down here it oxidises your lung tissue before you exhale. Same molecule, different neighbours.", e: "hype" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "Use the emission lab to see which wavelengths atoms and molecules absorb, and the Clausius plot for how vapour pressure controls droplet chemistry.", e: "think" }],
    sims: [
      { id: "orbital", variant: "emission", title: "Absorption & Emission", why: "Why O₂ absorbs below 242 nm and O₃ below 320 nm — the electronic transitions that shield the surface." },
      { id: "plot", variant: "clausius", title: "Droplet Thermodynamics", why: "Vapour pressure and temperature control whether droplets form, freeze or evaporate in a plume." },
    ],
    objectives: [
      { id: SIM_GOALS.orbital[0], text: "Fire a UV-range transition and connect photon energy to the bond-breaking threshold for O₂.", sim: "orbital" },
      { id: SIM_GOALS.plot[0], text: "Trace the vapour-pressure curve to see when plume droplets persist.", sim: "plot" },
      { id: SIM_GOALS.plot[2], text: "Read ΔH_vap from the slope — the energy scale of atmospheric water.", sim: "plot" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Design the scrubber and the monitoring mast. I need to know which gas each stage removes and how we will prove it worked.", e: "smug" }],
    puzzle: {
      kind: "balance",
      brief: "Balance the wet limestone flue-gas desulfurization reaction that turns SO₂ into gypsum.",
      species: ["CaCO₃", "SO₂", "O₂", "CaSO₄", "CO₂"],
      split: 3,
      solution: [2, 2, 1, 2, 2],
      trap: "2 CaCO₃ + 2 SO₂ + O₂ → 2 CaSO₄ + 2 CO₂. The O₂ is easy to forget: sulfite must be oxidised to sulfate before it becomes stable gypsum.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "The smoke is the breath of industry and the sky belongs to the Order.", e: "smug" }, { s: "kira", t: "The smoke is 40 ppb of ozone at ground level, and it is reducing the lung capacity of every child in the dome. The sky keeps score.", e: "hype" }],
    problems: [
      tpl("c20-p1", "Ozone photolysis energy", "photochemistry", 2, (rng) => {
        const lam = rng.pick([242, 300, 320, 280]);
        const e = (6.626e-34 * 2.998e8) / (lam * 1e-9) / 1.602e-19;
        return numeric("c20-p1", "Ozone photolysis energy", "photochemistry", {
          prompt: `Splitting O₂ takes about 5.1 eV. Compute the energy of a ${lam} nm photon in eV to see whether it can do it (h = 6.626 × 10⁻³⁴ J·s, c = 2.998 × 10⁸ m/s, 1 eV = 1.602 × 10⁻¹⁹ J).`,
          givens: `E = hc/λ`,
          answer: e,
          unit: "eV",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Compute in joules first, then divide by the charge of an electron to get eV.",
            `E = (6.626e-34 × 2.998e8)/(${lam}e-9) J, then ÷ 1.602e-19.`,
            `E = ${e.toFixed(2)} eV. The O=O bond is about 5.1 eV, which is why 242 nm is the threshold for oxygen photolysis.`,
          ],
          steps: [`λ = ${(lam * 1e-9).toExponential(3)} m`, `E = hc/λ = ${((6.626e-34 * 2.998e8) / (lam * 1e-9)).toExponential(3)} J`, `= ${e.toFixed(2)} eV`],
          trap: "Shorter wavelength = higher energy. Anything below the threshold wavelength splits the bond; anything above does nothing, however intense.",
        });
      }),
      tpl("c20-p2", "Catalytic ozone destruction", "catalytic cycles", 2, (rng) => {
        const n = rng.pick([1, 2, 5]);
        const perCl = 1e5;
        const destroyed = n * perCl;
        return numeric("c20-p2", "Catalytic ozone destruction", "catalytic cycles", {
          prompt: `A single chlorine radical released from a CFC destroys about 1 × 10⁵ ozone molecules before being sequestered in a reservoir species. If ${n} × 10⁶ such chlorine radicals reach the stratosphere, how many ozone molecules are destroyed? (Report in units of 10¹¹.)`,
          givens: `N_O₃ = N_Cl × 10⁵`,
          answer: (n * 1e6 * perCl) / 1e11,
          unit: "×10¹¹",
          sigFigs: 2,
          relTol: 0.03,
          tiers: [
            "Catalysis means one particle does the job over and over. Multiply, do not add.",
            `N = ${n} × 10⁶ × 10⁵ = ${n} × 10¹¹ ozone molecules.`,
            `= ${(n * 1e11).toExponential(2)} molecules destroyed by a mere ${n} million radicals — why the Montreal Protocol mattered.`,
          ],
          steps: [`N_Cl = ${n}e6`, `× 1e5 cycles each`, `= ${(n * 1e11).toExponential(1)} O₃ molecules`],
          trap: "CFC stability in the lower atmosphere is what allows them to reach the stratosphere — 'chemically inert' is not 'environmentally safe'.",
        });
      }),
      tpl("c20-p3", "Acid rain and marble", "acid rain", 3, (rng) => {
        const so2 = clean(rng, 2, 25, 3);
        const h2so4 = so2;
        const caco3 = (h2so4 / 64.07) * 100.09;
        return numeric("c20-p3", "Acid rain and marble", "acid rain", {
          prompt: `A forge stack emits ${so2} kg of SO₂, all of which is oxidised to H₂SO₄ and deposited on the marble records (CaCO₃ + H₂SO₄ → CaSO₄ + H₂O + CO₂). Compute the mass of marble dissolved, in kg.`,
          givens: `M(SO₂) = 64.07 g/mol · M(CaCO₃) = 100.09 g/mol · 1:1 mole ratio`,
          answer: caco3,
          unit: "kg",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "One mole of SO₂ becomes one mole of sulfuric acid, which dissolves one mole of calcium carbonate.",
            `n(SO₂) = ${so2}/64.07 kmol → n(CaCO₃) = same → m = n × 100.09 kg/kmol.`,
            `m = ${(so2 / 64.07 * 100.09).toFixed(2)} kg of marble per ${so2} kg of SO₂ — more stone lost than smoke emitted.`,
          ],
          steps: [`n(SO₂) = ${so2} kg / 64.07 = ${(so2 / 64.07).toFixed(4)} kmol`, `1:1 → same moles of CaCO₃`, `m = ${(so2 / 64.07).toFixed(4)} × 100.09 = ${caco3.toFixed(2)} kg`],
          trap: "The product CaSO₄·2H₂O (gypsum) occupies MORE volume than the calcite it replaced, so it spalls off and takes the carved detail with it.",
        });
      }),
      tpl("c20-p4", "Indoor pollutants", "indoor air", 2, (rng) => {
        const pool = [
          { q: "A household in a granite basement reports headaches that vanish when they sleep elsewhere. A combustion appliance is vented indoors. What is the most likely agent and its mechanism?", a: "Carbon monoxide — it binds haemoglobin ~200× more strongly than O₂ as a coordinate covalent ligand, blocking oxygen transport", wrong: ["Radon — it binds haemoglobin and blocks oxygen", "Formaldehyde — it oxidises haemoglobin to methaemoglobin", "Ozone — it displaces oxygen from the air"] },
          { q: "Which indoor pollutant is a noble gas, comes from uranium-bearing rock, and is the leading cause of lung cancer in non-smokers?", a: "Radon-222 — it seeps from the ground, decays to solid radioactive progeny that lodge in the lungs", wrong: ["Carbon monoxide", "Formaldehyde from pressed wood", "Nitrogen dioxide from gas stoves"] },
          { q: "Why is tropospheric ozone a health hazard while stratospheric ozone is essential?", a: "The same strong oxidant that absorbs UV at 25 km directly oxidises lung tissue and rubber at ground level; its role depends entirely on where it sits", wrong: ["Ground-level ozone is a different allotrope from stratospheric ozone", "Stratospheric ozone is warmer and therefore harmless", "Tropospheric ozone contains impurities from combustion"] },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.a, ...p.wrong]);
        return choice("c20-p4", "Indoor pollutants", "indoor air", {
          prompt: p.q,
          choices: opts,
          answer: opts.indexOf(p.a),
          tiers: [
            "Identify the source, then the mechanism at the molecular level.",
            "CO is a ligand that binds iron in haemoglobin; radon is an alpha-emitting gas with solid decay products; ozone is an oxidant.",
            p.a + ".",
          ],
          steps: [p.q, p.a],
          trap: "CO is odourless and colourless — symptoms are the only detector unless you install an electrochemical sensor.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Dome That Would Not Clear",
    mystery: "Chemistry in Action (Los Angeles-type photochemical smog + the marble record towers): diagnose the inversion, quantify the ozone production from NOx, size the scrubber for the forges, and choose the stone treatment that saves the archive.",
    intro: [
      { s: "tala", t: "Nine days of brown air, and the archive's carved lintels are losing their lettering. Both problems are the same forges.", e: "grim" },
      { s: "kira", t: "NOx plus sunlight makes ozone down here; SO₂ plus water makes acid that eats the stone. Two scrubbing targets, one stack.", e: "think" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · the ozone budget",
        template: tpl("c20-b1", "Smog ozone production", "photochemistry", 3, () => {
          const nox = 0.08;
          const voc = 0.03;
          const ratio = nox / voc;
          return numeric("c20-b1", "Smog ozone production", "photochemistry", {
            prompt: `The dome's air holds ${nox} ppm NOx and ${voc} ppm reactive VOC. Compute the NOx:VOC ratio and state which pollutant controls ozone production (the one in relative deficit is the limiting, controlling species).`,
            givens: `ratio = NOx/VOC`,
            answer: ratio,
            sigFigs: 3,
            relTol: 0.02,
            tiers: [
              "In VOC-rich (NOx-limited) air, cutting NOx reduces ozone. In NOx-rich air, cutting VOC is more effective — and cutting NOx can temporarily raise ozone.",
              `ratio = ${nox}/${voc} = ${(nox / voc).toFixed(2)}.`,
              `ratio = ${ratio.toFixed(2)} > 2, so the atmosphere here is VOC-rich and NOx-LIMITED: control the forges' NOx first.`,
            ],
            steps: [`ratio = ${ratio.toFixed(2)}`, "> 2 → NOx-limited regime", "control NOx emissions first"],
            trap: "In a NOx-saturated city centre, cutting NOx alone can make ozone WORSE locally by removing the NO that titrates it (NO + O₃ → NO₂ + O₂).",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 2 · the archive rescue",
        puzzle: {
          kind: "sequence",
          brief: "Save the marble record tower from acid attack, in the correct order.",
          steps: [
            "1. Measure the deposition rate and rain pH at the site before intervening.",
            "2. Install a sacrificial shelter so the stone stops getting wet immediately.",
            "3. Scrub the forge stacks (limestone wet scrubbing) to cut SO₂ at source.",
            "4. Do NOT wash the stone with acid or strong base — gypsum crusts must be removed mechanically by a conservator.",
            "5. Apply a breathable consolidant only where the surface has lost cohesion.",
            "6. Re-measure deposition annually to verify the source control worked.",
          ],
          shuffled: [
            "5. Apply a breathable consolidant only where the surface has lost cohesion.",
            "1. Measure the deposition rate and rain pH at the site before intervening.",
            "3. Scrub the forge stacks (limestone wet scrubbing) to cut SO₂ at source.",
            "6. Re-measure deposition annually to verify the source control worked.",
            "2. Install a sacrificial shelter so the stone stops getting wet immediately.",
            "4. Do NOT wash the stone with acid or strong base — gypsum crusts must be removed mechanically by a conservator.",
          ],
          trap: "Sealing stone with an impermeable coating traps moisture and accelerates decay. Source control (step 3) is the only permanent fix.",
        },
      },
      {
        kind: "problem",
        label: "Stage 3 · scrubber sizing",
        template: tpl("c20-b2", "Scrubber limestone demand", "acid rain stoichiometry", 3, () => {
          const so2 = 480;
          const caco3 = (so2 / 64.07) * 100.09;
          return numeric("c20-b2", "Scrubber limestone demand", "acid rain stoichiometry", {
            prompt: `A day's forge output contains ${so2} kg of SO₂. Using 2 CaCO₃ + 2 SO₂ + O₂ → 2 CaSO₄ + 2 CO₂, compute the mass of limestone (CaCO₃) required per day in kg.`,
            givens: `M(SO₂) = 64.07 · M(CaCO₃) = 100.09 · 1:1 mole ratio`,
            answer: caco3,
            unit: "kg",
            sigFigs: 3,
            relTol: 0.03,
            tiers: [
              "The balanced equation gives a 1:1 mole ratio between SO₂ and CaCO₃, so convert mass to moles and back.",
              `n(SO₂) = ${so2}/64.07 kmol; m(CaCO₃) = n × 100.09.`,
              `m = ${caco3.toFixed(0)} kg of limestone per day — and it produces saleable gypsum, which turns a waste stream into a building material.`,
            ],
            steps: [`n(SO₂) = ${(so2 / 64.07).toFixed(3)} kmol`, `m(CaCO₃) = ${(so2 / 64.07).toFixed(3)} × 100.09 = ${caco3.toFixed(1)} kg`],
            trap: "Scrubbers produce a solid waste stream. Designing for gypsum SALE rather than landfill is what makes desulfurization economically sustainable.",
          });
        }),
      },
    ],
    outro: [
      { s: "tala", t: "The dome cleared in four days of scrubbing, and the lintels are under shelter. The archive will outlive us after all.", e: "calm" },
      { s: "kira", t: "Atmospheric chemistry is stoichiometry on a planetary scale. Next: metals — because a scrubber is only as good as the alloy it is built from.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Atmospheric Monitoring Mast & Flue-Gas Scrubber. Element badges: N, O, S, C." },
    ],
    reward: "Atmospheric Monitoring Mast & Flue-Gas Scrubber",
  },
};

/* ─────────── CHAPTER 21 · METALLURGY AND THE CHEMISTRY OF METALS ────────── */

const ch21: Chapter = {
  id: 21, arc: 5,
  title: "Metallurgy and the Chemistry of Metals",
  subtitle: "Refine aluminium, copper and iron — and build the first transistor",
  crisis:
    "The Kingdom has ore and no metal. Iron from the bog is brittle, copper from the salvaged wire is contaminated, and the radio project needs semiconductor-grade silicon that does not exist anywhere in the wreckage. Everything depends on reduction chemistry and band theory.",
  invention: { name: "Blast Furnace, Hall–Héroult Pot & Silicon Zone-Refiner", icon: "🏗️", desc: "A coke-and-limestone blast furnace, a molten-cryolite aluminium pot, and a travelling-heater zone refiner producing 99.9999 % silicon." },
  prerequisites: [20],
  elementBadges: ["Fe", "Cu", "Al", "Si"],
  sections: [
    "21.1 Occurrence of metals: ores, minerals, gangue and concentration",
    "21.2 Metallurgical processes: pyrometallurgy (roasting, reduction, smelting), hydrometallurgy and electrometallurgy",
    "21.3 The band theory of metallic conduction: conductors, semiconductors and insulators",
    "21.4 n-type and p-type doping and the p–n junction",
    "21.5 Periodic trends among metals; alkali and alkaline earth metals",
    "21.6 Aluminium: the Hall–Héroult process, its energy cost and recycling",
    "21.7 Iron and steel: the blast furnace, the role of limestone, and carbon content",
    "21.8 Copper refining by electrolysis; zone refining for ultra-pure semiconductors",
  ],
  equations: [
    { eq: "Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂", name: "Blast furnace reduction", note: "CO (from coke + O₂) is the actual reducing agent, not the carbon itself." },
    { eq: "CaCO₃ → CaO + CO₂ ; CaO + SiO₂ → CaSiO₃", name: "Slag formation", note: "Limestone removes sandy gangue as a floating molten slag." },
    { eq: "Al₂O₃ dissolved in molten cryolite → 2 Al + 3/2 O₂", name: "Hall–Héroult", note: "Runs at ~960 °C, 4–5 V, 100–300 kA; carbon anodes are consumed." },
    { eq: "E_g: conductor 0, semiconductor 0.5–3 eV, insulator > 4 eV", name: "Band gap", note: "Si 1.12 eV, Ge 0.67 eV, GaAs 1.42 eV, diamond 5.5 eV." },
    { eq: "n-type: donor (P in Si) · p-type: acceptor (B in Si)", name: "Doping", note: "Group 15 donates electrons; Group 13 creates holes." },
  ],
  vocab: [
    { term: "Gangue", def: "The worthless rock accompanying an ore; removed by concentration and by slagging." },
    { term: "Roasting", def: "Heating a sulfide ore in air to convert it to the oxide, releasing SO₂." },
    { term: "Slag", def: "A molten silicate flux product that floats on the metal and protects it from re-oxidation." },
    { term: "Valence / conduction band", def: "The filled and empty bands; conduction requires accessible empty states." },
    { term: "Zone refining", def: "A moving molten zone sweeps impurities along a bar, achieving 99.9999999 % purity." },
  ],
  traps: [
    "In the blast furnace, CO does the reducing; coke's roles are fuel, CO source and (as carbon) a small direct reductant.",
    "Aluminium cannot be reduced by carbon — it is too reactive; only electrolysis of Al₂O₃ in cryolite works.",
    "Steel's properties depend on carbon content (0.02–2 %); cast iron (2–4 %) is brittle, mild steel is ductile.",
    "Doping does NOT make a semiconductor a conductor by adding charge alone — it changes the carrier TYPE and concentration.",
    "Zone refining works because impurities are more soluble in the melt than in the solid — not because they evaporate.",
  ],
  coldOpen: [
    { s: "bram", t: "I have ore. I have charcoal. I have a furnace hotter than anything the Order owns. And I have brittle grey metal that shatters when I quench it.", e: "angry" },
    { s: "kira", t: "That is cast iron — four percent carbon. You have dissolved so much carbon in the melt that it precipitates as graphite flakes, and the flakes are cracks waiting to happen. Steel is between 0.2 and 1 percent, and getting there is a controlled oxidation.", e: "think" },
    { s: "tala", t: "And the radio needs silicon purer than anything we have ever made.", e: "grim" },
    { s: "kira", t: "Nine nines pure. We reduce sand with carbon to metallurgical grade, convert to trichlorosilane, distil it — distillation is a chemistry trick, not a purity miracle — then decompose it and zone-refine the rod. Each step is one of the chapters you have already beaten.", e: "hype" },
    { s: "bram", t: "WAIT — WHY does adding a pinch of phosphorus make silicon conduct at all?", e: "shock" },
    { s: "kira", t: "Because phosphorus brings a fifth valence electron that has nowhere to bond, so it sits just below the conduction band and heat promotes it. One extra electron in a million changes the conductivity a thousandfold.", e: "hype" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "Slide the band gap from metal to insulator and watch the carrier count collapse exponentially, then dope it and light an LED.", e: "think" }],
    sims: [
      { id: "band", title: "Band Gap, Doping & LED", why: "Valence and conduction bands, thermally promoted carriers ∝ e^(−Eg/2kT), n- and p-type levels, and a forward-biased junction emitting λ = 1240/E_g." },
      { id: "cell", variant: "electrolytic", title: "Electrorefining & Smelting", why: "Faraday's law applied to copper refining and aluminium production." },
      { id: "lattice", title: "Metal Crystal Structure", why: "FCC ductility (Cu, Al) versus BCC strength (Fe) — the structural reason metals behave differently." },
    ],
    objectives: [
      { id: SIM_GOALS.band[0], text: "Set a semiconductor-scale gap (0.5–3 eV) and read the resulting carrier factor.", sim: "band" },
      { id: SIM_GOALS.band[1], text: "Dope n-type and p-type and identify donor versus acceptor levels.", sim: "band" },
      { id: SIM_GOALS.band[2], text: "Forward-bias the junction and record the emitted wavelength against λ = 1240/E_g.", sim: "band" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Give me the silicon purification train as a sequence. Each step must be one I can build with what we have.", e: "smug" }],
    puzzle: {
      kind: "sequence",
      brief: "Produce semiconductor-grade silicon from sand.",
      steps: [
        "1. Reduce silica with carbon in an arc furnace: SiO₂ + 2C → Si + 2CO (98 % metallurgical grade).",
        "2. React with HCl at 300 °C to form volatile trichlorosilane: Si + 3HCl → SiHCl₃ + H₂.",
        "3. Fractionally DISTIL the SiHCl₃ — boiling-point differences remove boron and phosphorus.",
        "4. Decompose the purified vapour on a hot silicon rod: SiHCl₃ + H₂ → Si + 3HCl (polysilicon, 99.9999 %).",
        "5. Melt, seed with a single crystal and pull slowly (Czochralski) to grow one grain.",
        "6. Zone-refine the ingot to sweep the last impurities to one end, then slice and dope.",
      ],
      shuffled: [
        "4. Decompose the purified vapour on a hot silicon rod: SiHCl₃ + H₂ → Si + 3HCl (polysilicon, 99.9999 %).",
        "1. Reduce silica with carbon in an arc furnace: SiO₂ + 2C → Si + 2CO (98 % metallurgical grade).",
        "6. Zone-refine the ingot to sweep the last impurities to one end, then slice and dope.",
        "2. React with HCl at 300 °C to form volatile trichlorosilane: Si + 3HCl → SiHCl₃ + H₂.",
        "5. Melt, seed with a single crystal and pull slowly (Czochralski) to grow one grain.",
        "3. Fractionally DISTIL the SiHCl₃ — boiling-point differences remove boron and phosphorus.",
      ],
      trap: "You cannot purify silicon by filtering or washing — the trick is converting it to a VOLATILE compound, distilling that, and converting back. Chemistry as a purification machine.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "Iron is a gift of the earth's blood. You cannot make it from sand and lightning.", e: "smug" }, { s: "kira", t: "Sand and lightning is precisely what we use — SiO₂ plus carbon at 2000 °C, and 200 000 amperes through molten cryolite. Both are accounted for to the kilogram.", e: "hype" }],
    problems: [
      tpl("c21-p1", "Blast furnace stoichiometry", "metallurgy", 2, (rng) => {
        const ore = clean(rng, 200, 900, 3);
        const pure = 0.82;
        const fe2o3 = ore * pure;
        const iron = (fe2o3 / 159.7) * 2 * 55.85;
        return numeric("c21-p1", "Blast furnace stoichiometry", "metallurgy", {
          prompt: `A charge of ${ore} kg of haematite ore is ${(pure * 100).toFixed(0)} % Fe₂O₃ by mass. Compute the mass of iron produced in kg (Fe₂O₃ + 3CO → 2Fe + 3CO₂).`,
          givens: `M(Fe₂O₃) = 159.7 · M(Fe) = 55.85 g/mol`,
          answer: iron,
          unit: "kg",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Find the mass of pure oxide, convert to moles, apply the 1:2 ratio, convert back to mass of iron.",
            `mass Fe₂O₃ = ${ore} × ${pure} kg → n = mass/159.7 → n(Fe) = 2n → m(Fe) = n(Fe) × 55.85.`,
            `m(Fe) = ${iron.toFixed(1)} kg — about ${(iron / ore * 100).toFixed(0)} % of the ore mass, which is why ore is concentrated before transport.`,
          ],
          steps: [`m(Fe₂O₃) = ${(ore * pure).toFixed(1)} kg`, `n = ${(ore * pure / 159.7).toFixed(3)} kmol`, `n(Fe) = ${(2 * ore * pure / 159.7).toFixed(3)} kmol`, `m(Fe) = ${iron.toFixed(1)} kg`],
          trap: "The theoretical yield ignores slag, unreduced ore and metal lost to the tap — real furnaces run at 90–95 % of this.",
        });
      }),
      tpl("c21-p2", "Hall–Héroult energy", "electrometallurgy", 3, (rng) => {
        const mass = clean(rng, 50, 400, 3);
        const cellV = 4.5;
        const charge = (mass * 1000 / 26.98) * 3 * F;
        const kwh = (charge * cellV) / 3.6e6;
        return numeric("c21-p2", "Hall–Héroult energy", "electrometallurgy", {
          prompt: `Produce ${mass} kg of aluminium by electrolysis of Al₂O₃ in molten cryolite at a cell voltage of ${cellV} V. Compute the electrical energy required in kWh (Al³⁺ + 3e⁻ → Al).`,
          givens: `Q = n·F·3 · E = Q·V · 1 kWh = 3.6 × 10⁶ J`,
          answer: kwh,
          unit: "kWh",
          sigFigs: 3,
          relTol: 0.04,
          tiers: [
            "Three electrons per aluminium atom. Convert mass to moles, moles to charge, charge × voltage to joules, joules to kWh.",
            `n = ${mass}000/26.98 mol → Q = n × 3 × 96485 C → E = Q × ${cellV} J → ÷ 3.6e6.`,
            `E = ${kwh.toFixed(0)} kWh ≈ ${(kwh / mass).toFixed(0)} kWh per kg — which is why aluminium smelters are built beside hydroelectric dams and why recycling saves 95 % of the energy.`,
          ],
          steps: [`n(Al) = ${(mass * 1000 / 26.98).toFixed(1)} mol`, `Q = 3nF = ${charge.toExponential(3)} C`, `E = QV = ${(charge * cellV).toExponential(3)} J`, `= ${kwh.toFixed(0)} kWh`],
          trap: "The carbon anodes are consumed (C + O₂ → CO₂), so the process also emits CO₂ directly — about 1.5 kg per kg of aluminium.",
        });
      }),
      tpl("c21-p3", "Band theory classification", "band theory", 2, (rng) => {
        const pool = [
          { sp: "Silicon (E_g = 1.12 eV)", cls: "semiconductor — the gap is small enough for thermal promotion of some carriers, and conductivity RISES with temperature", wrong: ["insulator", "conductor", "superconductor"] },
          { sp: "Diamond (E_g = 5.5 eV)", cls: "insulator — no thermal energy can promote electrons across such a wide gap", wrong: ["semiconductor", "conductor", "metal"] },
          { sp: "Copper", cls: "conductor — the 4s band is only half full, so empty states are available at infinitesimal energy", wrong: ["semiconductor with a small gap", "insulator with mobile electrons", "a doped semiconductor"] },
          { sp: "Phosphorus-doped silicon", cls: "n-type semiconductor — the donor level lies just below the conduction band and electrons are the majority carriers", wrong: ["p-type semiconductor — holes are the majority carriers", "an intrinsic semiconductor", "an insulator because phosphorus is a nonmetal"] },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.cls, ...p.wrong]);
        return choice("c21-p3", "Band theory classification", "band theory", {
          prompt: `Classify ${p.sp} and justify the classification from band theory.`,
          choices: opts,
          answer: opts.indexOf(p.cls),
          tiers: [
            "Ask whether empty states are available immediately above the filled ones (conductor), a small gap away (semiconductor) or a large gap away (insulator).",
            "Compare E_g with thermal energy kT ≈ 0.026 eV at 298 K, and consider doping levels.",
            p.cls + ".",
          ],
          steps: [p.sp, "compare E_g with kT", p.cls],
          trap: "Semiconductor conductivity INCREASES with temperature while metallic conductivity DECREASES (phonon scattering) — the classic diagnostic.",
        });
      }),
      tpl("c21-p4", "Copper electrorefining", "electrometallurgy", 2, (rng) => {
        const i = clean(rng, 500, 4000, 3);
        const days = rng.pick([1, 3, 7]);
        const t = days * 86400;
        const mass = (i * t * 63.55) / (2 * F) / 1000;
        return numeric("c21-p4", "Copper electrorefining", "electrometallurgy", {
          prompt: `A copper refining tank runs at ${i} A for ${days} day(s). Compute the mass of copper transferred from the blister anode to the cathode, in kg (Cu²⁺ + 2e⁻ → Cu).`,
          givens: `m = ItM/(nF) · n = 2 · M = 63.55 g/mol`,
          answer: mass,
          unit: "kg",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Faraday's law again: charge = current × time, then convert to moles of electrons to moles of copper.",
            `Q = ${i} × ${t} C → mol e⁻ = Q/F → mol Cu = mol e⁻/2 → mass = mol × 63.55 g.`,
            `mass = ${mass.toFixed(1)} kg. The impurities (Ag, Au, Pt) fall as anode sludge — which is worth more than the copper.`,
          ],
          steps: [`Q = ${(i * t).toExponential(3)} C`, `mol e⁻ = ${(i * t / F).toFixed(1)} mol`, `mol Cu = ${(i * t / (2 * F)).toFixed(1)} mol`, `m = ${mass.toFixed(1)} kg`],
          trap: "Anode sludge contains the precious metals — refining copper is economically a silver and gold business with copper as the by-product.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — Nine Nines",
    mystery: "Chemistry in Action (semiconductor silicon): produce a working p–n junction diode from bog sand, verify its purity route, and explain the energy economics that decide whether the Kingdom builds aluminium or recycles it.",
    intro: [
      { s: "tala", t: "The radio will not detect anything until we have a diode. A diode needs a crystal. A crystal needs purity we cannot imagine.", e: "grim" },
      { s: "kira", t: "Nine nines. And every step to get there is a reaction you already know: reduction, halogenation, distillation, decomposition, crystallisation.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · the arc furnace charge",
        template: tpl("c21-b1", "Metallurgical silicon", "reduction stoichiometry", 3, () => {
          const sand = 150;
          const si = (sand / 60.08) * 28.09;
          return numeric("c21-b1", "Metallurgical silicon", "reduction stoichiometry", {
            prompt: `Reduce ${sand} kg of pure silica with carbon in an arc furnace (SiO₂ + 2C → Si + 2CO). Compute the mass of metallurgical-grade silicon produced, in kg.`,
            givens: `M(SiO₂) = 60.08 · M(Si) = 28.09 g/mol · 1:1 mole ratio`,
            answer: si,
            unit: "kg",
            sigFigs: 3,
            relTol: 0.03,
            tiers: [
              "One mole of silica gives one mole of silicon — a straightforward mass-to-mass conversion.",
              `n(SiO₂) = ${sand}/60.08 kmol → m(Si) = n × 28.09.`,
              `m(Si) = ${si.toFixed(1)} kg (98 % pure). The remaining 2 % — mostly boron and phosphorus — is what the chemical route must remove.`,
            ],
            steps: [`n = ${(sand / 60.08).toFixed(2)} kmol`, `m(Si) = ${(sand / 60.08).toFixed(2)} × 28.09 = ${si.toFixed(1)} kg`],
            trap: "Boron and phosphorus cannot be removed by metallurgy; only volatile-compound distillation gets rid of them.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · the junction's light",
        template: tpl("c21-b2", "Diode emission", "band gap", 2, () => {
          const eg = 1.42;
          const lam = 1240 / eg;
          return numeric("c21-b2", "Diode emission", "band gap", {
            prompt: `A GaAs p–n junction has a band gap of ${eg} eV. Compute the wavelength of the light emitted on carrier recombination, in nm.`,
            givens: `λ(nm) = 1240/E_g(eV)`,
            answer: lam,
            unit: "nm",
            sigFigs: 3,
            relTol: 0.02,
            tiers: [
              "Recombination releases exactly the band-gap energy as one photon; convert eV to wavelength with hc.",
              `λ = 1240/${eg} nm.`,
              `λ = ${lam.toFixed(0)} nm — near infrared, which is why GaAs LEDs and laser diodes drive optical fibres and remote controls.`,
            ],
            steps: [`E_g = ${eg} eV`, `λ = 1240/E_g`, `= ${lam.toFixed(0)} nm (near-IR)`],
            trap: "To get visible light you need a wider gap: GaP 2.26 eV (green), GaN 3.4 eV (blue) — the blue LED was the last to be solved and won the 2014 Nobel Prize.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · aluminium: smelt or recycle?",
        puzzle: {
          kind: "sequence",
          brief: "Decide and justify the Kingdom's aluminium strategy in order.",
          steps: [
            "1. Measure the energy cost of primary smelting: ~15 kWh per kg by Hall–Héroult.",
            "2. Measure the energy cost of remelting scrap: ~0.75 kWh per kg (5 % of primary).",
            "3. Inventory all recoverable aluminium in the wreckage.",
            "4. Build the collection and sorting chain BEFORE building a smelter.",
            "5. Smelt only when scrap supply is exhausted or purity demands primary metal.",
            "6. Locate any smelter beside the Kingdom's largest renewable power source.",
          ],
          shuffled: [
            "5. Smelt only when scrap supply is exhausted or purity demands primary metal.",
            "1. Measure the energy cost of primary smelting: ~15 kWh per kg by Hall–Héroult.",
            "3. Inventory all recoverable aluminium in the wreckage.",
            "6. Locate any smelter beside the Kingdom's largest renewable power source.",
            "2. Measure the energy cost of remelting scrap: ~0.75 kWh per kg (5 % of primary).",
            "4. Build the collection and sorting chain BEFORE building a smelter.",
          ],
          trap: "Aluminium is often called 'solid electricity'. Recycling at 5 % of the energy is the single highest-leverage decision in materials economics.",
        },
      },
    ],
    outro: [
      { s: "bram", t: "A diode from bog sand. It glows faintly in the dark and it does not care that I cannot read.", e: "calm" },
      { s: "kira", t: "It does not need you to read. It needs you to measure. That is the whole deal we have made with the universe.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Blast Furnace, Hall–Héroult Pot & Silicon Zone-Refiner. Element badges: Fe, Cu, Al, Si." },
    ],
    reward: "Blast Furnace, Hall–Héroult Pot & Silicon Zone-Refiner",
  },
};

/* ────── CHAPTER 22 · NONMETALLIC ELEMENTS AND THEIR COMPOUNDS ───────────── */

const ch22: Chapter = {
  id: 22, arc: 5,
  title: "Nonmetals and Their Compounds",
  subtitle: "Sulfuric acid, nitric acid, ammonia, bleach — and avoiding the ammonium nitrate disaster",
  crisis:
    "The Kingdom's chemistry runs on four industrial chemicals it cannot yet make: H₂SO₄ (the king of chemicals), HNO₃, NH₃ and NaOCl. A salvaged warehouse holds bags of ammonium nitrate beside a coal store, and nobody understands that this is a bomb with a fertilizer label.",
  invention: { name: "Contact Plant, Ostwald Tower & Chlor-Alkali Cell", icon: "🏭", desc: "A vanadium-pentoxide contact plant, an ammonia-oxidation tower for nitric acid, and a membrane chlor-alkali cell producing chlorine, caustic soda and bleach." },
  prerequisites: [21],
  elementBadges: ["S", "N", "Cl", "P"],
  sections: [
    "22.1 Periodic trends of the nonmetals; the diagonal relationship",
    "22.2 Hydrogen: properties, hydrides (ionic, covalent, metallic) and the hydrogen economy",
    "22.3 Carbon: allotropes (diamond, graphite, graphene, fullerenes), syngas, CO and CO₂",
    "22.4 Nitrogen: fixation, ammonia, oxides of nitrogen and nitric acid (Ostwald process)",
    "22.5 Phosphorus: allotropes, phosphoric acid, phosphates and fertilisers",
    "22.6 Oxygen and sulfur: ozone, peroxides, the Contact process for H₂SO₄, sulfides and thiosulfate",
    "22.7 The halogens: reactivity trends, interhalogens, hydrogen halides, oxoacids and disproportionation",
    "22.8 Industrial hazards: ammonium nitrate, chlorine releases and runaway oxidations",
  ],
  equations: [
    { eq: "2 SO₂ + O₂ ⇌ 2 SO₃ (V₂O₅, 450 °C)", name: "Contact process step 2", note: "Exothermic (ΔH = −198 kJ), so low T favours yield but slow; 450 °C is the catalyst compromise." },
    { eq: "SO₃ + H₂SO₄ → H₂S₂O₇ ; H₂S₂O₇ + H₂O → 2 H₂SO₄", name: "Oleum route", note: "SO₃ is NOT absorbed in water directly — the mist is uncontrollable." },
    { eq: "4 NH₃ + 5 O₂ → 4 NO + 6 H₂O (Pt/Rh)", name: "Ostwald step 1", note: "Then 2NO + O₂ → 2NO₂ and 3NO₂ + H₂O → 2HNO₃ + NO." },
    { eq: "Cl₂ + 2 NaOH → NaCl + NaOCl + H₂O", name: "Bleach formation", note: "Disproportionation: chlorine is both oxidised (+1) and reduced (−1)." },
    { eq: "NH₄NO₃ → N₂O + 2 H₂O (or detonation)", name: "Ammonium nitrate hazard", note: "Both an oxidiser and a fuel in one crystal; confinement and heat make it explosive." },
  ],
  vocab: [
    { term: "Disproportionation", def: "One element is simultaneously oxidised and reduced (Cl₂ → Cl⁻ + ClO⁻)." },
    { term: "Syngas", def: "CO + H₂ from steam reforming; the feedstock for methanol and Fischer–Tropsch fuels." },
    { term: "Oleum (H₂S₂O₇)", def: "Fuming sulfuric acid — the safe way to absorb SO₃." },
    { term: "Interhalogen", def: "A compound of two halogens (ClF₃, ICl); often more reactive than either element." },
    { term: "Hydride types", def: "Ionic (NaH), covalent (CH₄, H₂O), metallic/molecular (PdHₓ) — the basis of hydrogen storage." },
  ],
  traps: [
    "SO₃ into water makes an uncontrollable aerosol; industry absorbs it in H₂SO₄ to make oleum, then dilutes.",
    "The Contact process compromise: exothermic equilibrium wants cold, kinetics wants hot — 450 °C at 1–2 atm with V₂O₅.",
    "Ammonium nitrate is BOTH oxidiser and fuel. Never store it beside combustibles or in a confined, heated space.",
    "Chlorine disproportionates in cold dilute base to hypochlorite, but in HOT concentrated base to chlorate (3Cl₂ + 6OH⁻ → 5Cl⁻ + ClO₃⁻ + 3H₂O).",
    "HF is a weak acid but the most dangerous one: fluoride binds calcium and causes systemic hypocalcaemia through intact skin.",
  ],
  coldOpen: [
    { s: "tala", t: "The warehouse has four hundred bags of white crystalline fertiliser stacked against a coal bunker, under a leaking roof, next to the forge chimney.", e: "grim" },
    { s: "kira", t: "Then that warehouse is a bomb and we are going to move it today. Ammonium nitrate contains its own oxidiser and its own fuel in the same crystal.", e: "shock" },
    { s: "vex", t: "Fertiliser is a blessing of the earth! You would deny the valley its harvest out of fear?", e: "smug" },
    { s: "kira", t: "I would deny the valley a crater. Beirut, Texas City, Oppau — the old world learned this lesson four times and paid in thousands of lives each time. Move the bags, separate the coal, ventilate the roof.", e: "angry" },
    { s: "bram", t: "WAIT — WHY does a fertiliser explode? Fertiliser grows things!", e: "shock" },
    { s: "kira", t: "Because nitrogen in the −3 oxidation state sitting next to nitrogen in the +5 state is a redox reaction waiting for activation energy. NH₄⁺ is the fuel, NO₃⁻ is the oxidiser, and they are already touching.", e: "think" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "The equilibrium chamber is the Contact process: exothermic, mole-reducing, catalysed. Find the compromise conditions yourself.", e: "think" }],
    sims: [
      { id: "reactor", variant: "equilibrium", title: "Contact Process Chamber", why: "2SO₂ + O₂ ⇌ 2SO₃ as a live Le Châtelier system: temperature, pressure and the catalyst compromise." },
      { id: "plot", variant: "gibbs", title: "Spontaneity of Oxidation", why: "ΔG = ΔH − TΔS for the SO₂ oxidation shows why high temperature hurts the yield." },
    ],
    objectives: [
      { id: SIM_GOALS.reactor[2], text: "Find the temperature/pressure compromise that maximises SO₃ at a practical rate.", sim: "reactor" },
      { id: SIM_GOALS.plot[1], text: "Tag the region where the oxidation is spontaneous.", sim: "plot" },
      { id: SIM_GOALS.plot[2], text: "Read the crossover temperature for SO₂ oxidation.", sim: "plot" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Give me the bleach recipe and the storage rules for the nitrate. Both must be writable on a board by the door.", e: "smug" }],
    puzzle: {
      kind: "balance",
      brief: "Balance the chlor-alkali bleach reaction (disproportionation of chlorine in cold dilute base).",
      species: ["Cl₂", "NaOH", "NaCl", "NaOCl", "H₂O"],
      split: 2,
      solution: [1, 2, 1, 1, 1],
      trap: "Cl₂ + 2NaOH → NaCl + NaOCl + H₂O. Chlorine goes from 0 to −1 AND 0 to +1 in the same reaction — that is disproportionation, and hot concentrated base would give chlorate instead.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "You fear a bag of fertiliser. The Order fears nothing.", e: "smug" }, { s: "kira", t: "The Order fears nothing because the Order knows nothing about oxidation states. That is not courage, it is a lack of a syllabus.", e: "hype" }],
    problems: [
      tpl("c22-p1", "Contact process yield", "industrial equilibrium", 3, (rng) => {
        const t = rng.pick([400, 450, 600]);
        const conv = t <= 400 ? 99 : t <= 450 ? 98 : 91;
        const so2 = clean(rng, 50, 300, 3);
        const so3 = (so2 / 64.07) * conv / 100 * 80.07;
        return numeric("c22-p1", "Contact process yield", "industrial equilibrium", {
          prompt: `A contact plant converts ${conv} % of ${so2} kg of SO₂ to SO₃ at ${t} °C over V₂O₅. Compute the mass of SO₃ produced in kg (M(SO₂) = 64.07, M(SO₃) = 80.07 g/mol).`,
          givens: `2SO₂ + O₂ ⇌ 2SO₃ · 1:1 mole ratio between SO₂ and SO₃`,
          answer: so3,
          unit: "kg",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Convert the mass of SO₂ to moles, apply the conversion percentage, then convert moles of SO₃ to mass.",
            `n(SO₂) = ${so2}/64.07 kmol; n(SO₃) = ${conv / 100} × n; m = n × 80.07.`,
            `m(SO₃) = ${so3.toFixed(1)} kg. At ${t} °C the ${t > 500 ? "higher temperature costs you yield but buys rate — which is exactly the industrial compromise." : "lower temperature gives near-complete conversion, limited only by rate."}`,
          ],
          steps: [`n(SO₂) = ${(so2 / 64.07).toFixed(2)} kmol`, `converted = ${conv} % → ${(so2 / 64.07 * conv / 100).toFixed(2)} kmol SO₃`, `m = ${so3.toFixed(1)} kg`],
          trap: "ΔH = −198 kJ for 2SO₃, so raising T lowers K; the plant runs at 450 °C because below ~400 °C the catalyst is too slow.",
        });
      }),
      tpl("c22-p2", "Ostwald process stoichiometry", "nitric acid", 2, (rng) => {
        const nh3 = clean(rng, 10, 90, 3);
        const hno3 = (nh3 / 17.03) * 63.01 * 0.94;
        return numeric("c22-p2", "Ostwald process stoichiometry", "nitric acid", {
          prompt: `The Ostwald process converts ammonia to nitric acid with an overall 94 % yield (NH₃ → NO → NO₂ → HNO₃, net 1:1 in N). From ${nh3} kg of NH₃, compute the mass of HNO₃ produced in kg.`,
          givens: `M(NH₃) = 17.03 · M(HNO₃) = 63.01 g/mol · 1 mol N in → 1 mol N out`,
          answer: hno3,
          unit: "kg",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Nitrogen is conserved one-for-one through the three steps, so the stoichiometry is 1:1 in moles.",
            `n(NH₃) = ${nh3}/17.03 kmol → theoretical n(HNO₃) = same → m = n × 63.01 × 0.94.`,
            `m(HNO₃) = ${hno3.toFixed(1)} kg — the mass ratio is ${(63.01 / 17.03).toFixed(2)}:1 before yield, which is why nitric acid is heavier than the ammonia that made it.`,
          ],
          steps: [`n(NH₃) = ${(nh3 / 17.03).toFixed(2)} kmol`, `theoretical m = ${(nh3 / 17.03 * 63.01).toFixed(1)} kg`, `× 0.94 = ${hno3.toFixed(1)} kg`],
          trap: "The NO produced in the last step (3NO₂ + H₂O → 2HNO₃ + NO) is recycled and re-oxidised, which is how the yield stays near 94 %.",
        });
      }),
      tpl("c22-p3", "Halogen reactivity & disproportionation", "halogen chemistry", 2, (rng) => {
        const pool = [
          { q: "Chlorine gas is bubbled into cold dilute NaOH. What are the products and what is this reaction type?", a: "NaCl + NaOCl + H₂O — disproportionation, since chlorine is both reduced to −1 and oxidised to +1", wrong: ["NaCl + H₂O only — a simple acid–base neutralisation", "NaClO₃ + NaCl + H₂O — the cold dilute conditions give chlorate", "No reaction — chlorine is not an acid"] },
          { q: "Which halogen can displace bromide from solution, and why?", a: "Chlorine, because it is a stronger oxidising agent (E° = +1.36 V vs Br₂'s +1.07 V), so Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂ is spontaneous", wrong: ["Iodine, because it is larger", "Fluorine cannot because it reacts with water only", "Bromine itself, by disproportionation"] },
          { q: "Why is HF a weak acid while HCl, HBr and HI are all strong, even though fluorine is the most electronegative?", a: "The H–F bond is very strong (567 kJ/mol) and fluoride is heavily hydrated and hydrogen-bonded, so dissociation is thermodynamically unfavourable", wrong: ["HF is a strong acid; the others are weak", "Fluorine's electronegativity prevents any dissociation at all", "HF molecules are too large to ionise"] },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.a, ...p.wrong]);
        return choice("c22-p3", "Halogen reactivity & disproportionation", "halogen chemistry", {
          prompt: p.q,
          choices: opts,
          answer: opts.indexOf(p.a),
          tiers: [
            "Identify the oxidation states before and after — that reveals disproportionation versus simple displacement.",
            "Compare standard reduction potentials for halogen displacement; compare bond strengths for acid strength down the group.",
            p.a + ".",
          ],
          steps: [p.q, p.a],
          trap: "Acid strength of HX increases DOWN the group (HF weakest, HI strongest) even though electronegativity decreases — bond strength dominates.",
        });
      }),
      tpl("c22-p4", "Ammonium nitrate hazard", "industrial safety", 3, (rng) => {
        const mass = clean(rng, 500, 3000, 3);
        const vol = (mass / 80.04) * 3.5 * 22.4;
        return numeric("c22-p4", "Ammonium nitrate hazard", "industrial safety", {
          prompt: `A warehouse holds ${mass} kg of NH₄NO₃. If it decomposed completely by 2 NH₄NO₃ → 2 N₂ + O₂ + 4 H₂O, how many m³ of gas at STP would be produced from that mass? (2 mol NH₄NO₃ → 7 mol gas.)`,
          givens: `M(NH₄NO₃) = 80.04 g/mol · 7 mol gas per 2 mol salt · 22.4 L/mol at STP`,
          answer: vol,
          unit: "m³",
          sigFigs: 3,
          relTol: 0.04,
          tiers: [
            "Convert mass to moles of salt, apply the 2:7 gas ratio, then use the molar volume and convert litres to m³.",
            `n = ${mass}000/80.04 mol → gas = n × 7/2 → V = gas × 22.4 L ÷ 1000 for m³.`,
            `V = ${vol.toFixed(0)} m³ of gas from a warehouse-sized pile — expanding in milliseconds, which is the definition of a detonation.`,
          ],
          steps: [`n(NH₄NO₃) = ${(mass * 1000 / 80.04).toFixed(1)} mol`, `n(gas) = ${(mass * 1000 / 80.04 * 3.5).toFixed(0)} mol`, `V = ${(mass * 1000 / 80.04 * 3.5 * 22.4 / 1000).toFixed(0)} m³`],
          trap: "Storage rules: keep cool, keep dry, keep away from fuels and confinements, and never stack above the recommended height. Texas City 1947: 2300 tonnes, ~600 deaths.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The King of Chemicals",
    mystery: "Chemistry in Action: bring up a Contact plant, prove the compromise conditions quantitatively, relocate the ammonium nitrate safely, and produce bleach for the water supply from a chlor-alkali cell.",
    intro: [
      { s: "tala", t: "Every process we want — fertiliser, dyes, pickling steel, making the rayon for bandages — needs sulfuric acid. We have none.", e: "grim" },
      { s: "kira", t: "Then we build the king of chemicals first: burn sulfur, catalyse SO₂ to SO₃ at 450 °C, absorb it as oleum, and dilute. And we move four hundred bags of ammonium nitrate before we light the furnace.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · the compromise temperature",
        template: tpl("c22-b1", "Contact equilibrium", "Le Châtelier applied", 3, () => {
          const dH = -198;
          const dS = -0.188;
          const T = dH / dS;
          return numeric("c22-b1", "Contact equilibrium", "Le Châtelier applied", {
            prompt: `For 2SO₂ + O₂ ⇌ 2SO₃, ΔH° = ${dH} kJ and ΔS° = ${(dS * 1000).toFixed(0)} J/K. Above what temperature does the reaction become non-spontaneous (ΔG° > 0)?`,
            givens: `ΔG° = ΔH° − TΔS° = 0 at T = ΔH°/ΔS°`,
            answer: T,
            unit: "K",
            sigFigs: 3,
            relTol: 0.02,
            tiers: [
              "Both ΔH and ΔS are negative, so the reaction is spontaneous at LOW temperature and the crossover is T = ΔH/ΔS.",
              `T = ${dH}/${dS} K (convert ΔS to kJ/K first).`,
              `T = ${T.toFixed(0)} K — above ~1050 K the equilibrium runs backwards, so the 450 °C (723 K) operating point is comfortably on the favourable side, and it is chosen for catalyst RATE, not equilibrium.`,
            ],
            steps: [`ΔS = ${dS} kJ/K`, `T = ${dH}/${dS} = ${T.toFixed(0)} K`, "operating T = 723 K ≪ 1050 K → equilibrium favourable, rate acceptable"],
            trap: "The 450 °C operating temperature is a KINETIC choice; thermodynamics would prefer 300 °C, where the catalyst is far too slow.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 2 · nitrate relocation protocol",
        puzzle: {
          kind: "sequence",
          brief: "Make the warehouse safe, in the correct order.",
          steps: [
            "1. Stop all ignition sources and forbid open flames within 50 m immediately.",
            "2. Ventilate and fix the leaking roof — moisture causes caking and contamination.",
            "3. Segregate the coal and any combustible material to a separate building.",
            "4. Move the bags in small lots to a cool, dry, unconfined store on a non-combustible floor.",
            "5. Keep stack heights low and aisles wide; install thermometers in the store.",
            "6. Post the incompatibility list (fuels, acids, metals powders, chlorates) and train every handler.",
          ],
          shuffled: [
            "4. Move the bags in small lots to a cool, dry, unconfined store on a non-combustible floor.",
            "1. Stop all ignition sources and forbid open flames within 50 m immediately.",
            "6. Post the incompatibility list (fuels, acids, metals powders, chlorates) and train every handler.",
            "3. Segregate the coal and any combustible material to a separate building.",
            "5. Keep stack heights low and aisles wide; install thermometers in the store.",
            "2. Ventilate and fix the leaking roof — moisture causes caking and contamination.",
          ],
          trap: "Contamination with organics, chlorides or metal powders dramatically lowers the initiation temperature. Separation (step 3) is the single highest-value action after removing ignition sources.",
        },
      },
      {
        kind: "problem",
        label: "Stage 3 · bleach for the water supply",
        template: tpl("c22-b2", "Chlor-alkali dosing", "disproportionation & dosing", 3, () => {
          const volume = 2.5e6;
          const target = 0.5;
          const naocl = (volume * target) / 1e6 / 0.12;
          return numeric("c22-b2", "Chlor-alkali dosing", "disproportionation & dosing", {
            prompt: `The aqueduct holds ${volume.toExponential(1)} L of water and needs ${(target)} mg/L of available chlorine. The bleach produced is 12 % w/v NaOCl. Compute the volume of bleach needed, in litres.`,
            givens: `mass of chlorine = C × V · bleach is 120 g NaOCl per litre`,
            answer: naocl,
            unit: "L",
            sigFigs: 3,
            relTol: 0.04,
            tiers: [
              "Find the total mass of chlorine needed, then divide by the bleach's concentration.",
              `mass = ${target} mg/L × ${volume.toExponential(1)} L = ${(volume * target / 1e6).toFixed(2)} kg → volume of bleach = mass/0.12 kg per L.`,
              `bleach = ${naocl.toFixed(1)} L of 12 % NaOCl — a small drum for an entire city's water, which is why chlorination is the highest-leverage public-health invention in history.`,
            ],
            steps: [`total chlorine = ${(volume * target / 1000).toFixed(0)} g = ${(volume * target / 1e6).toFixed(2)} kg`, `bleach volume = ${(volume * target / 1e6).toFixed(2)}/0.12 = ${naocl.toFixed(1)} L`],
            trap: "Over-chlorination makes trihalomethanes from organic matter; under-chlorination leaves cholera. Dose, then verify by residual testing.",
          });
        }),
      },
    ],
    outro: [
      { s: "tala", t: "Acid plant running, nitrate relocated, water chlorinated at 0.5 ppm with a residual test at every standpipe.", e: "calm" },
      { s: "vex", t: "You have turned the temple's fertiliser into a hazard notice.", e: "angry" },
      { s: "kira", t: "I have turned four hundred bags of bomb into four hundred bags of harvest. Next: the metals that carry colour — coordination chemistry.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Contact Plant, Ostwald Tower & Chlor-Alkali Cell. Element badges: S, N, Cl, P." },
    ],
    reward: "Contact Plant, Ostwald Tower & Chlor-Alkali Cell",
  },
};

/* ───────────────── CHAPTER 23 · COORDINATION CHEMISTRY ──────────────────── */

const ch23: Chapter = {
  id: 23, arc: 5,
  title: "Coordination Chemistry",
  subtitle: "Synthesise cisplatin and read the colours of transition-metal catalysts",
  crisis:
    "A tumour ward has been opened in the ruins of the old hospital, and the only effective agent anyone remembers is a platinum complex whose geometry decides whether it cures or does nothing at all: cisplatin works, transplatin does not. The Kingdom also needs coloured catalysts and a way to read metal ions by their colour.",
  invention: { name: "Cisplatin Synthesis Bench & Colourimetric Assay Station", icon: "💊", desc: "A platinum-complex bench that separates cis and trans isomers by solubility, plus a colour wheel linking absorbed and observed wavelengths to Δ." },
  prerequisites: [22],
  elementBadges: ["Pt", "Cr", "Co", "Fe"],
  sections: [
    "23.1 Properties of transition metals: variable oxidation states, coloured compounds, catalysis, magnetism",
    "23.2 Ligands, denticity, chelation and coordination number",
    "23.3 IUPAC nomenclature of coordination compounds",
    "23.4 Isomerism: structural, geometric (cis/trans) and optical (chirality)",
    "23.5 Crystal field theory: d-orbital splitting in octahedral, tetrahedral and square-planar fields",
    "23.6 The spectrochemical series; high-spin vs low-spin complexes and magnetic moments",
    "23.7 Colour: absorbed versus observed (complementary) wavelengths and the size of Δ",
    "23.8 Ligand substitution reactions and their rates (inert vs labile)",
    "23.9 Bioinorganic chemistry: haemoglobin, chlorophyll, vitamin B₁₂ and platinum anticancer drugs",
  ],
  equations: [
    { eq: "Δ_oct: t₂g (3 orbitals, lower) / e_g (2 orbitals, higher)", name: "Octahedral splitting", note: "Δ_tet ≈ (4/9)Δ_oct, so tetrahedral complexes are almost always high-spin." },
    { eq: "Δ = hc/λ_absorbed", name: "Colour from splitting", note: "The observed colour is the COMPLEMENT of the absorbed wavelength." },
    { eq: "I⁻ < Br⁻ < Cl⁻ < F⁻ < OH⁻ < H₂O < NH₃ < en < NO₂⁻ < CN⁻ ≈ CO", name: "Spectrochemical series", note: "Weak field → small Δ → high spin; strong field → large Δ → low spin." },
    { eq: "μ_spin ≈ √(n(n+2)) BM", name: "Magnetic moment", note: "n = number of unpaired electrons; measured moments distinguish high from low spin." },
    { eq: "cisplatin: cis-[Pt(NH₃)₂Cl₂]", name: "Anticancer geometry", note: "The cis arrangement lets both Cl⁻ leave and cross-link two adjacent guanines on DNA; the trans isomer cannot." },
  ],
  vocab: [
    { term: "Ligand", def: "A Lewis base donating a lone pair to the metal; classified by denticity (mono-, bi-, hexadentate)." },
    { term: "Chelate effect", def: "Multidentate ligands form far more stable complexes — an entropy effect from releasing more solvent molecules." },
    { term: "Coordination number", def: "Number of donor atoms bound to the metal (6 = octahedral, 4 = tetrahedral or square planar)." },
    { term: "High-spin / low-spin", def: "Electrons spread across e_g before pairing (weak field) or pair in t₂g first (strong field)." },
    { term: "Optical isomer", def: "A non-superimposable mirror image; rotates plane-polarised light and behaves differently in biology." },
  ],
  traps: [
    "cis-[Pt(NH₃)₂Cl₂] is the drug; trans is inactive. Geometry is pharmacology.",
    "The observed colour is COMPLEMENTARY to the absorbed one: absorb red (~700 nm) and you see green.",
    "d⁰ and d¹⁰ ions (Sc³⁺, Zn²⁺, Cu⁺) are colourless by d–d transitions — no partially filled d set.",
    "Naming order: ligands alphabetically (ignoring prefixes) BEFORE the metal, with the metal's oxidation state in Roman numerals; anionic complexes end in -ate.",
    "Δ_tet ≈ 4/9 Δ_oct, so tetrahedral complexes rarely go low-spin.",
  ],
  coldOpen: [
    { s: "tala", t: "The ward has one drug left in the old stores, labelled only 'platinum complex'. Half of the vials are yellow, half are pale. Nobody knows which to use.", e: "grim" },
    { s: "kira", t: "Then we are looking at cis and trans isomers of the same formula. Cisplatin is the yellow-orange one that cross-links DNA; transplatin is pharmacologically useless. Same atoms, same bonds, different geometry — and the difference is a life.", e: "think" },
    { s: "bram", t: "WAIT — HOW can two arrangements of the same four things attached to the same atom behave differently? It is the same molecule!", e: "shock" },
    { s: "kira", t: "It is NOT the same molecule. In the cis form both chlorides sit next to each other, so when they leave, the platinum can grab two ADJACENT bases on the same DNA strand and kink it. In the trans form it grabs bases on opposite sides, which DNA repairs without difficulty. Shape is function.", e: "hype" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "The orbital lab's cloud tab shows d-orbital shapes; the ΔEN tab shows how strongly a ligand pulls. Together they explain why a ruby is red and an emerald is green — same ion, different field.", e: "think" }],
    sims: [
      { id: "orbital", variant: "cloud", title: "d-Orbital Shapes", why: "Visualise the d orbitals that split into t₂g and e_g in an octahedral field." },
      { id: "bond", variant: "en", title: "Ligand Field Strength", why: "Electronegativity difference as a proxy for ligand donor strength and hence the size of Δ." },
    ],
    objectives: [
      { id: SIM_GOALS.orbital[1], text: "Render a d-orbital cloud and identify the lobes that point at ligands (e_g) versus between them (t₂g).", sim: "orbital" },
      { id: SIM_GOALS.bond[1], text: "Increase ligand pull and connect it to a larger Δ and a shorter absorbed wavelength.", sim: "bond" },
      { id: SIM_GOALS.orbital[2], text: "Fill a d set with electrons and identify high-spin versus low-spin configurations.", sim: "orbital" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Separate the vials. I need a bench procedure that distinguishes cis from trans without a spectrometer we do not have.", e: "smug" }],
    puzzle: {
      kind: "sequence",
      brief: "Separate and identify cisplatin from transplatin using classical methods.",
      steps: [
        "1. Note the colours: cisplatin is yellow-orange, transplatin pale yellow-white.",
        "2. Test solubility: the cis isomer is far less soluble in water (~1 mg/mL) and can be recrystallised out.",
        "3. Measure the dipole: the cis isomer has a net dipole, the trans isomer has zero by symmetry.",
        "4. React with thiourea or test chloride release rate — cis loses both chlorides readily.",
        "5. Confirm by the DNA-binding assay: only the cis form kinks duplex DNA.",
        "6. Label, store dark and cold, and record the batch — cisplatin hydrolyses in light and in chloride-poor solution.",
      ],
      shuffled: [
        "4. React with thiourea or test chloride release rate — cis loses both chlorides readily.",
        "1. Note the colours: cisplatin is yellow-orange, transplatin pale yellow-white.",
        "6. Label, store dark and cold, and record the batch — cisplatin hydrolyses in light and in chloride-poor solution.",
        "3. Measure the dipole: the cis isomer has a net dipole, the trans isomer has zero by symmetry.",
        "5. Confirm by the DNA-binding assay: only the cis form kinks duplex DNA.",
        "2. Test solubility: the cis isomer is far less soluble in water (~1 mg/mL) and can be recrystallised out.",
      ],
      trap: "Cisplatin is activated by losing chloride INSIDE the cell, where [Cl⁻] is low (~4 mM vs 100 mM in blood). That concentration dependence is a Nernst/Henderson lesson in a drug.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "A metal that cures tumours? The temple sold platinum talismans for that purpose for a century.", e: "smug" }, { s: "kira", t: "Your talismans were metallic platinum, which is inert and does nothing. The drug is a square-planar Pt(II) complex in the cis geometry, and the trans isomer from the same flask does nothing either. That specificity is why it is chemistry and not a talisman.", e: "hype" }],
    problems: [
      tpl("c23-p1", "Naming coordination compounds", "nomenclature", 2, (rng) => {
        const pool = [
          { f: "[Co(NH₃)₆]Cl₃", n: "hexaamminecobalt(III) chloride", why: "Ligands alphabetically (ammine), Greek prefix hexa-, metal with oxidation state III, then the counter-anion." },
          { f: "K₄[Fe(CN)₆]", n: "potassium hexacyanoferrate(II)", why: "Cation first; anionic complex ends in -ate (ferrate) with iron's oxidation state II." },
          { f: "[Pt(NH₃)₂Cl₂]", n: "diamminedichloridoplatinum(II)", why: "Neutral complex; alphabetical order ammine before chlorido; platinum(II)." },
          { f: "[Cr(H₂O)₄Cl₂]Cl", n: "tetraaquadichloridochromium(III) chloride", why: "Four aqua and two chlorido ligands in the inner sphere (alphabetical: aqua before chlorido), Cr oxidation state III, plus one outer chloride." },
          { f: "Na₂[CuCl₄]", n: "sodium tetrachloridocuprate(II)", why: "Anionic copper complex → cuprate(II); sodium named first." },
        ];
        const p = rng.pick(pool);
        const wrongs = ["hexaamminecobaltate(III) chloride", "potassium iron(II) cyanide", "dichlorodiammineplatinum(IV)", "tetraaquadichloridochromate(II) chloride"];
        const opts = rng.shuffled([p.n, ...wrongs.filter((w) => w !== p.n)]);
        return choice("c23-p1", "Naming coordination compounds", "nomenclature", {
          prompt: `Give the correct IUPAC name for ${p.f}.`,
          choices: opts,
          answer: opts.indexOf(p.n),
          tiers: [
            "Order: ligands alphabetically (ignoring di-/tri-/tetra-) → metal with oxidation state → anion. Anionic complexes get -ate on the metal.",
            `Identify the inner sphere in ${p.f}, count the ligands, and deduce the metal's oxidation state from overall charge balance.`,
            p.why + ` → ${p.n}.`,
          ],
          steps: [p.f, p.why, p.n],
          trap: "'ammine' (NH₃) has two m's; 'amine' is an organic functional group. Aqua, not aquo.",
        });
      }),
      tpl("c23-p2", "Crystal field splitting and colour", "crystal field theory", 3, (rng) => {
        const lam = rng.pick([450, 510, 580, 650, 700]);
        const delta = (6.626e-34 * 2.998e8) / (lam * 1e-9) * 6.022e23 / 1000;
        const observed = lam > 600 ? "green-blue" : lam > 550 ? "violet-blue" : lam > 490 ? "red-orange" : lam > 430 ? "yellow-green" : "yellow-orange";
        return numeric("c23-p2", "Crystal field splitting and colour", "crystal field theory", {
          prompt: `A complex absorbs at ${lam} nm. Compute Δ (the crystal-field splitting) in kJ/mol, and state the observed colour in your reasoning.`,
          givens: `Δ = Nₐ·hc/λ`,
          answer: delta,
          unit: "kJ/mol",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "The absorbed photon promotes an electron from t₂g to e_g, so Δ = hc/λ per ion, times Avogadro's number per mole.",
            `Δ = (6.626e-34 × 2.998e8 × 6.022e23)/(${lam}e-9) J/mol, then ÷1000.`,
            `Δ = ${delta.toFixed(1)} kJ/mol; the complex appears ${observed} — the COMPLEMENT of ${lam} nm.`,
          ],
          steps: [`E per photon = ${((6.626e-34 * 2.998e8) / (lam * 1e-9)).toExponential(3)} J`, `× Nₐ = ${(delta).toFixed(1)} kJ/mol`, `observed colour = complement ≈ ${observed}`],
          trap: "Ruby is red because Cr³⁺ in Al₂O₃ absorbs green-yellow; emerald is green because the silicate field shifts Δ to absorb red. Same ion, different ligands.",
        });
      }),
      tpl("c23-p3", "High-spin vs low-spin", "magnetism", 2, (rng) => {
        const pool = [
          { ion: "Fe³⁺ (d⁵)", lig: "H₂O (weak field)", unpaired: 5, spin: "high-spin", why: "Weak field means Δ < pairing energy, so all five d electrons occupy separate orbitals." },
          { ion: "Fe³⁺ (d⁵)", lig: "CN⁻ (strong field)", unpaired: 1, spin: "low-spin", why: "Strong field means Δ > pairing energy: five electrons fill t₂g, pairing four of them, leaving one unpaired." },
          { ion: "Co³⁺ (d⁶)", lig: "NH₃ (strong field)", unpaired: 0, spin: "low-spin (diamagnetic)", why: "All six electrons pair in t₂g — this is why [Co(NH₃)₆]³⁺ is diamagnetic and yellow-orange." },
          { ion: "Co²⁺ (d⁷)", lig: "H₂O", unpaired: 3, spin: "high-spin", why: "Weak field: t₂g⁵e_g², giving three unpaired electrons and the pink colour of cobalt(II) solutions." },
          { ion: "Mn²⁺ (d⁵)", lig: "H₂O", unpaired: 5, spin: "high-spin", why: "Half-filled d shell with weak-field ligands — the pale pink, nearly colourless manganese(II) ion." },
        ];
        const p = rng.pick(pool);
        return numeric("c23-p3", "High-spin vs low-spin", "magnetism", {
          prompt: `For ${p.ion} in an octahedral complex with ${p.lig}, how many unpaired electrons are present? State high- or low-spin in your working.`,
          givens: `octahedral splitting: t₂g (3 orbitals) below e_g (2) · spectrochemical series places ${p.lig.split(" ")[0]}`,
          answer: p.unpaired,
          sigFigs: 2,
          relTol: 0.001,
          tiers: [
            "Decide the field strength first: weak field → fill all five orbitals singly before pairing (high spin); strong field → fill t₂g completely first (low spin).",
            `${p.ion}: count d electrons, then distribute them into t₂g (3 orbitals) and e_g (2 orbitals) using Hund's rule for the chosen field strength.`,
            p.why + ` Unpaired = ${p.unpaired} (${p.spin}); μ ≈ √(${p.unpaired}(${p.unpaired}+2)) = ${Math.sqrt(p.unpaired * (p.unpaired + 2)).toFixed(2)} BM.`,
          ],
          steps: [`${p.ion} with ${p.lig}`, p.why, `unpaired electrons = ${p.unpaired}`, `μ_spin = ${Math.sqrt(p.unpaired * (p.unpaired + 2)).toFixed(2)} BM`],
          trap: "Tetrahedral complexes have Δ ≈ 4/9 of octahedral, so they are nearly always high-spin regardless of the ligand.",
        });
      }),
      tpl("c23-p4", "Isomerism and chirality", "isomerism", 2, (rng) => {
        const pool = [
          { q: "How many geometric isomers does [Pt(NH₃)₂Cl₂] have, and which is the anticancer drug?", a: "Two — cis and trans; the CIS isomer (cisplatin) is the drug because both chlorides leave from adjacent positions to cross-link DNA", wrong: ["Four, and all are equally active", "One, because square-planar complexes cannot isomerise", "Three, including an optical isomer"] },
          { q: "Which complex can show optical isomerism?", a: "[Co(en)₃]³⁺ — three bidentate ligands give a propeller shape with non-superimposable mirror images (Δ and Λ)", wrong: ["[Co(NH₃)₆]³⁺ — six identical monodentate ligands", "trans-[Co(NH₃)₄Cl₂]⁺ — it has a plane of symmetry", "[Pt(NH₃)₂Cl₂] in the trans form — it is planar and symmetric"] },
          { q: "Why is [Fe(EDTA)]⁻ enormously more stable than [Fe(NH₃)₆]³⁺?", a: "The chelate effect: one hexadentate EDTA displaces six waters, greatly increasing entropy, so ΔG is far more negative", wrong: ["EDTA has a stronger electronegativity than ammonia", "Iron cannot bind ammonia at all", "EDTA oxidises iron to a more stable state"] },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.a, ...p.wrong]);
        return choice("c23-p4", "Isomerism and chirality", "isomerism", {
          prompt: p.q,
          choices: opts,
          answer: opts.indexOf(p.a),
          tiers: [
            "Square-planar MA₂B₂ gives exactly two geometric isomers; octahedral MA₄B₂ also two; three bidentate ligands on octahedral give optical isomers.",
            "Look for a plane or centre of symmetry — if none exists, the complex is chiral.",
            p.a + ".",
          ],
          steps: [p.q, p.a],
          trap: "Cisplatin's trans isomer is not 'slightly less active' — it is essentially inactive, because the DNA cross-link geometry is impossible.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Yellow Vial",
    mystery: "Chemical Mystery: identify which vials contain cisplatin, explain the colour of a chromium catalyst used in the synthesis, and calculate the dose from the complex's platinum content.",
    intro: [
      { s: "tala", t: "Twelve vials, two colours, one label. A patient is waiting and I will not guess.", e: "grim" },
      { s: "kira", t: "Then we do not guess. Solubility, dipole, chloride release and the colour of its own crystal field. Four independent measurements, one answer.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · platinum content of the dose",
        template: tpl("c23-b1", "Dose from composition", "percent composition", 3, () => {
          const mCis = 300.05;
          const dose = 100;
          const pt = (dose * 195.08) / mCis;
          return numeric("c23-b1", "Dose from composition", "percent composition", {
            prompt: `A dose of ${dose} mg of cisplatin, [Pt(NH₃)₂Cl₂] (M = ${mCis} g/mol), delivers how many mg of platinum? (M(Pt) = 195.08 g/mol.)`,
            givens: `%Pt = 195.08/${mCis} × 100`,
            answer: pt,
            unit: "mg",
            sigFigs: 3,
            relTol: 0.02,
            tiers: [
              "One platinum per formula unit, so the mass fraction is M(Pt)/M(complex).",
              `fraction = 195.08/${mCis} = ${(195.08 / mCis).toFixed(4)}; mass = ${dose} × fraction.`,
              `mass Pt = ${pt.toFixed(1)} mg — 65 % of the drug's mass is a single heavy metal atom, which is why nephrotoxicity must be managed with hydration.`,
            ],
            steps: [`%Pt = ${(195.08 / mCis * 100).toFixed(1)} %`, `mass = ${dose} mg × ${(195.08 / mCis).toFixed(4)}`, `= ${pt.toFixed(1)} mg Pt`],
            trap: "Dosing is usually quoted per m² of body surface area (75 mg/m² per cycle) — the composition percentage converts it to elemental platinum load.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · the catalyst's colour",
        template: tpl("c23-b2", "Chromium catalyst colour", "crystal field colour", 2, () => {
          const lam = 550;
          const delta = (6.626e-34 * 2.998e8) / (lam * 1e-9) * 6.022e23 / 1000;
          return numeric("c23-b2", "Chromium catalyst colour", "crystal field colour", {
            prompt: `The chromium(III) catalyst used in the synthesis absorbs green light at ${lam} nm. Compute Δ in kJ/mol and state the colour the solution appears.`,
            givens: `Δ = Nₐhc/λ`,
            answer: delta,
            unit: "kJ/mol",
            sigFigs: 3,
            relTol: 0.03,
            tiers: [
              "Δ equals the photon energy per mole; the observed colour is the complement of what is absorbed.",
              `Δ = (6.626e-34 × 2.998e8 × 6.022e23)/(${lam}e-9)/1000 kJ/mol.`,
              `Δ = ${delta.toFixed(1)} kJ/mol and the solution appears VIOLET-PURPLE (the complement of green) — the colour of many Cr(III) aqua complexes.`,
            ],
            steps: [`E = ${((6.626e-34 * 2.998e8) / (lam * 1e-9)).toExponential(3)} J per photon`, `Δ = ${delta.toFixed(1)} kJ/mol`, `observed = complement of green = violet`],
            trap: "Ruby and emerald are both Cr³⁺; the host lattice changes Δ enough to flip red into green.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · confirm the cis isomer",
        puzzle: {
          kind: "sequence",
          brief: "Confirm which vial is cisplatin before it reaches the ward.",
          steps: [
            "1. Recrystallise from water and note the low solubility of the cis form.",
            "2. Measure the dipole moment: cis is polar, trans is nonpolar by symmetry.",
            "3. Test chloride release with AgNO₃ in dilute solution and compare rates.",
            "4. Run the DNA-kinking assay with a known duplex sample.",
            "5. Record the electronic spectrum and confirm Δ matches the reference cisplatin.",
            "6. Label with batch, date and light-sensitive warning; store cold and dark.",
          ],
          shuffled: [
            "4. Run the DNA-kinking assay with a known duplex sample.",
            "1. Recrystallise from water and note the low solubility of the cis form.",
            "6. Label with batch, date and light-sensitive warning; store cold and dark.",
            "2. Measure the dipole moment: cis is polar, trans is nonpolar by symmetry.",
            "5. Record the electronic spectrum and confirm Δ matches the reference cisplatin.",
            "3. Test chloride release with AgNO₃ in dilute solution and compare rates.",
          ],
          trap: "Cisplatin hydrolyses and photo-degrades; an unlabelled old vial may contain inactive aqua species even if the geometry was right.",
        },
      },
    ],
    outro: [
      { s: "tala", t: "Seven vials confirmed cis, five destroyed. The ward has a treatment and a written method that survives me.", e: "calm" },
      { s: "kira", t: "Geometry as medicine. Next: carbon itself — the element that builds every drug we will ever make.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Cisplatin Synthesis Bench & Colourimetric Assay Station. Element badges: Pt, Cr, Co, Fe." },
    ],
    reward: "Cisplatin Synthesis Bench & Colourimetric Assay Station",
  },
};

/* ─────────────────── CHAPTER 24 · ORGANIC CHEMISTRY ─────────────────────── */

const ch24: Chapter = {
  id: 24, arc: 5,
  title: "Organic Chemistry",
  subtitle: "Crack crude into fuel, solvents and medicines — and expose the forged poison",
  crisis:
    "A salvaged crude-oil cache can make fuel, solvents, plastics and pharmaceuticals — or, in Vex's hands, a forged 'medicine' that is actually a toxic isomer. The Kingdom needs cracking, IUPAC naming that cannot be counterfeited, and enough functional-group chemistry to tell an ester from an ether by smell, solubility and reaction.",
  invention: { name: "Fractionating Column & Functional-Group Assay Bench", icon: "🛢️", desc: "A packed fractionating column cracking crude into LPG, naphtha, kerosene, diesel and residue, plus a bench of qualitative tests for every major functional group." },
  prerequisites: [23],
  elementBadges: ["C", "H", "O", "Br"],
  sections: [
    "24.1 Alkanes and cycloalkanes: structures, IUPAC naming, conformations and combustion",
    "24.2 Structural isomerism and the number of possible isomers",
    "24.3 Alkenes and alkynes: naming, cis–trans (E/Z) isomerism, addition reactions and Markovnikov's rule",
    "24.4 Aromatic hydrocarbons: benzene structure and resonance, electrophilic aromatic substitution",
    "24.5 Alcohols and ethers: naming, properties, oxidation and dehydration",
    "24.6 Aldehydes and ketones: the carbonyl group and nucleophilic addition",
    "24.7 Carboxylic acids and esters: acidity, Fischer esterification and saponification",
    "24.8 Amines and amides: basicity, the peptide bond and alkaloids",
    "24.9 Petroleum refining: fractional distillation, cracking and reforming",
  ],
  equations: [
    { eq: "CₙH₂ₙ₊₂ (alkanes) · CₙH₂ₙ (alkenes/cycloalkanes) · CₙH₂ₙ₋₂ (alkynes)", name: "Hydrocarbon families", note: "Each degree of unsaturation removes two hydrogens." },
    { eq: "CH₂=CH₂ + HBr → CH₃CH₂Br", name: "Markovnikov addition", note: "H adds to the carbon with MORE hydrogens, giving the more stable carbocation intermediate." },
    { eq: "R–COOH + R′–OH ⇌ R–COOR′ + H₂O (H⁺)", name: "Fischer esterification", note: "An equilibrium — remove water or use excess alcohol to drive it; this is how flavours and fragrances are made." },
    { eq: "R–COOR′ + NaOH → R–COO⁻Na⁺ + R′–OH", name: "Saponification", note: "Irreversible; the basis of soapmaking." },
    { eq: "C₆H₆ + E⁺ → C₆H₅E + H⁺", name: "Electrophilic aromatic substitution", note: "Benzene substitutes rather than adds, to preserve aromatic resonance stabilisation (~150 kJ/mol)." },
    { eq: "R–CH₂OH → R–CHO → R–COOH", name: "Alcohol oxidation", note: "Primary alcohols stop at the aldehyde with careful reagents; tertiary alcohols do not oxidise." },
  ],
  vocab: [
    { term: "Structural isomer", def: "Same molecular formula, different connectivity (butane vs 2-methylpropane)." },
    { term: "Geometric (cis–trans / E–Z) isomer", def: "Same connectivity, different arrangement about a locked C=C bond." },
    { term: "Functional group", def: "The reactive site that defines a family's chemistry: -OH, -CHO, -COOH, -NH₂, -COO-." },
    { term: "Cracking", def: "Breaking long chains into shorter, more valuable ones thermally or catalytically." },
    { term: "Aromaticity", def: "A planar, cyclic, fully conjugated system with (4n+2) π electrons — unusually stable." },
  ],
  traps: [
    "Markovnikov's rule follows carbocation stability: the H adds so that the POSITIVE charge lands on the more substituted carbon.",
    "Benzene does NOT undergo addition like an alkene — doing so would destroy the aromatic stabilisation.",
    "Longest chain numbering must give substituents the LOWEST possible numbers, not the alphabetical ones.",
    "cis/trans isomerism needs two different groups on EACH carbon of the double bond.",
    "A tertiary alcohol cannot be oxidised without breaking C–C bonds; that is a diagnostic, not a limitation.",
  ],
  coldOpen: [
    { s: "vex", t: "The temple's physicians dispense this oil for pain. It is blessed, it is aromatic, and it works.", e: "smug" },
    { s: "tala", t: "Two people who took it are vomiting and see double. And the bottle says nothing but a symbol.", e: "angry" },
    { s: "kira", t: "Then it is a mixture, and mixtures can be separated and identified. Aromatic smell usually means a benzene ring; a painkilling oil from the old world was often a salicylate — but if it was distilled badly it carries phenol, which is corrosive.", e: "think" },
    { s: "bram", t: "WAIT — WHY can two liquids that smell the same be one a medicine and one a poison?", e: "shock" },
    { s: "kira", t: "Because smell detects a functional group, not a molecule. Anything with a carbonyl or an aromatic ring smells 'strong'. The difference between an ester you can drink and a phenol that burns you is one oxygen placement — and one careful separation.", e: "hype" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "The resonance tab shows why benzene substitutes instead of adding, and the polymer tab shows how the same π bond becomes a chain.", e: "think" }],
    sims: [
      { id: "bond", variant: "resonance", title: "Benzene Resonance", why: "Delocalised π cloud, bond order 1.5 and identical 139 pm bonds — the origin of aromatic stability." },
      { id: "bond", variant: "hybrid", title: "sp² and π Lock", why: "Why C=C cannot rotate, which is where cis/trans isomerism comes from." },
      { id: "macro", variant: "polymer", title: "Polymerisation Zipper", why: "Open the π bond and zip a monomer into a chain — addition polymerisation." },
    ],
    objectives: [
      { id: SIM_GOALS.bond[2], text: "Show benzene's delocalised cloud and read bond order 1.5 with identical bond lengths.", sim: "bond" },
      { id: SIM_GOALS.macro[0], text: "Zip a polyethylene chain and identify the growing radical end.", sim: "macro" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Build the assay bench: one test per functional group, in the order that avoids false positives.", e: "smug" }],
    puzzle: {
      kind: "sequence",
      brief: "Identify an unknown organic liquid by functional-group tests in the correct order.",
      steps: [
        "1. Record physical properties: solubility in water, dilute acid and dilute base (a base-soluble compound suggests a carboxylic acid).",
        "2. Test with litmus / NaHCO₃: effervescence confirms a carboxylic acid (CO₂ evolved).",
        "3. Test with 2,4-DNP: an orange precipitate confirms an aldehyde or ketone carbonyl.",
        "4. Distinguish aldehyde from ketone with Tollens' reagent (silver mirror) or Fehling's (red Cu₂O).",
        "5. Test for alcohols with sodium metal (H₂ bubbles) or Lucas reagent for the substitution class.",
        "6. Test for alkenes with bromine water (decolourises) or Baeyer's KMnO₄ (brown MnO₂).",
      ],
      shuffled: [
        "4. Distinguish aldehyde from ketone with Tollens' reagent (silver mirror) or Fehling's (red Cu₂O).",
        "1. Record physical properties: solubility in water, dilute acid and dilute base (a base-soluble compound suggests a carboxylic acid).",
        "6. Test for alkenes with bromine water (decolourises) or Baeyer's KMnO₄ (brown MnO₂).",
        "2. Test with litmus / NaHCO₃: effervescence confirms a carboxylic acid (CO₂ evolved).",
        "5. Test for alcohols with sodium metal (H₂ bubbles) or Lucas reagent for the substitution class.",
        "3. Test with 2,4-DNP: an orange precipitate confirms an aldehyde or ketone carbonyl.",
      ],
      trap: "Bromine water decolourises with alkenes AND with phenols and anilines (by substitution) — order and context matter, or you get a false positive.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "Organic chemistry is the study of life's essences, which cannot be distilled.", e: "smug" }, { s: "kira", t: "Wöhler made urea from ammonium cyanate in 1828 and killed that idea permanently. Organic chemistry is carbon chemistry, and carbon obeys the same rules as everything else — it just has four bonds and an enormous imagination.", e: "hype" }],
    problems: [
      tpl("c24-p1", "IUPAC naming", "nomenclature", 2, (rng) => {
        const pool = [
          { f: "CH₃CH₂CH(CH₃)CH₂CH₃", n: "3-methylpentane", why: "Longest chain is five carbons (pentane); number from the end nearest the branch so the methyl gets position 3." },
          { f: "CH₃CH=CHCH₃", n: "but-2-ene", why: "Four carbons with a double bond starting at C2; number to give the double bond the lowest locant." },
          { f: "CH₃CH₂CH₂OH", n: "propan-1-ol", why: "Three-carbon chain with the -OH on C1." },
          { f: "CH₃COCH₃", n: "propanone (acetone)", why: "Three carbons with the carbonyl on the central carbon — a ketone, suffix -one." },
          { f: "CH₃CH₂COOH", n: "propanoic acid", why: "Three carbons including the carboxyl carbon; suffix -oic acid." },
          { f: "(CH₃)₃CBr", n: "2-bromo-2-methylpropane", why: "Longest chain three carbons; both substituents on C2." },
          { f: "CH₃CH₂OCH₃", n: "ethyl methyl ether (methoxyethane)", why: "Ether: name both alkyl groups alphabetically, or use the alkoxy systematic name." },
        ];
        const p = rng.pick(pool);
        const wrongs = ["2-methylpentane", "but-1-ene", "propanal", "propan-2-ol", "1-bromo-1,1-dimethylethane"];
        const opts = rng.shuffled([p.n, ...wrongs.filter((w) => w !== p.n)]).slice(0, 4);
        const finalOpts = opts.includes(p.n) ? opts : [p.n, ...opts.slice(0, 3)];
        return choice("c24-p1", "IUPAC naming", "nomenclature", {
          prompt: `A crate of scavenged solvent is labelled only with the structural formula ${p.f}. Give its systematic IUPAC name so the pharmacy cannot confuse it with an isomer.`,
          choices: finalOpts,
          answer: finalOpts.indexOf(p.n),
          tiers: [
            "Find the longest chain containing the principal functional group, number it to give the lowest locants, then list substituents alphabetically.",
            `Identify the family in ${p.f} first — that decides the suffix (-ane, -ene, -ol, -one, -oic acid).`,
            p.why + ` → ${p.n}.`,
          ],
          steps: [p.f, p.why, p.n],
          trap: "Numbering from the wrong end gives 2-methylpentane instead of 3-methylpentane — lowest locants win, not alphabetical order.",
        });
      }),
      tpl("c24-p2", "Markovnikov addition", "addition reactions", 2, (rng) => {
        const pool = [
          { r: "propene + HBr", major: "2-bromopropane", why: "H adds to the terminal CH₂ (which has more hydrogens), leaving the secondary carbocation, which is more stable than the primary one." },
          { r: "2-methylpropene + HCl", major: "2-chloro-2-methylpropane", why: "The tertiary carbocation is the most stable intermediate, so the chloride lands on the central carbon." },
          { r: "but-1-ene + H₂O (H⁺)", major: "butan-2-ol", why: "Markovnikov hydration gives the alcohol on the more substituted carbon." },
          { r: "propene + HBr with peroxides", major: "1-bromopropane", why: "The peroxide effect reverses the rule via a radical mechanism — the anti-Markovnikov exception every exam loves." },
        ];
        const p = rng.pick(pool);
        const opts = [...new Set(rng.shuffled([p.major, "1-bromopropane", "1-chloropropane", "propan-1-ol", "2-methylpropan-2-ol", "2-bromobutane"]))].slice(0, 4);
        const finalOpts = opts.includes(p.major) ? opts : [p.major, ...opts.slice(0, 3)];
        return choice("c24-p2", "Markovnikov addition", "addition reactions", {
          prompt: `Predict the MAJOR product of ${p.r}.`,
          choices: finalOpts,
          answer: finalOpts.indexOf(p.major),
          tiers: [
            "Markovnikov: the hydrogen adds to the carbon of the double bond that already has more hydrogens, because that generates the more stable carbocation.",
            "Draw both possible carbocations, rank them tertiary > secondary > primary > methyl, then attach the nucleophile to the winner.",
            p.why + ` Major product: ${p.major}.`,
          ],
          steps: [p.r, p.why, p.major],
          trap: "Peroxides flip the outcome for HBr only (radical mechanism) — the anti-Markovnikov product.",
        });
      }),
      tpl("c24-p3", "Combustion of a hydrocarbon", "hydrocarbon stoichiometry", 2, (rng) => {
        const pool = [
          { f: "C₃H₈", c: 3, parts: [["C", 3], ["H", 8]] as [string, number][], o2: 5 },
          { f: "C₂H₆", c: 2, parts: [["C", 2], ["H", 6]] as [string, number][], o2: 3.5 },
          { f: "C₈H₁₈", c: 8, parts: [["C", 8], ["H", 18]] as [string, number][], o2: 12.5 },
        ];
        const p = rng.pick(pool);
        const mass = clean(rng, 20, 200, 3);
        const M = p.parts.reduce((a, [el, n]) => a + (el === "C" ? 12.01 : 1.008) * n, 0);
        const o2mass = (mass / M) * p.o2 * 32.0;
        return numeric("c24-p3", "Combustion of a hydrocarbon", "hydrocarbon stoichiometry", {
          prompt: `Complete combustion of ${mass} g of ${p.f} requires how many grams of O₂? (CₓHᵧ + (x + y/4) O₂ → x CO₂ + y/2 H₂O)`,
          givens: `M(${p.f}) = ${M.toFixed(2)} g/mol · O₂ coefficient = ${p.o2} · M(O₂) = 32.00 g/mol`,
          answer: o2mass,
          unit: "g",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Balance the combustion first: carbon to CO₂, hydrogen to H₂O, then count the oxygens needed.",
            `n(fuel) = ${mass}/${M.toFixed(2)} mol → n(O₂) = ${p.o2} × that → mass = n × 32.00.`,
            `mass O₂ = ${o2mass.toFixed(1)} g — a mass ratio of ${(o2mass / mass).toFixed(1)}:1, which is why a fuel fire needs a huge air supply (air is only 23 % O₂ by mass).`,
          ],
          steps: [`n(${p.f}) = ${(mass / M).toFixed(3)} mol`, `n(O₂) = ${p.o2} × ${(mass / M).toFixed(3)} = ${(mass / M * p.o2).toFixed(3)} mol`, `m(O₂) = ${o2mass.toFixed(1)} g`],
          trap: "Incomplete combustion (too little air) gives CO — the same gas that kills in Chapter 20's indoor-air problems.",
        });
      }),
      tpl("c24-p4", "Functional group identification", "functional groups", 2, (rng) => {
        const pool = [
          { d: "Soluble in NaHCO₃ with effervescence; sour; forms a fragrant product with ethanol and acid catalyst", g: "carboxylic acid (esterification with the alcohol)", wrong: ["an alcohol — it dehydrates", "an aldehyde — it oxidises", "an amine — it is basic"] },
          { d: "Gives a silver mirror with Tollens' reagent; orange precipitate with 2,4-DNP; no reaction with NaHCO₃", g: "an aldehyde (oxidisable to a carboxylic acid, contains a carbonyl, but not acidic)", wrong: ["a ketone — ketones also give silver mirrors", "a carboxylic acid — it would fizz with bicarbonate", "an alcohol — alcohols give silver mirrors"] },
          { d: "Decolourises bromine water instantly; no reaction with sodium metal; insoluble in water; formula CₙH₂ₙ", g: "an alkene (addition across the C=C double bond)", wrong: ["an alkane — alkanes decolourise bromine in sunlight only", "a phenol — phenols are water-soluble and react with sodium", "an alkyne — alkynes have the formula CₙH₂ₙ₋₂"] },
          { d: "Reacts with sodium metal to release hydrogen; oxidises to a compound that gives a silver mirror", g: "a primary alcohol (→ aldehyde → carboxylic acid)", wrong: ["a tertiary alcohol — it would not oxidise", "an ether — ethers do not react with sodium", "a ketone — ketones do not release hydrogen from sodium"] },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.g, ...p.wrong]);
        return choice("c24-p4", "Functional group identification", "functional groups", {
          prompt: `An unknown liquid shows: ${p.d}. Identify the functional group and justify it.`,
          choices: opts,
          answer: opts.indexOf(p.g),
          tiers: [
            "Match each observation to the diagnostic reaction of one family, and eliminate the families that contradict any observation.",
            "Effervescence with bicarbonate = acid; Tollens' mirror = aldehyde; bromine decolourisation = alkene; H₂ from sodium = alcohol or acid.",
            p.g + ".",
          ],
          steps: [p.d, p.g],
          trap: "Tollens' distinguishes aldehyde from ketone; 2,4-DNP does not — it reacts with both carbonyl types.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Forged Medicine",
    mystery: "Chemical Mystery (art forgery meets pharmacology): the temple's painkiller oil is analysed. Fractional distillation, a bicarbonate test and an ester hydrolysis reveal a mixture of cheap phenol and a salicylate ester. Quantify the hazard and rebuild the pharmacy on named compounds.",
    intro: [
      { s: "tala", t: "Two patients poisoned, one bottle, no label, and Vex claims it is beyond analysis because it is blessed.", e: "angry" },
      { s: "kira", t: "Nothing organic is beyond analysis. Solubility in base will tell me if there is an acid or a phenol; distillation will separate them; and the smell of wintergreen will tell me there is a salicylate ester hiding underneath.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · quantify the phenol hazard",
        template: tpl("c24-b1", "Phenol content", "stoichiometry & toxicity", 3, () => {
          const vol = 25;
          const conc = 1.2;
          const mass = (vol / 1000) * conc * 94.11;
          return numeric("c24-b1", "Phenol content", "stoichiometry & toxicity", {
            prompt: `Titration with bromine water shows the oil contains ${conc} mol/L of phenol (C₆H₅OH, M = 94.11 g/mol) in a ${vol} mL bottle. Compute the mass of phenol per bottle in grams, given that as little as 1 g is corrosive and 8 g can be fatal.`,
            givens: `mass = C × V × M`,
            answer: mass,
            unit: "g",
            sigFigs: 3,
            relTol: 0.02,
            tiers: [
              "Molarity × volume (in litres) gives moles; moles × molar mass gives grams.",
              `n = ${conc} × ${(vol / 1000).toFixed(3)} mol → m = n × 94.11.`,
              `m = ${mass.toFixed(2)} g per bottle — ${mass > 1 ? "above the corrosive threshold, which explains the burns and the vomiting" : "below the corrosive threshold"}.`,
            ],
            steps: [`n = ${conc} × ${(vol / 1000).toFixed(3)} = ${(conc * vol / 1000).toFixed(4)} mol`, `m = ${(conc * vol / 1000).toFixed(4)} × 94.11 = ${mass.toFixed(2)} g`],
            trap: "Phenol is corrosive AND systemically toxic (it uncouples oxidative phosphorylation). Smelling 'medicinal' is not evidence of safety.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 2 · rebuild the pharmacy nomenclature",
        puzzle: {
          kind: "naming",
          brief: "Label every bottle in the new pharmacy with unforgeable systematic names.",
          items: [
            { formula: "CH₃COOC₂H₅", name: "ethyl ethanoate (ethyl acetate)", rule: "Ester: alkyl group from the alcohol + -oate from the acid." },
            { formula: "C₆H₅OH", name: "phenol", rule: "Hydroxy group directly on an aromatic ring — not an alcohol." },
            { formula: "CH₃CH₂OH", name: "ethanol", rule: "Two-carbon chain with -OH: suffix -ol." },
            { formula: "CH₃COOH", name: "ethanoic acid (acetic acid)", rule: "Carboxyl carbon is C1; suffix -oic acid." },
            { formula: "HCHO", name: "methanal (formaldehyde)", rule: "One-carbon aldehyde; suffix -al." },
            { formula: "CH₃CH₂OCH₂CH₃", name: "diethyl ether (ethoxyethane)", rule: "Ether: both alkyl groups plus 'ether'." },
            { formula: "C₆H₅COOH", name: "benzoic acid", rule: "Carboxyl attached to a benzene ring." },
            { formula: "(CH₃)₂CO", name: "propanone (acetone)", rule: "Three-carbon ketone with the carbonyl on C2." },
          ],
          trap: "Ethyl acetate and diethyl ether smell similar and both are flammable solvents — the label must give the systematic name, not a colour or a symbol.",
        },
      },
      {
        kind: "problem",
        label: "Stage 3 · make the real medicine",
        template: tpl("c24-b2", "Ester synthesis yield", "esterification yield", 3, () => {
          const salicylic = 13.81;
          const Msa = 138.12;
          const Maspirin = 180.16;
          const theo = (salicylic / Msa) * Maspirin;
          const actual = theo * 0.72;
          return numeric("c24-b2", "Ester synthesis yield", "esterification yield", {
            prompt: `The real analgesic is made by acetylating ${salicylic} g of salicylic acid (M = ${Msa}) with excess acetic anhydride to give acetylsalicylic acid (M = ${Maspirin}). At a 72 % isolated yield, compute the mass of product obtained in grams.`,
            givens: `1:1 mole ratio · theoretical = (mass/M) × M_product`,
            answer: actual,
            unit: "g",
            sigFigs: 3,
            relTol: 0.03,
            tiers: [
              "Theoretical yield first (moles of limiting reagent × product molar mass), then apply the percentage yield.",
              `n = ${salicylic}/${Msa} mol → theoretical = n × ${Maspirin} → actual = 0.72 × theoretical.`,
              `theoretical = ${theo.toFixed(2)} g → actual = ${actual.toFixed(2)} g of pure, named, dosed analgesic.`,
            ],
            steps: [`n = ${(salicylic / Msa).toFixed(4)} mol`, `theoretical = ${(salicylic / Msa).toFixed(4)} × ${Maspirin} = ${theo.toFixed(2)} g`, `actual = 0.72 × ${theo.toFixed(2)} = ${actual.toFixed(2)} g`],
            trap: "Recrystallise and dry before weighing: wet product reads as a >100 % yield and hides impurities — the same trap as Chapter 3.",
          });
        }),
      },
    ],
    outro: [
      { s: "tala", t: "Phenol quantified, the bottle withdrawn, and the pharmacy now sells one named compound at one known dose. That is the whole difference between medicine and hope.", e: "calm" },
      { s: "vex", t: "You have made healing administrative.", e: "angry" },
      { s: "kira", t: "I have made it repeatable. One chapter left — the molecules that build us.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Fractionating Column & Functional-Group Assay Bench. Element badges: C, H, O, Br." },
    ],
    reward: "Fractionating Column & Functional-Group Assay Bench",
  },
};

/* ─────── CHAPTER 25 · SYNTHETIC AND NATURAL ORGANIC POLYMERS ────────────── */

const ch25: Chapter = {
  id: 25, arc: 5,
  title: "Synthetic and Natural Organic Polymers",
  subtitle: "Bulletproof nylon, a molecular diagnosis, and the vault that explains the White Equilibrium",
  crisis:
    "The final push: armour and rope stronger than anything the Kingdom has (nylon, vulcanised rubber), a diagnosis of a hereditary blood disease in a child (sickle-cell anaemia, a single amino-acid substitution), and the last sealed vault in the university basement — whose lock is a DNA sequence.",
  invention: { name: "Polymer Works, Haemoglobin Assay & DNA Sequencing Vault", icon: "🧬", desc: "A condensation-polymerisation plant for nylon-6,6, a gel-electrophoresis rig for haemoglobin variants, and a sequencing bench that finally opens the vault." },
  prerequisites: [24],
  elementBadges: ["C", "N", "O", "P"],
  sections: [
    "25.1 Addition polymerisation: radical mechanism, initiators, chain growth (polyethylene, PVC, polystyrene)",
    "25.2 Condensation polymerisation: polyesters, polyamides (nylon-6,6) and the loss of a small molecule",
    "25.3 Thermoplastics vs thermosets vs elastomers; cross-linking and vulcanisation",
    "25.4 Amino acids: structure, zwitterions, isoelectric point and the peptide bond",
    "25.5 Protein structure: primary, secondary (α-helix, β-sheet), tertiary and quaternary",
    "25.6 Enzyme catalysis: active sites, lock-and-key vs induced fit, denaturation",
    "25.7 Haemoglobin and sickle-cell anaemia: a single base change (GAG → GTG) substituting valine for glutamate at position 6",
    "25.8 Nucleotides, DNA and RNA structure; the double helix and complementary base pairing",
    "25.9 DNA replication, transcription, translation, and DNA fingerprinting",
  ],
  equations: [
    { eq: "n HOOC–R–COOH + n H₂N–R′–NH₂ → [–OC–R–CO–NH–R′–NH–]ₙ + 2n H₂O", name: "Nylon-6,6 condensation", note: "Adipic acid + hexamethylenediamine; each amide link loses one water." },
    { eq: "n CH₂=CH₂ → [–CH₂–CH₂–]ₙ", name: "Addition polymerisation", note: "No small molecule lost; the π bond becomes the backbone σ bond." },
    { eq: "A·T (2 H-bonds) · G·C (3 H-bonds)", name: "Base pairing", note: "Strands antiparallel; 3.4 Å per base pair; 10 bp per helical turn." },
    { eq: "HbS: Glu6 → Val in the β-chain", name: "Sickle-cell mutation", note: "One base change creates a hydrophobic patch that polymerises deoxy-Hb into fibres." },
    { eq: "peptide bond: –CO–NH–", name: "Condensation of amino acids", note: "Rigid and planar because of resonance — the reason secondary structure is regular." },
  ],
  vocab: [
    { term: "Monomer / degree of polymerisation", def: "The repeating starting unit and the number of units n in the chain." },
    { term: "Thermoplastic", def: "Softens on heating (chains slide); can be remoulded — polyethylene, nylon." },
    { term: "Thermoset", def: "Covalently cross-linked; does not melt, only chars — epoxy, vulcanised rubber, Bakelite." },
    { term: "Zwitterion", def: "An amino acid bearing both NH₃⁺ and COO⁻; the dominant form at neutral pH." },
    { term: "Denaturation", def: "Loss of secondary/tertiary structure without breaking peptide bonds — heat, pH, urea." },
    { term: "DNA fingerprinting", def: "Comparing variable-length repeat patterns between samples; used forensically and in paternity testing." },
  ],
  traps: [
    "Addition polymerisation loses NOTHING; condensation loses a small molecule (usually water). The atom economy differs enormously.",
    "Vulcanisation creates sulfur CROSS-LINKS — that is what makes rubber elastic rather than sticky.",
    "Sickle cell is a single amino-acid substitution, not a missing protein: the chain is full length but has a hydrophobic patch.",
    "DNA strands are ANTIPARALLEL (5′→3′ paired with 3′→5′); replication is continuous on one strand and discontinuous (Okazaki fragments) on the other.",
    "Denaturation destroys function but not composition — the primary structure survives, which is why some proteins refold.",
  ],
  coldOpen: [
    { s: "tala", t: "A child in the ward tires after ten steps and her hands swell. Her mother has it too. The old records call it a blood curse.", e: "grim" },
    { s: "kira", t: "It is one letter. A GAG codon becomes GTG, so glutamate at position six of the β-globin chain is replaced by valine. Glutamate is charged and loves water; valine is oily and hates it. When oxygen leaves, those valines stick to a pocket on the next haemoglobin molecule and the whole thing polymerises into a fibre that bends the cell into a sickle.", e: "think" },
    { s: "bram", t: "WAIT. One letter out of how many?", e: "shock" },
    { s: "kira", t: "One out of about 3 billion in the genome, and one out of 147 amino acids in that chain. And that is exactly why the last vault in this basement has a sequence as its lock: the people who built this place knew that everything — armour, medicine, memory — is written in polymers.", e: "hype" },
    { s: "narrator", t: "OBJECTIVE: build the polymers that rebuild the world, diagnose the child, and open the vault." },
  ],
  discovery: {
    intro: [{ s: "kira", t: "Three tabs: zip an addition polymer, fold a protein and denature it, then replicate a DNA strand base by base. The vault lock is the third one.", e: "think" }],
    sims: [
      { id: "macro", variant: "polymer", title: "Polymerisation Zipper", why: "Radical chain growth of ethylene with a live degree of polymerisation." },
      { id: "macro", variant: "fold", title: "Protein Folding & Denaturation", why: "α-helix integrity versus temperature: H-bonds, the hydrophobic core, and what cooking an egg really does." },
      { id: "macro", variant: "dna", title: "DNA Base-Pair Matching", why: "Replicate a template strand with A·T and G≡C complementarity — the vault lock itself." },
    ],
    objectives: [
      { id: SIM_GOALS.macro[0], text: "Zip a chain to full length and identify the growing radical end.", sim: "macro" },
      { id: SIM_GOALS.macro[1], text: "Hold the native fold near 37 °C, then denature it above 70 °C and explain the loss of function.", sim: "macro" },
      { id: SIM_GOALS.macro[2], text: "Replicate a complete 10-base template with correct complementarity.", sim: "macro" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Two builds: nylon rope for the crane, and vulcanised rubber seals for the pressure cooker. Both are polymerisation, but only one of them can be remelted.", e: "smug" }],
    puzzle: {
      kind: "sequence",
      brief: "Synthesise nylon-6,6 by interfacial polymerisation (the classic rope trick).",
      steps: [
        "1. Dissolve adipoyl chloride (or adipic acid) in a water-immiscible organic solvent.",
        "2. Dissolve hexamethylenediamine in water with a little base to keep it deprotonated.",
        "3. Pour the aqueous layer carefully UNDER (or over) the organic layer without mixing.",
        "4. A polymer film forms instantly at the interface where the two monomers meet.",
        "5. Draw the film out with a hook, pulling continuously — fresh interface keeps forming.",
        "6. Wash and dry the yarn, then note that each amide link released one small molecule (HCl or H₂O): this is condensation, not addition.",
      ],
      shuffled: [
        "4. A polymer film forms instantly at the interface where the two monomers meet.",
        "1. Dissolve adipoyl chloride (or adipic acid) in a water-immiscible organic solvent.",
        "6. Wash and dry the yarn, then note that each amide link released one small molecule (HCl or H₂O): this is condensation, not addition.",
        "3. Pour the aqueous layer carefully UNDER (or over) the organic layer without mixing.",
        "5. Draw the film out with a hook, pulling continuously — fresh interface keeps forming.",
        "2. Dissolve hexamethylenediamine in water with a little base to keep it deprotonated.",
      ],
      trap: "If you stir the two layers you get a lump instead of a fibre. The interface is the reactor — and the same H-bonding that holds the chains together in the fibre is what makes nylon strong.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "You will read the book of blood? That is the temple's own scripture.", e: "smug" }, { s: "kira", t: "Then the temple should be able to spell. Four bases, three per codon, twenty amino acids and one child who needs a diagnosis.", e: "hype" }],
    problems: [
      tpl("c25-p1", "Addition vs condensation", "polymerisation types", 2, (rng) => {
        const pool = [
          { q: "Polyethylene is made from ethene with a radical initiator. What type of polymerisation is this and what is lost?", a: "Addition polymerisation — nothing is lost; the π bond simply becomes two σ bonds in the backbone, giving 100 % atom economy", wrong: ["Condensation — one water molecule is lost per monomer", "Addition — HCl is eliminated per monomer", "Cross-linking — sulfur bridges are formed"] },
          { q: "Nylon-6,6 is made from adipic acid and hexamethylenediamine. What type is this and what is lost?", a: "Condensation polymerisation — one water molecule per amide link formed", wrong: ["Addition polymerisation with no by-product", "Condensation that releases HCl only", "Vulcanisation producing sulfur cross-links"] },
          { q: "Why does vulcanised rubber not melt when heated, while polyethylene does?", a: "Vulcanisation creates covalent sulfur cross-links between chains, making it a thermoset; polyethylene chains are held only by dispersion forces and slide past each other when warm", wrong: ["Rubber has a higher molar mass than polyethylene", "Rubber contains aromatic rings that resist heat", "Polyethylene is cross-linked and rubber is not"] },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.a, ...p.wrong]);
        return choice("c25-p1", "Addition vs condensation", "polymerisation types", {
          prompt: p.q,
          choices: opts,
          answer: opts.indexOf(p.a),
          tiers: [
            "Ask whether a small molecule leaves. If nothing leaves, it is addition; if water or HCl leaves, it is condensation.",
            "Then ask what holds the chains together: intermolecular forces (thermoplastic) or covalent cross-links (thermoset).",
            p.a + ".",
          ],
          steps: [p.q, p.a],
          trap: "Atom economy differs sharply: addition polymerisation wastes nothing, condensation loses 18 g per link — the Chapter 3 concept returning in Chapter 25.",
        });
      }),
      tpl("c25-p2", "Degree of polymerisation & mass", "polymer calculations", 2, (rng) => {
        const n = rng.pick([1200, 5000, 20000, 40000]);
        const monomer = rng.pick([
          { m: "ethylene", unit: 28.05 },
          { m: "propylene", unit: 42.08 },
          { m: "vinyl chloride", unit: 62.5 },
          { m: "styrene", unit: 104.15 },
        ]);
        const M = n * monomer.unit;
        return numeric("c25-p2", "Degree of polymerisation & mass", "polymer calculations", {
          prompt: `A ${monomer.m} chain has a degree of polymerisation of ${n.toExponential(1)} (repeat-unit mass ${monomer.unit} g/mol). Compute the molar mass of one polymer chain in g/mol, reported as a coefficient × 10⁵.`,
          givens: `M_polymer = n × M_repeat`,
          answer: M / 1e5,
          unit: "×10⁵ g/mol",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Multiply the repeat-unit mass by the number of units — the same arithmetic as a molar mass, scaled up.",
            `M = ${n.toExponential(1)} × ${monomer.unit} g/mol.`,
            `M = ${M.toExponential(3)} g/mol = ${(M / 1e5).toFixed(2)} × 10⁵ g/mol — hundreds of thousands of g/mol, which is why polymers have no vapour pressure and no melting point in the usual sense.`,
          ],
          steps: [`n = ${n.toExponential(1)} repeat units`, `M = n × ${monomer.unit}`, `= ${M.toExponential(3)} g/mol`],
          trap: "Polymer samples are POLYDISPERSE — the quoted molar mass is an average (Mₙ or M_w), not a single value.",
        });
      }),
      tpl("c25-p3", "The sickle-cell substitution", "protein structure", 3, (rng) => {
        void rng;
        return choice("c25-p3", "The sickle-cell substitution", "protein structure", {
          prompt: "Sickle-cell anaemia results from GAG → GTG in the β-globin gene, substituting valine for glutamate at position 6. Explain, at the molecular level, why this single change deforms the red cell.",
          choices: [
            "The charged, hydrophilic glutamate is replaced by a nonpolar valine, creating a hydrophobic patch on the surface of deoxyhaemoglobin that docks into a complementary pocket on a neighbouring molecule, polymerising into rigid fibres that distort the cell",
            "The valine makes the chain shorter, so it cannot bind haem",
            "The mutation removes an iron atom from the haem group",
            "Valine is larger than glutamate, so the protein cannot fold at all",
          ],
          answer: 0,
          tiers: [
            "Think in terms of solubility: a charged surface residue keeps a protein in solution; an oily one wants to hide.",
            "Where can a surface valine hide? In a hydrophobic pocket on ANOTHER haemoglobin — but only when the conformation changes on deoxygenation.",
            "The fibres are the disease: they distort the cell into a sickle, block capillaries, and the cell is destroyed after ~20 circulations instead of 120 days.",
          ],
          steps: ["GAG → GTG", "Glu6 (charged, hydrophilic) → Val (nonpolar)", "hydrophobic patch on deoxy-Hb polymerises into fibres", "fibres distort the red cell → sickling → blockage and haemolysis"],
          trap: "Heterozygotes (HbAS) are protected against severe malaria — a balanced polymorphism maintained by selection, which is why the allele persists.",
        });
      }),
      tpl("c25-p4", "DNA complementarity & fingerprinting", "nucleic acids", 2, (rng) => {
        const seqs = ["ATG CCT GAA TCA", "TAC GGA CTT AGT", "5′-GCATTCGA-3′"];
        const s = rng.pick(seqs);
        const complement = s
          .split("")
          .map((c) => (c === "A" ? "T" : c === "T" ? "A" : c === "G" ? "C" : c === "C" ? "G" : c))
          .join("");
        const opts = rng.shuffled([complement, s, s.split("").reverse().join(""), complement.split("").reverse().join("")]);
        return choice("c25-p4", "DNA complementarity & fingerprinting", "nucleic acids", {
          prompt: `Write the complementary strand (read in the same 5′→3′ left-to-right direction as written) for: ${s}`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(complement),
          tiers: [
            "Pair A with T (2 hydrogen bonds) and G with C (3 hydrogen bonds). Note the real strands are antiparallel.",
            `Read ${s} base by base and substitute the complement of each.`,
            `${s} → ${complement}. In a real duplex the complement runs antiparallel, so writing it 3′→5′ left-to-right is the physically correct orientation.`,
          ],
          steps: [s, "A↔T, G↔C", complement],
          trap: "G·C pairs have THREE hydrogen bonds, so GC-rich DNA melts at a higher temperature — the basis of PCR primer design.",
        });
      }),
    ],
  },
  boss: {
    title: "FINAL BOSS — The Vault of the White Equilibrium",
    mystery:
      "The last vault in the university basement is sealed with a sequence lock. Inside: the record of what happened. Solve the polymer, protein and nucleic-acid stages to open it — and learn that the White Equilibrium was not a weapon but a runaway catalyst that froze every high-purity alloy and every digital bit by depolymerising the ordered structures it touched. The cure is the same chemistry that built the Kingdom.",
    intro: [
      { s: "narrator", t: "The vault door is a slab of polymer composite with four keypad slots. Each slot accepts one answer: a polymer, a protein, a base and a bond.", e: "grim" },
      { s: "kira", t: "Whoever sealed this knew exactly what a rebuilt civilisation would have to learn to get here. Every slot is a chapter.", e: "think" },
      { s: "bram", t: "Then let us finish the book.", e: "calm" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Vault slot 1 · the armour polymer",
        template: tpl("c25-b1", "Nylon link count", "condensation polymerisation", 3, () => {
          const mass = 12.0;
          const link = 226.32;
          const links = (mass / link) * 6.022e23;
          return numeric("c25-b1", "Nylon link count", "condensation polymerisation", {
            prompt: `A nylon-6,6 rope contains ${mass} g of polymer. Each repeat unit (–OC(CH₂)₄CO–NH(CH₂)₆NH–) has a mass of ${link} g/mol. How many repeat units are present? Report the coefficient of × 10²².`,
            givens: `N = (m/M) × Nₐ`,
            answer: links / 1e22,
            unit: "×10²²",
            sigFigs: 3,
            relTol: 0.03,
            tiers: [
              "Moles times Avogadro's number — the Chapter 3 bridge applied to a macromolecule.",
              `n = ${mass}/${link} mol → N = n × 6.022 × 10²³.`,
              `N = ${(mass / link * 6.022e23).toExponential(3)} = ${(links / 1e22).toFixed(2)} × 10²² repeat units in a rope you can hold in one hand.`,
            ],
            steps: [`n = ${(mass / link).toFixed(4)} mol`, `N = ${(mass / link).toFixed(4)} × 6.022e23`, `= ${(links / 1e22).toFixed(2)} × 10²² repeat units`],
            trap: "Each of those links released one water molecule when it formed — the rope is also a record of condensation chemistry.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Vault slot 2 · the protein",
        template: tpl("c25-b2", "Diagnose the child", "haemoglobin structure", 3, () =>
          choice("c25-b2", "Diagnose the child", "haemoglobin structure", {
            prompt: "The child tires after ten steps, has hand-foot swelling, and her blood smear shows crescent cells after deoxygenation. Her mother is asymptomatic but her electrophoresis shows two haemoglobin bands. What are the diagnoses?",
            choices: [
              "The child is homozygous HbSS (sickle-cell anaemia); her mother is heterozygous HbAS (sickle-cell trait), which is why two bands appear and symptoms are absent",
              "Both are homozygous HbSS; the mother's symptoms are masked by age",
              "The child has iron-deficiency anaemia; the mother is a carrier of thalassaemia",
              "The child has a haemoglobin variant caused by a missing iron atom; the mother is unaffected",
            ],
            answer: 0,
            tiers: [
              "Two bands on electrophoresis means two different haemoglobin proteins are present — a heterozygote.",
              "HbS migrates differently from HbA because valine replaces a charged glutamate, changing the protein's net charge.",
              "Child: one band (HbS only) = homozygous SS = disease. Mother: two bands (HbA + HbS) = heterozygous AS = trait, usually asymptomatic and malaria-protective.",
            ],
            steps: ["crescent cells after deoxygenation → HbS polymerisation", "two electrophoresis bands → heterozygote", "child SS (sick), mother AS (trait)"],
            trap: "Trait carriers are not 'mildly ill' — they are a balanced polymorphism, and that is why the allele frequency is high in historically malarial regions.",
          }),
        ),
      },
      {
        kind: "puzzle",
        label: "Vault slot 3 · the sequence lock",
        puzzle: {
          kind: "sequence",
          brief: "Read the vault's instruction plaque and execute the replication protocol it describes.",
          steps: [
            "1. Denature the double helix by heat or pH to separate the strands (breaks H-bonds, not peptide or phosphodiester bonds).",
            "2. Anneal a short primer to each template strand.",
            "3. Extend the primer 5′→3′ using complementary bases: A·T, G≡C.",
            "4. Note that the antiparallel lagging strand is made in Okazaki fragments.",
            "5. Join the fragments and verify the sequence against the plaque.",
            "6. Enter the sequence in the four slots to open the vault.",
          ],
          shuffled: [
            "4. Note that the antiparallel lagging strand is made in Okazaki fragments.",
            "1. Denature the double helix by heat or pH to separate the strands (breaks H-bonds, not peptide or phosphodiester bonds).",
            "6. Enter the sequence in the four slots to open the vault.",
            "3. Extend the primer 5′→3′ using complementary bases: A·T, G≡C.",
            "5. Join the fragments and verify the sequence against the plaque.",
            "2. Anneal a short primer to each template strand.",
          ],
          trap: "Denaturation breaks hydrogen bonds only. If the backbone broke you would have destroyed the record — the difference between melting DNA and digesting it.",
        },
      },
      {
        kind: "problem",
        label: "Vault slot 4 · what the White Equilibrium was",
        template: tpl("c25-b3", "The final analysis", "polymer degradation", 3, () =>
          choice("c25-b3", "The final analysis", "polymer degradation", {
            prompt: "The vault's record states: a runaway catalytic pulse depolymerised ordered structures — high-purity alloys lost their grain boundaries, pharmaceuticals racemised, and every magnetic and optical storage medium lost its order. Nothing was destroyed; order was converted to disorder. Which chemical concept describes this, and what does it imply for rebuilding?",
            choices: [
              "A catastrophic entropy increase (ΔS_univ ≫ 0) driven by a catalyst that lowered activation barriers for disordering reactions — so the cure is the reverse: use catalysts and energy inputs to re-impose order, exactly as the Kingdom has been doing chapter by chapter",
              "A nuclear transmutation event that changed the elements themselves, so the materials cannot be rebuilt",
              "A phlogiston release, as the Order always claimed",
              "An irreversible change in the fundamental constants, so all chemistry is now different",
            ],
            answer: 0,
            tiers: [
              "Nothing was transmuted — the ATOMS are all still here. What changed is their arrangement.",
              "Order → disorder is an entropy increase; reversing it requires an energy input and a pathway (a catalyst or a template).",
              "Every chapter you completed was a local entropy reduction paid for with energy and knowledge: a furnace, a buffer, a battery, a polymer chain, a diagnosis. That is the reversal, and it is not mystical — it is the second law obeyed deliberately.",
            ],
            steps: ["atoms unchanged → not transmutation", "order lost → ΔS_univ > 0", "reverse it with energy + catalysts + templates", "= the Kingdom's entire 25-chapter programme"],
            trap: "Entropy always increases for the UNIVERSE. Locally decreasing it (building a crystal, a polymer, a city) is entirely legal as long as you export more disorder than you remove — which is what every engine, kiln and cell in this game has been doing.",
          }),
        ),
      },
    ],
    outro: [
      { s: "narrator", t: "The vault opens. Inside: seed banks, a printed periodic table, a stack of laboratory notebooks — and a message." },
      { s: "kira", t: "'To whoever opens this: we did not lose the world. We forgot how to ask it questions. Start with a balance, a thermometer and a question you are willing to be wrong about.'", e: "think" },
      { s: "bram", t: "I have a balance. I have a thermometer. And I have three hundred people who want to know why the electrons stick together.", e: "calm" },
      { s: "tala", t: "Then we are not rebuilding a kingdom. We are starting a school.", e: "hype" },
      { s: "vex", t: "...I would like to see the cathode ray tube again. The one where the beam bends. Nobody blessed that.", e: "shock" },
      { s: "kira", t: "10 BILLION PERCENT VERIFIED. Welcome to the Science Kingdom, Magister. Lesson one: magic is just chemistry before you zoom in.", e: "hype" },
      { s: "narrator", t: "ALL 25 CHAPTERS COMPLETE. The Science Kingdom stands — measured, balanced, bonded and alive." },
    ],
    reward: "Polymer Works, Haemoglobin Assay & DNA Sequencing Vault",
  },
};

void C2;

export const ARC5_CHAPTERS: Chapter[] = [ch19, ch20, ch21, ch22, ch23, ch24, ch25];
