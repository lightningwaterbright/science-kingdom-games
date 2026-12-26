import { roundSig } from "@/engine/rng";
import type { Chapter } from "./types";
import { SIM_GOALS } from "./types";
import { choice, clean, mm, numeric, tpl, MM } from "./helpers";

/* ═══════════════════════════════════════════════════════════════════════════
   ARC II — THE BREATH OF ENGINES (Chapters 5–6)
   ═══════════════════════════════════════════════════════════════════════════ */

const R_L_ATM = 0.08206;
const R_J = 8.314;

/* ──────────────────────────── CHAPTER 5 · GASES ─────────────────────────── */

const ch5: Chapter = {
  id: 5,
  arc: 2,
  title: "Gases",
  subtitle: "Build the diving bell, mix the breathing gas, stop the tank from bursting",
  crisis:
    "Three engineers are trapped in a flooded intake shaft beneath the ruined power station. The only way down is a diving bell, and the only way to keep them alive is a correctly proportioned breathing mixture. One over-pressurised cylinder has already blown a wall out — the Order calls it 'angry air'. It is Boyle's law, and it is unforgiving.",
  invention: {
    name: "Diving Bell & Scuba Gas Mixer",
    icon: "🫧",
    desc: "A riveted bell with a manometer stack, plus a partial-pressure mixing rig that blends O₂ and N₂ to a target mole fraction at depth.",
  },
  prerequisites: [1, 2, 3, 4],
  elementBadges: ["He", "N", "O"],
  sections: [
    "5.1 Substances that exist as gases; pressure and its units (barometer, manometer)",
    "5.2 The gas laws: Boyle, Charles, Avogadro, and the combined gas law",
    "5.3 The ideal gas equation PV = nRT and its applications (density, molar mass, stoichiometry)",
    "5.4 Dalton's law of partial pressures and mole fractions; collecting a gas over water",
    "5.5 The kinetic molecular theory of gases; root-mean-square speed, diffusion and effusion (Graham's law)",
    "5.6 Deviation from ideal behaviour: the van der Waals equation",
  ],
  equations: [
    { eq: "PV = nRT", name: "Ideal gas law", note: "R = 0.08206 L·atm/(mol·K) = 8.314 J/(mol·K). Temperature MUST be in kelvin." },
    { eq: "P₁V₁/T₁ = P₂V₂/T₂", name: "Combined gas law", note: "Boyle (T const), Charles (P const), Avogadro (n const) are special cases." },
    { eq: "P_total = Σ P_i = Σ X_i·P_total", name: "Dalton's law", note: "X_i = n_i/n_total. Collecting over water: P_gas = P_total − P_H₂O." },
    { eq: "u_rms = √(3RT/M)", name: "Root-mean-square speed", note: "M in kg/mol — the most common unit error in the chapter." },
    { eq: "rate₁/rate₂ = √(M₂/M₁)", name: "Graham's law of effusion", note: "Light gas escapes faster; the basis of isotope separation." },
    { eq: "(P + an²/V²)(V − nb) = nRT", name: "van der Waals", note: "a corrects intermolecular attraction, b corrects molecular volume. Real gases deviate most at HIGH P and LOW T." },
    { eq: "d = PM/RT", name: "Gas density", note: "Rearranged ideal gas law; also M = dRT/P for molar-mass determination." },
  ],
  vocab: [
    { term: "STP", def: "0 °C (273.15 K) and 1 atm; molar volume of an ideal gas = 22.41 L." },
    { term: "Partial pressure", def: "The pressure one component would exert alone in the same volume at the same temperature." },
    { term: "Effusion", def: "Escape through a tiny hole; rate ∝ 1/√M." },
    { term: "Diffusion", def: "Spreading through another gas; slower and messier than effusion." },
    { term: "Ideal gas", def: "Point particles, no attraction, perfectly elastic collisions — a limit, not a substance." },
  ],
  traps: [
    "M must be in kg/mol for u_rms in m/s. Using g/mol gives a 31.6× error.",
    "Temperatures in the gas laws are ALWAYS kelvin. Doubling °C does not double the pressure.",
    "Collecting over water: forget to subtract the vapour pressure of water and your moles are too high.",
    "R must match the units of P and V: 0.08206 for L·atm, 8.314 for J or L·kPa.",
    "Real gases deviate MOST at low temperature and high pressure — where the ideal-gas law is least trustworthy.",
  ],
  coldOpen: [
    { s: "bram", t: "The intake shaft is flooded and there are three engineers on an air pocket forty feet down. The Order says the water is cursed and the air is angry.", e: "grim" },
    { s: "kira", t: "The air is not angry, the air is COMPRESSED. At forty feet the pressure is 2.2 atmospheres, so that pocket holds 2.2 times the molecules it would at the surface.", e: "think" },
    { s: "tala", t: "Then a bell full of surface air will crush on the way down.", e: "think" },
    { s: "kira", t: "Unless we let the water in and pump air to match the pressure — and then blend oxygen and nitrogen to the right partial pressures, or they will be poisoned by their own breath.", e: "hype" },
    { s: "bram", t: "WAIT — WHY does squeezing a gas make it push back harder? It is just air!", e: "shock" },
    { s: "kira", t: "Halve the box and every molecule hits the walls twice as often. Same speed, double the collisions, double the pressure. Watch it happen in the box.", e: "hype" },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "Two instruments: the particle box (KMT, Maxwell–Boltzmann, pressure from wall impacts) and the phase/curve explorer for vapour pressure over water.", e: "think" },
      { s: "tala", t: "Show me the speed distribution. I want to see why some molecules escape a liquid at room temperature.", e: "think" },
    ],
    sims: [
      { id: "gas", variant: "kmt", title: "Kinetic Molecular Box", why: "Temperature, volume and moles sliders with a live Maxwell–Boltzmann curve built from your own particles and pressure from wall impacts." },
      { id: "gas", variant: "effusion", title: "Effusion Race", why: "Two gases through one pinhole — Graham's law measured live." },
      { id: "plot", variant: "phase", title: "Phase Diagram Explorer", why: "Read the vapour pressure of water at any temperature for over-water collection problems." },
    ],
    objectives: [
      { id: SIM_GOALS.gas[0], text: "Push u_rms of your chosen gas past 900 m/s and explain, from the MB curve, why the distribution flattens as it shifts right.", sim: "gas" },
      { id: SIM_GOALS.gas[2], text: "Compress the box until the pressure gauge exceeds 250 kPa and connect it to collision frequency at the wall.", sim: "gas" },
      { id: SIM_GOALS.plot[2], text: "Read a slope-derived quantity off the curve explorer (critical temperature or ΔH_vap) within tolerance.", sim: "plot" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "The bell needs a breathing mix. Too much oxygen at depth and they seize; too little and they suffocate. Mix it by partial pressure or do not mix it at all.", e: "grim" },
    ],
    puzzle: {
      kind: "sequence",
      brief: "Build the diving-bell gas train in the correct order — a wrong order floods the bell or over-pressurises it.",
      steps: [
        "1. Measure ambient pressure at depth with the manometer stack (P_total).",
        "2. Compute the required O₂ partial pressure for a safe ppO₂ of 0.21–1.4 atm.",
        "3. Convert ppO₂ to a mole fraction X_O₂ = ppO₂/P_total.",
        "4. Meter O₂ and N₂ into the reservoir in that mole ratio (Dalton).",
        "5. Bleed the bell to ambient pressure before the divers breathe — never deliver surface-pressure gas at depth.",
        "6. Log volume at depth AND at surface conditions using P₁V₁/T₁ = P₂V₂/T₂.",
      ],
      shuffled: [
        "4. Meter O₂ and N₂ into the reservoir in that mole ratio (Dalton).",
        "1. Measure ambient pressure at depth with the manometer stack (P_total).",
        "6. Log volume at depth AND at surface conditions using P₁V₁/T₁ = P₂V₂/T₂.",
        "2. Compute the required O₂ partial pressure for a safe ppO₂ of 0.21–1.4 atm.",
        "5. Bleed the bell to ambient pressure before the divers breathe — never deliver surface-pressure gas at depth.",
        "3. Convert ppO₂ to a mole fraction X_O₂ = ppO₂/P_total.",
      ],
      trap: "You cannot meter a mole fraction (step 3) before you know the total pressure (step 1) and the target ppO₂ (step 2). Order is stoichiometry with valves.",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "You pump air into water and call it rescue. Air belongs in the sky.", e: "smug" },
      { s: "kira", t: "Air belongs wherever PV = nRT says it belongs. Now hold my manometer.", e: "hype" },
    ],
    problems: [
      tpl("c5-p1", "Combined gas law", "gas laws", 2, (rng) => {
        const v1 = clean(rng, 2, 12, 3);
        const p1 = clean(rng, 0.8, 1.4, 3);
        const t1 = rng.int(10, 40);
        const p2 = clean(rng, 2, 6, 3);
        const t2 = rng.int(-30, 10);
        const v2 = (v1 * p1 * (t2 + 273.15)) / (p2 * (t1 + 273.15));
        return numeric("c5-p1", "Combined gas law", "gas laws", {
          prompt: `A ${v1} L sample of breathing gas at ${p1} atm and ${t1} °C is pumped down to the bell, where it reaches ${p2} atm and ${t2} °C. What volume does it occupy, in litres?`,
          givens: `P₁V₁/T₁ = P₂V₂/T₂ · T in KELVIN`,
          answer: v2,
          unit: "L",
          sigFigs: 3,
          tiers: [
            "Convert both temperatures to kelvin BEFORE anything else; then rearrange the combined law for V₂.",
            `V₂ = V₁ × (P₁/P₂) × (T₂/T₁) = ${v1} × (${p1}/${p2}) × (${t2 + 273.15}/${t1 + 273.15}).`,
            `V₂ = ${v1} × ${(p1 / p2).toFixed(4)} × ${((t2 + 273.15) / (t1 + 273.15)).toFixed(4)} = ${v2.toFixed(3)} L.`,
          ],
          steps: [`T₁ = ${t1 + 273.15} K, T₂ = ${t2 + 273.15} K`, `V₂ = P₁V₁T₂/(P₂T₁)`, `= ${v2.toFixed(3)} L`],
          trap: "Using °C in the ratio gives a wildly wrong (even negative) volume. Kelvin is not optional.",
        });
      }),
      tpl("c5-p2", "Ideal gas law moles", "PV = nRT", 2, (rng) => {
        const v = clean(rng, 5, 45, 3);
        const t = rng.int(0, 60);
        const p = clean(rng, 0.7, 3.5, 3);
        const n = (p * v) / (R_L_ATM * (t + 273.15));
        return numeric("c5-p2", "Ideal gas law moles", "PV = nRT", {
          prompt: `The bell's reservoir holds ${v} L of gas at ${p} atm and ${t} °C. How many moles of gas are inside?`,
          givens: `PV = nRT · R = 0.08206 L·atm/(mol·K)`,
          answer: n,
          unit: "mol",
          sigFigs: 3,
          tiers: [
            "Rearrange for n = PV/RT, and convert °C to K. Match R to your pressure units (atm and L here).",
            `n = (${p} atm × ${v} L)/(0.08206 × ${t + 273.15} K).`,
            `n = ${(p * v).toFixed(3)}/${(R_L_ATM * (t + 273.15)).toFixed(4)} = ${n.toFixed(4)} mol.`,
          ],
          steps: [`T = ${t + 273.15} K`, `n = PV/RT = (${p} × ${v})/(0.08206 × ${t + 273.15})`, `= ${n.toFixed(4)} mol`],
          trap: "R = 8.314 belongs with Pa and m³; R = 0.08206 with atm and L. Mixing them is a 100× error.",
        });
      }),
      tpl("c5-p3", "Molar mass from gas density", "gas density", 3, (rng) => {
        const d = clean(rng, 1.2, 4.5, 3);
        const t = rng.int(20, 120);
        const p = clean(rng, 0.8, 1.3, 3);
        const M = (d * R_L_ATM * (t + 273.15)) / p;
        return numeric("c5-p3", "Molar mass from gas density", "gas density", {
          prompt: `An unknown gas from the flooded shaft has a density of ${d} g/L at ${t} °C and ${p} atm. Determine its molar mass in g/mol.`,
          givens: `d = PM/RT → M = dRT/P · R = 0.08206 L·atm/(mol·K)`,
          answer: M,
          unit: "g/mol",
          sigFigs: 3,
          tiers: [
            "Density of a gas is not constant — it depends on T and P. Rearrange the ideal gas law with M = m/n.",
            `M = dRT/P = (${d} × 0.08206 × ${t + 273.15})/${p}.`,
            `M = ${(d * R_L_ATM * (t + 273.15)).toFixed(3)}/${p} = ${M.toFixed(2)} g/mol. Compare it with the molar masses of likely shaft gases, such as CO₂ (44.01).`,
          ],
          steps: [`T = ${t + 273.15} K`, `M = dRT/P`, `= ${M.toFixed(2)} g/mol`],
          trap: "Molar mass of a gas found this way carries the sig figs of the density, usually three.",
        });
      }),
      tpl("c5-p4", "Collecting a gas over water", "Dalton's law", 3, (rng) => {
        const total = clean(rng, 745, 770, 4);
        const water = rng.pick([17.5, 23.8, 31.8, 42.2]);
        const v = clean(rng, 120, 480, 3);
        const t = rng.int(20, 30);
        const pGas = total - water;
        const n = (pGas / 760) * (v / 1000) / (R_L_ATM * (t + 273.15));
        return numeric("c5-p4", "Collecting a gas over water", "Dalton's law", {
          prompt: `Hydrogen generated in the lab is collected over water at ${t} °C. Total pressure ${total.toFixed(0)} mmHg, gas volume ${v.toFixed(0)} mL, vapour pressure of water at this temperature ${water} mmHg. How many moles of DRY H₂ were collected?`,
          givens: `P_H₂ = P_total − P_H₂O · convert mmHg → atm (÷760) · mL → L (÷1000)`,
          answer: n,
          unit: "mol",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "The collected gas is a MIXTURE of hydrogen and water vapour. Subtract the water's vapour pressure first — Dalton's law.",
            `P_H₂ = ${total.toFixed(0)} − ${water} = ${pGas.toFixed(0)} mmHg = ${(pGas / 760).toFixed(5)} atm. Then n = PV/RT with V = ${(v / 1000).toFixed(3)} L.`,
            `n = (${(pGas / 760).toFixed(5)} × ${(v / 1000).toFixed(3)})/(0.08206 × ${t + 273.15}) = ${n.toExponential(3)} mol.`,
          ],
          steps: [
            `P_H₂ = ${total.toFixed(0)} − ${water} = ${pGas.toFixed(0)} mmHg = ${(pGas / 760).toFixed(5)} atm`,
            `V = ${(v / 1000).toFixed(3)} L, T = ${t + 273.15} K`,
            `n = PV/RT = ${n.toExponential(3)} mol`,
          ],
          trap: "Skipping the water-vapour correction overestimates moles by 2–5 % — exactly the size of a failed yield.",
        });
      }),
      tpl("c5-p5", "Root-mean-square speed & effusion", "kinetic molecular theory", 3, (rng) => {
        const t = rng.int(25, 400);
        const pool = [
          { g: "He", M: 4.003 }, { g: "N₂", M: 28.02 }, { g: "O₂", M: 32.0 }, { g: "CO₂", M: 44.01 },
        ];
        const a = rng.pick(pool);
        const u = Math.sqrt((3 * R_J * (t + 273.15)) / (a.M / 1000));
        return numeric("c5-p5", "Root-mean-square speed & effusion", "kinetic molecular theory", {
          prompt: `Compute the root-mean-square speed of ${a.g} molecules at ${t} °C in m/s.`,
          givens: `u_rms = √(3RT/M) · R = 8.314 J/(mol·K) · M(${a.g}) = ${a.M} g/mol = ${(a.M / 1000).toFixed(5)} kg/mol`,
          answer: u,
          unit: "m/s",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "The joule is kg·m²/s², so the molar mass MUST be in kg/mol for the units to cancel to m/s.",
            `u_rms = √(3 × 8.314 × ${t + 273.15} / ${(a.M / 1000).toFixed(5)}).`,
            `3RT = ${(3 * R_J * (t + 273.15)).toFixed(2)} J/mol → u_rms = √(${(3 * R_J * (t + 273.15) / (a.M / 1000)).toFixed(1)}) = ${u.toFixed(1)} m/s.`,
          ],
          steps: [`T = ${t + 273.15} K`, `M = ${(a.M / 1000).toFixed(5)} kg/mol`, `u_rms = √(3RT/M) = ${u.toFixed(1)} m/s`],
          trap: "Using 4 g/mol instead of 0.004 kg/mol yields 43 m/s instead of 1364 m/s for helium at 298 K.",
        });
      }),
      tpl("c5-p6", "Ideal or real?", "van der Waals", 2, (rng) => {
        void rng;
        return choice("c5-p6", "Ideal or real?", "van der Waals", {
          prompt: "Under which conditions does a real gas deviate MOST from PV = nRT, and for what molecular reason?",
          choices: [
            "High pressure and low temperature: molecules are crowded so their own volume matters (b) and attractions reduce the wall impacts (a)",
            "Low pressure and high temperature: molecules move too fast for the ideal law to apply",
            "High pressure and high temperature: the gas ionises into a plasma",
            "It never deviates — the ideal gas law is exact for all gases",
          ],
          answer: 0,
          tiers: [
            "The ideal law assumes point particles with no attraction. Which condition makes those assumptions break?",
            "Crowding (high P) makes the excluded volume b significant; cold (low T) makes the attraction term a significant because molecules linger near each other.",
            "(P + an²/V²)(V − nb) = nRT: at low T and high P both corrections matter. At high T and low P the gas behaves ideally.",
          ],
          steps: ["ideal assumptions: no volume, no attraction", "high P → volume matters (b)", "low T → attraction matters (a)"],
          trap: "The deviation is largest for big, polarisable molecules (SF₆, Xe) and smallest for He and H₂.",
        });
      }),
      tpl("c5-p7", "Gas stoichiometry at STP", "gas stoichiometry", 3, (rng) => {
        const mass = clean(rng, 5, 40, 3);
        const MMg = MM.Mg;
        const nMg = mass / MMg;
        const nH2 = nMg;
        const vH2 = nH2 * R_L_ATM * 273.15;
        return numeric("c5-p7", "Gas stoichiometry at STP", "gas stoichiometry", {
          prompt: `Magnesium reacts with excess hydrochloric acid: Mg + 2 HCl → MgCl₂ + H₂. What volume of H₂ gas in litres is produced at STP (273.15 K, 1.00 atm) from ${mass} g of Mg?`,
          givens: `M(Mg) = ${MMg.toFixed(2)} g/mol · Mg:H₂ = 1:1 · R = 0.08206 L·atm/(mol·K)`,
          answer: vH2,
          unit: "L",
          sigFigs: 3,
          tiers: [
            "Mass → moles of Mg → mole ratio → moles of H₂ → volume with the ideal gas law. Four steps, no shortcuts.",
            `n(Mg) = ${mass}/${MMg.toFixed(2)}; ratio 1:1 so n(H₂) = n(Mg); V = nRT/P = n × 0.08206 × 273.15 / 1.00.`,
            `n = ${nMg.toFixed(4)} mol → V = ${nMg.toFixed(4)} × 22.414 = ${vH2.toFixed(3)} L (molar volume at STP is 22.41 L/mol).`,
          ],
          steps: [`n(Mg) = ${mass}/${MMg.toFixed(2)} = ${nMg.toFixed(4)} mol`, `n(H₂) = ${nMg.toFixed(4)} mol`, `V = nRT/P = ${vH2.toFixed(3)} L`],
          trap: "22.41 L/mol only applies at STP (0 °C, 1 atm). At 25 °C it is 24.47 L/mol.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Exploding Cylinder",
    mystery:
      "Chemistry in Action: an Order salvage crew left a compressed-gas cylinder in the sun beside a forge. It burst and killed a mule. Vex declares the cylinder was 'cursed by scholars'. Reconstruct the physics: the pressure at forge temperature, whether the cylinder's rating was exceeded, and how to mix a safe breathing charge for the trapped engineers.",
    intro: [
      { s: "bram", t: "The cylinder was rated to 200 atm at 20 °C. It sat at the forge until it was glowing-hot, then it went off like a bomb.", e: "grim" },
      { s: "vex", t: "Cursed metal. Scholars disturbed the phlogiston inside. Melt it down and pay the fine.", e: "smug" },
      { s: "kira", t: "Nothing was cursed. Gay-Lussac: at constant volume, P ∝ T. Compute the pressure at forge temperature and you will find the rating exceeded by itself.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · pressure at forge temperature",
        template: tpl("c5-b1", "Cylinder overpressure", "gas laws", 2, () => {
          const p1 = 180;
          const t1 = 20;
          const t2 = 420;
          const p2 = (p1 * (t2 + 273.15)) / (t1 + 273.15);
          return numeric("c5-b1", "Cylinder overpressure", "gas laws", {
            prompt: `A rigid cylinder contains gas at ${p1} atm and ${t1} °C. It is heated at constant volume to ${t2} °C beside the forge. Compute the final pressure in atm and compare it with the 200 atm rating.`,
            givens: `P₁/T₁ = P₂/T₂ (constant V, n) · T in K`,
            answer: p2,
            unit: "atm",
            sigFigs: 3,
            tiers: [
              "Constant volume and constant moles: pressure is directly proportional to ABSOLUTE temperature.",
              `P₂ = P₁ × T₂/T₁ = ${p1} × ${(t2 + 273.15).toFixed(2)}/${(t1 + 273.15).toFixed(2)}.`,
              `P₂ = ${p1} × ${((t2 + 273.15) / (t1 + 273.15)).toFixed(4)} = ${p2.toFixed(1)} atm — far beyond the 200 atm rating. The cylinder failed by physics, not by curse.`,
            ],
            steps: [`T₁ = ${t1 + 273.15} K, T₂ = ${t2 + 273.15} K`, `P₂ = ${p1} × ${((t2 + 273.15) / (t1 + 273.15)).toFixed(4)} = ${p2.toFixed(1)} atm`, `${p2.toFixed(0)} atm > 200 atm rating → rupture`],
            trap: "A 400 °C rise nearly triples absolute temperature (293 K → 693 K), and pressure with it. 'Just a bit hotter' is a bomb.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · the safe breathing mix",
        template: tpl("c5-b2", "Partial pressures at depth", "Dalton's law", 3, () => {
          const total = 3.2;
          const xO2 = 0.21;
          const ppO2 = total * xO2;
          return numeric("c5-b2", "Partial pressures at depth", "Dalton's law", {
            prompt: `The bell sits at a depth where ambient pressure is ${total} atm. To keep the mole fraction of oxygen at the surface value ${xO2}, what oxygen partial pressure (atm) must the mixer deliver?`,
            givens: `P_i = X_i × P_total`,
            answer: ppO2,
            unit: "atm",
            sigFigs: 3,
            tiers: [
              "Dalton: each component contributes in proportion to its mole fraction. Toxicity depends on PARTIAL pressure, not percentage.",
              `ppO₂ = ${xO2} × ${total} atm.`,
              `ppO₂ = ${ppO2.toFixed(3)} atm — safe (below the ~1.4–1.6 atm CNS-toxicity threshold), which is why air can be breathed at 3.2 atm but not at 8 atm.`,
            ],
            steps: [`ppO₂ = X_O₂ × P_total`, `= ${xO2} × ${total}`, `= ${ppO2.toFixed(3)} atm`],
            trap: "Oxygen toxicity and nitrogen narcosis are partial-pressure effects. Deep divers switch to heliox because He has negligible narcotic effect.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · rebuild the bell gas train",
        puzzle: {
          kind: "sequence",
          brief: "Order the rescue procedure so the three engineers breathe safely and the bell does not implode.",
          steps: [
            "1. Equalise bell pressure to ambient at depth before opening the hatch.",
            "2. Verify ppO₂ is between 0.21 and 1.4 atm using Dalton's law.",
            "3. Scrub CO₂ with soda lime (CO₂ rises fast in a sealed pocket).",
            "4. Begin controlled ascent, bleeding gas so internal and external pressure stay matched.",
            "5. Decompress gradually to avoid dissolved N₂ coming out of solution in the blood.",
          ],
          shuffled: [
            "4. Begin controlled ascent, bleeding gas so internal and external pressure stay matched.",
            "1. Equalise bell pressure to ambient at depth before opening the hatch.",
            "5. Decompress gradually to avoid dissolved N₂ coming out of solution in the blood.",
            "2. Verify ppO₂ is between 0.21 and 1.4 atm using Dalton's law.",
            "3. Scrub CO₂ with soda lime (CO₂ rises fast in a sealed pocket).",
          ],
          trap: "Ascending without bleeding gas turns the bell into the exploding cylinder in reverse — expanding gas bursts the hatch. Henry's law then demands a slow decompression.",
        },
      },
      {
        kind: "problem",
        label: "Stage 4 · how long can they breathe?",
        template: tpl("c5-b3", "Air supply endurance", "gas stoichiometry", 3, () => {
          const vBell = 4500;
          const pBell = 3.2;
          const tK = 288;
          const n = (pBell * vBell) / (R_L_ATM * tK);
          const nO2 = 0.21 * n;
          const perPersonHour = 0.9;
          const hours = nO2 / (3 * perPersonHour);
          return numeric("c5-b3", "Air supply endurance", "gas stoichiometry", {
            prompt: `The bell interior is ${vBell} L of air (mole fraction of O₂ = 0.21) at ${pBell} atm and ${(tK - 273.15).toFixed(0)} °C, holding three engineers. Each consumes ${perPersonHour} mol of O₂ per hour. As an upper limit, how many hours of oxygen does the bell hold?`,
            givens: `n = PV/RT · R = 0.08206 L·atm/(mol·K) · n(O₂) = 0.21·n · total consumption = 3 × ${perPersonHour} mol/h`,
            answer: hours,
            unit: "h",
            sigFigs: 3,
            tiers: [
              "Only part of the gas in the bell is oxygen. Find total moles, take the oxygen share, then divide by what three people use per hour.",
              `n = (${pBell} × ${vBell})/(0.08206 × ${tK}) mol; n(O₂) = 0.21 × n; hours = n(O₂)/(3 × ${perPersonHour}).`,
              `n = ${n.toFixed(1)} mol → n(O₂) = ${nO2.toFixed(1)} mol → hours = ${nO2.toFixed(1)}/${(3 * perPersonHour).toFixed(1)} = ${hours.toFixed(1)} h.`,
            ],
            steps: [`n = PV/RT = ${n.toFixed(1)} mol of gas`, `n(O₂) = 0.21 × ${n.toFixed(1)} = ${nO2.toFixed(1)} mol`, `endurance = ${nO2.toFixed(1)}/${(3 * perPersonHour).toFixed(1)} = ${hours.toFixed(1)} h`],
            trap: "In reality CO₂ buildup, not O₂ depletion, ends the dive — which is why step 3 of the rescue plan is scrubbing.",
          });
        }),
      },
    ],
    outro: [
      { s: "bram", t: "Three engineers, alive, and a written procedure any village can follow. That is better than a blessing.", e: "calm" },
      { s: "vex", t: "You have measured the angry air. You have not tamed it.", e: "angry" },
      { s: "kira", t: "Measurement IS taming. Next we measure heat itself — because the forge that burst that cylinder is about to become a boiler.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Diving Bell & Scuba Gas Mixer. Element badges: He, N, O." },
    ],
    reward: "Diving Bell & Scuba Gas Mixer",
  },
};

/* ──────────────────────── CHAPTER 6 · THERMOCHEMISTRY ───────────────────── */

const ch6: Chapter = {
  id: 6,
  arc: 2,
  title: "Thermochemistry",
  subtitle: "Design the flare and the boiler without destroying the Stone Lab",
  crisis:
    "Winter is coming and the Kingdom needs heat it can carry: a signal flare bright enough to reach the mountain outposts, and a steam boiler that does not become the next exploding cylinder. The bombardier beetle has already shown the trick — two harmless chemicals, mixed on demand, releasing a scalding exothermic burst.",
  invention: {
    name: "Signal Flare & Regulated Steam Boiler",
    icon: "🔥",
    desc: "A two-chamber flare (hydroquinone + peroxide, catalysed) and a boiler with a water-jacket, safety valve and a calibrated heat ledger in kJ.",
  },
  prerequisites: [1, 2, 3, 4, 5],
  elementBadges: ["Ca", "C", "S"],
  sections: [
    "6.1 The nature of energy: kinetic, potential, radiant, thermal; system vs surroundings",
    "6.2 The first law of thermodynamics: ΔE = q + w (sign conventions)",
    "6.3 Enthalpy: ΔH = ΔE + PΔV; exothermic vs endothermic",
    "6.4 Calorimetry: specific heat, heat capacity, coffee-cup vs bomb calorimeters",
    "6.5 Hess's law and the additivity of reaction enthalpies",
    "6.6 Standard enthalpies of formation (ΔHf°) and standard reaction enthalpy",
    "6.7 Heat of solution and dilution",
  ],
  equations: [
    { eq: "ΔE = q + w", name: "First law", note: "q > 0 heat absorbed by system; w > 0 work done ON the system (expansion gives w < 0)." },
    { eq: "w = −PΔV", name: "Pressure–volume work", note: "Expansion against a constant external pressure does work on the surroundings." },
    { eq: "q = m·c·ΔT", name: "Sensible heat", note: "c(water) = 4.184 J/(g·°C) — the highest common liquid, which is why water is the universal coolant." },
    { eq: "q = C·ΔT", name: "Calorimeter heat", note: "C is the heat capacity of the whole apparatus (bomb calorimeters, J/°C)." },
    { eq: "ΔH°rxn = Σ n·ΔHf°(products) − Σ n·ΔHf°(reactants)", name: "Standard reaction enthalpy", note: "Elements in their standard states have ΔHf° = 0." },
    { eq: "ΔH = Σ BE(reactants) − Σ BE(products)", name: "Bond-enthalpy estimate", note: "Breaking costs (+), forming pays (−). Estimates only, because bond enthalpies are gas-phase averages." },
  ],
  vocab: [
    { term: "System / surroundings", def: "The part you study vs everything else; together they form the universe." },
    { term: "Exothermic", def: "ΔH < 0: heat leaves the system, surroundings warm." },
    { term: "Endothermic", def: "ΔH > 0: heat enters the system, surroundings cool." },
    { term: "State function", def: "Depends only on initial and final states (E, H, S, G) — path-independent, which is why Hess's law works." },
    { term: "Standard state", def: "1 atm, 25 °C, most stable form; ΔHf° of any element in its standard state is zero." },
  ],
  traps: [
    "Sign of w: expansion is w < 0 in the ΔE = q + w convention. Compression is w > 0.",
    "q_calorimeter = −q_reaction. The calorimeter gains exactly what the reaction loses.",
    "Reversing an equation flips the sign of ΔH; multiplying the equation multiplies ΔH by the same factor.",
    "Bond enthalpy calculations use REACTANTS minus PRODUCTS (opposite of the ΔHf° formula).",
    "ΔHf° of O₂(g), N₂(g), Fe(s) = 0 — but of O₃(g) or C(diamond) it is NOT zero.",
  ],
  coldOpen: [
    { s: "tala", t: "The mountain outpost needs a signal they can see through snow, and the forge needs steam that will not kill anyone. Both are the same problem: how much heat, released how fast.", e: "think" },
    { s: "bram", t: "I found a beetle that sprays boiling acid from its backside. If a bug can do it, so can I.", e: "calm" },
    { s: "kira", t: "The bombardier beetle mixes hydroquinone and hydrogen peroxide with a catalase enzyme in a chamber with a one-way valve. It is a controlled exothermic reaction with a pressure relief — it is a boiler, Bram!", e: "hype" },
    { s: "bram", t: "WAIT — WHERE does the heat come from? Nothing is burning. There is no flame!", e: "shock" },
    { s: "kira", t: "From the bonds. Products sit lower in potential energy than reactants, and the difference leaves as heat. That is ΔH, and we are going to measure it with a cup, a thermometer and some nerve.", e: "think" },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "The curve explorer's heating-curve mode shows exactly where heat goes: into temperature on the slopes, into breaking order on the plateaus.", e: "think" },
    ],
    sims: [
      { id: "plot", variant: "heating", title: "Heating Curve", why: "Slopes are 1/(m·c); plateaus are ΔH_fus and ΔH_vap — the visual proof that heat and temperature are different things." },
      { id: "reactor", variant: "kinetics", title: "Collision Chamber", why: "See why an exothermic reaction still needs an activation spark before it can release anything." },
    ],
    objectives: [
      { id: SIM_GOALS.plot[0], text: "Move the cursor across the heating curve and read a plateau temperature.", sim: "plot" },
      { id: SIM_GOALS.plot[1], text: "Tag the ΔH_fus plateau and the ΔH_vap plateau and explain why the second is far longer.", sim: "plot" },
      { id: SIM_GOALS.plot[2], text: "Read the boiling plateau value within tolerance to lock the water calibration point.", sim: "plot" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "Build the flare charge on paper first: I want the exact heat released per gram before anyone lights anything in my workshop.", e: "smug" },
    ],
    puzzle: {
      kind: "sequence",
      brief: "Design the calorimetry run that will certify the flare charge. Order the steps of a coffee-cup calorimetry experiment.",
      steps: [
        "1. Weigh the water (or solution) in the cup to get m.",
        "2. Record the initial temperature T₁ of the water.",
        "3. Add the reactant and stir, recording the maximum temperature T₂.",
        "4. Compute q_water = m·c·ΔT with c = 4.184 J/(g·°C).",
        "5. Set q_reaction = −q_water (and divide by moles to get ΔH per mole).",
        "6. Correct for the calorimeter's own heat capacity if it is significant.",
      ],
      shuffled: [
        "5. Set q_reaction = −q_water (and divide by moles to get ΔH per mole).",
        "2. Record the initial temperature T₁ of the water.",
        "6. Correct for the calorimeter's own heat capacity if it is significant.",
        "1. Weigh the water (or solution) in the cup to get m.",
        "4. Compute q_water = m·c·ΔT with c = 4.184 J/(g·°C).",
        "3. Add the reactant and stir, recording the maximum temperature T₂.",
      ],
      trap: "Measuring T₁ AFTER adding the reactant, or forgetting the sign flip in step 5, produces an endothermic flare — which is to say, a cold dud.",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "Heat is phlogiston leaving the body. You cannot measure it, only feel it.", e: "smug" },
      { s: "kira", t: "I measured 4.184 joules per gram per degree this morning with a copper cup and a stolen thermometer. Feelings are not reproducible; numbers are.", e: "hype" },
    ],
    problems: [
      tpl("c6-p1", "Coffee-cup calorimetry", "calorimetry", 2, (rng) => {
        const m = rng.pick([100, 150, 200, 250]);
        const dT = clean(rng, 3, 18, 3);
        const q = m * 4.184 * dT;
        return numeric("c6-p1", "Coffee-cup calorimetry", "calorimetry", {
          prompt: `A reaction in a coffee-cup calorimeter heats ${m} g of water by ${dT} °C. Compute the heat absorbed by the water in kJ, and state the sign of q for the reaction.`,
          givens: `q = m·c·ΔT · c(water) = 4.184 J/(g·°C)`,
          answer: q / 1000,
          unit: "kJ",
          sigFigs: 3,
          tiers: [
            "The water and the reaction are two sides of one ledger: what one gains, the other loses.",
            `q_water = ${m} × 4.184 × ${dT} J. Divide by 1000 for kJ. The reaction's q is the negative of this.`,
            `q_water = ${(q).toFixed(1)} J = ${(q / 1000).toFixed(3)} kJ; q_reaction = −${(q / 1000).toFixed(3)} kJ → exothermic.`,
          ],
          steps: [`q_water = ${m} g × 4.184 J/(g·°C) × ${dT} °C = ${q.toFixed(1)} J`, `= ${(q / 1000).toFixed(3)} kJ`, `q_rxn = −${(q / 1000).toFixed(3)} kJ (exothermic)`],
          trap: "Reporting +kJ for the reaction is the classic sign flip: the water warms BECAUSE the reaction lost energy.",
        });
      }),
      tpl("c6-p2", "First law bookkeeping", "ΔE = q + w", 2, (rng) => {
        const q = rng.pick([-320, -180, 240, 95]);
        const wExp = rng.pick([120, 260, 85]);
        const dE = q - wExp;
        return numeric("c6-p2", "First law bookkeeping", "ΔE = q + w", {
          prompt: `A gas in a cylinder ${q > 0 ? "absorbs" : "releases"} ${Math.abs(q)} kJ of heat while expanding and doing ${wExp} kJ of work on the surroundings. Compute ΔE of the gas in kJ.`,
          givens: `ΔE = q + w · q = ${q > 0 ? "+" : ""}${q} kJ (heat ${q > 0 ? "in" : "out"}) · w = −${wExp} kJ (expansion = work done BY the system)`,
          answer: dE,
          unit: "kJ",
          sigFigs: 3,
          relTol: 0.01,
          tiers: [
            "Two sign rules: heat INTO the system is positive; work done BY the system (expansion) is negative.",
            `ΔE = q + w = ${q} + (−${wExp}).`,
            `ΔE = ${q} − ${wExp} = ${dE} kJ. The gas lost more energy as work than it gained as heat, so its internal energy fell.`,
          ],
          steps: [`q = ${q} kJ`, `w = −PΔV = −${wExp} kJ`, `ΔE = q + w = ${dE} kJ`],
          trap: "In the older ΔE = q − w convention the sign of w flips. Pick one convention and stay in it.",
        });
      }),
      tpl("c6-p3", "Hess's law ladder", "Hess's law", 3, (rng) => {
        void rng;
        const dH1 = -393.5;
        const dH2 = -283.0;
        const target = dH1 - dH2;
        return numeric("c6-p3", "Hess's law ladder", "Hess's law", {
          prompt: "Given (1) C(graphite) + O₂(g) → CO₂(g) ΔH° = −393.5 kJ and (2) CO(g) + ½O₂(g) → CO₂(g) ΔH° = −283.0 kJ, find ΔH° for C(graphite) + ½O₂(g) → CO(g).",
          givens: "Reverse equation (2) and add to equation (1); reversing flips the sign.",
          answer: target,
          unit: "kJ",
          sigFigs: 4,
          relTol: 0.01,
          tiers: [
            "Enthalpy is a state function, so you may add and subtract equations like algebra as long as you treat ΔH the same way.",
            "Keep (1) as written. Reverse (2): CO₂ → CO + ½O₂ with ΔH = +283.0 kJ. Add them and cancel CO₂ and ½O₂.",
            "ΔH = −393.5 + 283.0 = −110.5 kJ — the standard enthalpy of formation of CO(g).",
          ],
          steps: ["(1) C + O₂ → CO₂  ΔH = −393.5 kJ", "(2 reversed) CO₂ → CO + ½O₂  ΔH = +283.0 kJ", "sum: C + ½O₂ → CO  ΔH = −110.5 kJ"],
          trap: "Forgetting to flip the sign when reversing an equation gives −676.5 kJ, an absurdly exothermic nonsense value.",
        });
      }),
      tpl("c6-p4", "Standard enthalpy of reaction", "ΔHf°", 3, (rng) => {
        const cases = [
          {
            eq: "CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(l)",
            prod: -393.5 + 2 * -285.8,
            react: -74.8,
            note: "combustion of methane",
          },
          {
            eq: "2 Al(s) + Fe₂O₃(s) → Al₂O₃(s) + 2 Fe(s)",
            prod: -1675.7,
            react: -824.2,
            note: "thermite",
          },
          {
            eq: "CaCO₃(s) → CaO(s) + CO₂(g)",
            prod: -635.6 + -393.5,
            react: -1206.9,
            note: "lime kiln decomposition",
          },
          {
            eq: "N₂(g) + 3 H₂(g) → 2 NH₃(g)",
            prod: 2 * -45.9,
            react: 0,
            note: "ammonia synthesis",
          },
        ];
        const c = rng.pick(cases);
        const dH = c.prod - c.react;
        return numeric("c6-p4", "Standard enthalpy of reaction", "ΔHf°", {
          prompt: `Using standard enthalpies of formation, compute ΔH° for: ${c.eq} (${c.note}). Report in kJ per mole of reaction as written.`,
          givens: "ΔHf° (kJ/mol): CO₂(g) −393.5 · H₂O(l) −285.8 · CH₄(g) −74.8 · Al₂O₃(s) −1675.7 · Fe₂O₃(s) −824.2 · CaCO₃(s) −1206.9 · CaO(s) −635.6 · NH₃(g) −45.9 · elements in standard state 0",
          answer: dH,
          unit: "kJ",
          sigFigs: 4,
          relTol: 0.02,
          tiers: [
            "Products minus reactants, each multiplied by its coefficient. Elements in their standard states contribute zero.",
            `ΔH° = Σn·ΔHf°(products) − Σn·ΔHf°(reactants). Sum for ${c.eq} with the given table.`,
            `ΔH° = ${c.prod.toFixed(1)} − (${c.react.toFixed(1)}) = ${dH.toFixed(1)} kJ (${dH < 0 ? "exothermic" : "endothermic"}).`,
          ],
          steps: [`Σ products = ${c.prod.toFixed(1)} kJ`, `Σ reactants = ${c.react.toFixed(1)} kJ`, `ΔH° = ${dH.toFixed(1)} kJ`],
          trap: "H₂O(l) and H₂O(g) differ by 44 kJ/mol. Use the state given in the equation.",
        });
      }),
      tpl("c6-p5", "Bomb calorimeter", "heat capacity", 3, (rng) => {
        const cCal = rng.pick([10.2, 12.5, 8.75]);
        const dT = clean(rng, 1.5, 6.5, 3);
        const mass = clean(rng, 0.6, 2.4, 3);
        const q = cCal * dT;
        const perGram = q / mass;
        return numeric("c6-p5", "Bomb calorimeter", "heat capacity", {
          prompt: `Burning ${mass} g of a fuel in a bomb calorimeter (heat capacity ${cCal} kJ/°C) raises the temperature by ${dT} °C. Report the energy released per gram of fuel in kJ/g.`,
          givens: `q_cal = C·ΔT · constant volume → q_v = ΔE`,
          answer: perGram,
          unit: "kJ/g",
          sigFigs: 3,
          tiers: [
            "A bomb calorimeter has a single heat capacity for the whole apparatus — no need to multiply by water mass.",
            `q_cal = ${cCal} × ${dT} kJ. That equals −q_reaction. Then divide by the ${mass} g of fuel.`,
            `q_cal = ${(cCal * dT).toFixed(3)} kJ → per gram = ${(cCal * dT).toFixed(3)}/${mass} = ${perGram.toFixed(3)} kJ/g.`,
          ],
          steps: [`q_cal = CΔT = ${cCal} × ${dT} = ${(cCal * dT).toFixed(3)} kJ`, `q_rxn = −${(cCal * dT).toFixed(3)} kJ`, `per gram = ${perGram.toFixed(3)} kJ/g`],
          trap: "A bomb runs at constant VOLUME, so q_v = ΔE, not ΔH. ΔH = ΔE + Δn_gas·RT.",
        });
      }),
      tpl("c6-p6", "Heat of solution", "solution energetics", 2, (rng) => {
        const mass = rng.pick([150, 200, 250]);
        const dT = clean(rng, 2.5, 9.5, 3);
        const q = mass * 4.184 * dT / 1000;
        const sign = rng.pick(["exothermic", "endothermic"]);
        const opts = rng.shuffled([
          `q_solution = ${q.toFixed(2)} kJ and the process is ${sign === "exothermic" ? "exothermic (temperature rose)" : "endothermic (temperature fell)"}`,
          `q_solution = ${q.toFixed(2)} kJ and the process is ${sign === "exothermic" ? "endothermic" : "exothermic"}`,
          `q_solution = ${(q * 1000).toFixed(0)} J and no heat was exchanged because mass is conserved`,
          `q_solution = −${(q * 4.184).toFixed(2)} kJ because specific heat must be divided`,
        ]);
        return choice("c6-p6", "Heat of solution", "solution energetics", {
          prompt: `Dissolving a salt in ${mass} g of water changes the temperature by ${dT} °C (${sign === "exothermic" ? "it rose" : "it fell"}). Which statement is correct?`,
          choices: opts,
          answer: opts.indexOf(`q_solution = ${q.toFixed(2)} kJ and the process is ${sign === "exothermic" ? "exothermic (temperature rose)" : "endothermic (temperature fell)"}`),
          tiers: [
            "Compute the heat for the WATER, then decide the sign for the dissolving process from the direction of the temperature change.",
            `q = m·c·ΔT = ${mass} × 4.184 × ${dT} J, then ÷1000 for kJ. Temperature rose → the solution gained heat → the dissolution released it.`,
            `q_solution = ${q.toFixed(2)} kJ, process is ${sign === "exothermic" ? "exothermic (ΔH_soln < 0)" : "endothermic (ΔH_soln > 0)"}.`,
          ],
          steps: [`q = ${mass} × 4.184 × ${dT} = ${(mass * 4.184 * dT).toFixed(1)} J`, `= ${q.toFixed(2)} kJ`, `direction of ΔT sets the sign of ΔH_soln`],
          trap: "ΔH_soln = ΔH₁ (separate solute) + ΔH₂ (separate solvent) + ΔH₃ (hydration). Step 3 is always exothermic; whether the total is positive depends on the lattice.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Bombardier Boiler",
    mystery:
      "Chemistry in Action (bombardier beetle): design a portable heat source that releases a known amount of energy on demand and cannot over-pressurise. Certify it by calorimetry, then prove the safety valve's set pressure with gas laws.",
    intro: [
      { s: "bram", t: "The beetle sprays at 100 °C and aims it. I want one the size of a wagon that warms the outpost.", e: "calm" },
      { s: "kira", t: "Then we need three numbers: how much heat per gram, how fast it can be released, and at what pressure the valve must lift. Measure all three or the wagon becomes a crater.", e: "think" },
      { s: "tala", t: "I will hold you to the second number. Fast heat in a sealed vessel is a bomb; slow heat is a stove.", e: "smug" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · certify the fuel",
        template: tpl("c6-b1", "Fuel certification", "calorimetry", 3, () => {
          const cCal = 11.4;
          const dT = 3.86;
          const mass = 1.25;
          const q = (cCal * dT) / mass;
          return numeric("c6-b1", "Fuel certification", "calorimetry", {
            prompt: `A ${mass} g sample of the flare compound is burned in a bomb calorimeter (C = ${cCal} kJ/°C) and the temperature rises ${dT} °C. Report the energy released per gram, in kJ/g, and the sign of ΔE for the reaction.`,
            givens: `q_cal = CΔT · q_rxn = −q_cal · per gram = q_rxn/mass`,
            answer: q,
            unit: "kJ/g",
            sigFigs: 3,
            tiers: [
              "Bomb calorimetry: the apparatus absorbs everything. Compute q_cal, flip the sign for the reaction, divide by mass.",
              `q_cal = ${cCal} × ${dT} kJ = ${(cCal * dT).toFixed(3)} kJ → q_rxn = −${(cCal * dT).toFixed(3)} kJ → per gram = ${(cCal * dT / mass).toFixed(3)} kJ/g released.`,
              `Energy released = ${q.toFixed(2)} kJ/g (ΔE = −${(cCal * dT).toFixed(2)} kJ for the ${mass} g sample).`,
            ],
            steps: [`q_cal = ${cCal} × ${dT} = ${(cCal * dT).toFixed(3)} kJ`, `ΔE = −${(cCal * dT).toFixed(3)} kJ`, `per gram = ${q.toFixed(2)} kJ/g`],
            trap: "Constant volume → this is ΔE, not ΔH. For reactions with Δn_gas ≠ 0 the two differ by Δn·RT.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · the relief valve setting",
        template: tpl("c6-b2", "Safety valve pressure", "gas laws + thermochemistry", 3, () => {
          const n = 1.8;
          const v = 6.0;
          const t = 250;
          const p = (n * R_L_ATM * (t + 273.15)) / v;
          return numeric("c6-b2", "Safety valve pressure", "gas laws + thermochemistry", {
            prompt: `At full burn the boiler holds ${n} mol of steam in ${v.toFixed(1)} L at ${t} °C. Compute the pressure in atm; the safety valve must be set 20 % above this. Report the OPERATING pressure (before the 20 % margin).`,
            givens: `PV = nRT · R = 0.08206 L·atm/(mol·K)`,
            answer: p,
            unit: "atm",
            sigFigs: 3,
            tiers: [
              "Straight ideal gas law — but the temperature must be kelvin, and steam at 250 °C is well above the boiling point at 1 atm.",
              `P = nRT/V = (${n} × 0.08206 × ${t + 273.15})/${v.toFixed(1)}.`,
              `P = ${(n * R_L_ATM * (t + 273.15)).toFixed(2)}/${v.toFixed(1)} = ${p.toFixed(2)} atm → set the valve at ${(p * 1.2).toFixed(2)} atm.`,
            ],
            steps: [`T = ${t + 273.15} K`, `P = nRT/V = ${p.toFixed(2)} atm`, `valve setting = 1.2 × P = ${(p * 1.2).toFixed(2)} atm`],
            trap: "Steam at 250 °C and several atmospheres carries enormous enthalpy — the valve must relieve pressure AND the jacket must absorb heat.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · assemble the flare",
        puzzle: {
          kind: "sequence",
          brief: "Assemble the two-chamber flare so it ignites on demand and never in the pocket.",
          steps: [
            "1. Keep fuel (hydroquinone solution) and oxidiser (H₂O₂) in SEPARATE sealed chambers.",
            "2. Place the catalyst (catalase/peroxidase equivalent) in the mixing chamber only.",
            "3. Provide a one-way exit nozzle so pressure vents as a spray, not a burst.",
            "4. On firing, break the internal seal so the two solutions meet the catalyst.",
            "5. The exothermic oxidation boils the water, ejecting a hot, visible jet.",
          ],
          shuffled: [
            "4. On firing, break the internal seal so the two solutions meet the catalyst.",
            "1. Keep fuel (hydroquinone solution) and oxidiser (H₂O₂) in SEPARATE sealed chambers.",
            "5. The exothermic oxidation boils the water, ejecting a hot, visible jet.",
            "3. Provide a one-way exit nozzle so pressure vents as a spray, not a burst.",
            "2. Place the catalyst (catalase/peroxidase equivalent) in the mixing chamber only.",
          ],
          trap: "Mixing before the seal (or catalyst in the storage chamber) gives you a beetle that fires in its own body — a pocket bomb.",
        },
      },
    ],
    outro: [
      { s: "tala", t: `${"Certified. Energy per gram, valve setting, and a chamber that cannot pre-ignite. The outpost gets heat and the workshop gets to stay standing."}`, e: "calm" },
      { s: "kira", t: "ARC II COMPLETE. We can now measure pressure and heat — which means we can finally ask WHY atoms hold together at all. Bring out the quantum lens.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Signal Flare & Regulated Steam Boiler. Element badges: Ca, C, S. Arc III awaits." },
    ],
    reward: "Signal Flare & Regulated Steam Boiler",
  },
};

void roundSig; void MM;

export const ARC2_CHAPTERS: Chapter[] = [ch5, ch6];
