import type { Chapter } from "./types";
import { SIM_GOALS } from "./types";
import { choice, clean, mm, numeric, tpl, MM } from "./helpers";
import { roundSig } from "@/engine/rng";

/* ═══════════════════════════════════════════════════════════════════════════
   ARC IV — THE INDUSTRIAL ASCENT (Chapters 12–18)
   ═══════════════════════════════════════════════════════════════════════════ */

const R = 8.314;
const R_ATM = 0.08206;
const F = 96485;

/* ──────────── CHAPTER 12 · PHYSICAL PROPERTIES OF SOLUTIONS ─────────────── */

const ch12: Chapter = {
  id: 12,
  arc: 4,
  title: "Physical Properties of Solutions",
  subtitle: "Stop the killer lake, distil antifreeze, mix saline that will not kill",
  crisis:
    "A stratified crater lake has been building dissolved CO₂ under an ice lid for years. If it turns over, the village in the crater dies in its sleep — a limnic eruption. Meanwhile the medics need saline that neither shrinks nor bursts blood cells, and the engine bay needs antifreeze for the mountain winter.",
  invention: {
    name: "Degassing Pipe, Osmotic Saline Rig & Antifreeze Still",
    icon: "🧂",
    desc: "A siphon that lifts CO₂-rich deep water safely to the surface, an isotonic saline mixing bench, and a still calibrated in molality for glycol antifreeze.",
  },
  prerequisites: [11],
  elementBadges: ["Na", "Cl", "C"],
  sections: [
    "12.1 Types of solutions and the solution process (ΔH_soln = ΔH₁ + ΔH₂ + ΔH₃)",
    "12.2 Concentration units: percent by mass, mole fraction, molarity, molality, ppm",
    "12.3 Temperature and pressure effects on solubility; Henry's law",
    "12.4 Colligative properties of nonelectrolytes: vapour-pressure lowering (Raoult), boiling-point elevation, freezing-point depression, osmotic pressure",
    "12.5 Colligative properties of electrolyte solutions; the van 't Hoff factor i and ion pairing",
    "12.6 Colloids and the Tyndall effect",
  ],
  equations: [
    { eq: "m = mol solute / kg solvent", name: "Molality", note: "Temperature-independent, unlike molarity — colligative properties use molality." },
    { eq: "ΔT_b = K_b·m·i", name: "Boiling-point elevation", note: "K_b(water) = 0.512 °C/m." },
    { eq: "ΔT_f = K_f·m·i", name: "Freezing-point depression", note: "K_f(water) = 1.86 °C/m; the basis of antifreeze and of road salt." },
    { eq: "π = MRT", name: "Osmotic pressure", note: "Huge even for dilute solutions: 0.1 M at 298 K gives 2.5 atm." },
    { eq: "P₁ = X₁P₁°", name: "Raoult's law", note: "Vapour-pressure lowering is proportional to the solute's mole fraction." },
    { eq: "C = k_H·P", name: "Henry's law", note: "Gas solubility is proportional to its partial pressure — and the reason a sealed lake can hold lethal CO₂." },
    { eq: "i = measured/expected", name: "van 't Hoff factor", note: "NaCl → i ≈ 2 (ideal), CaCl₂ → 3; real values are slightly lower from ion pairing." },
  ],
  vocab: [
    { term: "Colligative property", def: "Depends only on the NUMBER of solute particles, not their identity." },
    { term: "Hypertonic / hypotonic / isotonic", def: "Higher / lower / equal solute concentration relative to the cell — causing crenation, haemolysis or nothing." },
    { term: "Ion pairing", def: "Partial association of ions in solution, which lowers the observed van 't Hoff factor below the ideal." },
    { term: "Tyndall effect", def: "Scattering of light by colloidal particles — the reason a beam is visible in fog but not in a true solution." },
  ],
  traps: [
    "Molality uses kg of SOLVENT; molarity uses L of SOLUTION. Mixing them up shifts every colligative answer.",
    "Always multiply by the van 't Hoff factor i for electrolytes. Forgetting i halves the effect for NaCl.",
    "Freezing-point DEPRESSION is subtracted from 0 °C; boiling-point ELEVATION is added to 100 °C.",
    "Gas solubility DECREASES with temperature and INCREASES with pressure — opposite behaviours.",
    "Colloids are not solutions: particles 1–1000 nm, never settling, scattering light.",
  ],
  coldOpen: [
    { s: "bram", t: "The crater lake has killed two shepherds. They were found at the water's edge with no marks on them, and the water tastes sharp.", e: "grim" },
    { s: "kira", t: "Sharp means acid, and acid here means dissolved CO₂. That lake is stratified — cold dense water at the bottom, saturated with gas under pressure. If anything turns it over, the gas comes out all at once.", e: "think" },
    { s: "tala", t: "Like opening a bottle.", e: "think" },
    { s: "kira", t: "Exactly like opening a bottle, but the bottle is a kilometre across. Henry's law: the deeper and colder the water, the more gas it can hold. We siphon the bottom layer up slowly and let it fizz in a controlled pipe.", e: "hype" },
    { s: "bram", t: "WAIT — WHY does the water hold the gas at all? It is just sitting there.", e: "shock" },
    { s: "kira", t: "Because pressure at the bottom is higher, and solubility is proportional to that pressure. And the same maths that saves the shepherds tells the medics how much salt to put in a drip so it does not burst a blood cell.", e: "think" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "The osmosis box and the Raoult plot are the same idea twice: particles that cannot escape the liquid change what the liquid does.", e: "think" }],
    sims: [
      { id: "gas", variant: "osmosis", title: "Osmosis Membrane", why: "Solvent flow through a semipermeable membrane with π = MRT read live." },
      { id: "plot", variant: "raoult", title: "Raoult & Colligative Plot", why: "Vapour-pressure lowering and the resulting ΔT_b and ΔT_f as molality rises." },
    ],
    objectives: [
      { id: SIM_GOALS.gas[2], text: "Raise the solute molarity until the osmotic pressure exceeds 1500 kPa and connect it to why IV drips must be isotonic.", sim: "gas" },
      { id: SIM_GOALS.plot[0], text: "Move the crosshair along the Raoult line and read the solution vapour pressure at a chosen mole fraction.", sim: "plot" },
      { id: SIM_GOALS.plot[2], text: "Read ΔT_b from the colligative panel within tolerance.", sim: "plot" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Mix a 0.30 mol/L saline that is isotonic with blood, and an antifreeze that protects to −25 °C. Both are molality arithmetic; both will kill someone if you get them wrong.", e: "grim" }],
    puzzle: {
      kind: "sequence",
      brief: "Prepare an isotonic saline bag and verify it by osmotic pressure.",
      steps: [
        "1. Compute the target osmolarity of blood (~0.30 osmol/L).",
        "2. For NaCl use i ≈ 2, so the required molarity is 0.15 M.",
        "3. Weigh 0.15 mol × 58.44 g/mol = 8.77 g per litre of final solution.",
        "4. Dissolve in LESS than the final volume, then dilute to the mark.",
        "5. Verify with π = iMRT ≈ 2 × 0.15 × 0.08206 × 310 = 7.6 atm.",
        "6. Label with concentration, date and tonicity before it leaves the bench.",
      ],
      shuffled: [
        "5. Verify with π = iMRT ≈ 2 × 0.15 × 0.08206 × 310 = 7.6 atm.",
        "2. For NaCl use i ≈ 2, so the required molarity is 0.15 M.",
        "6. Label with concentration, date and tonicity before it leaves the bench.",
        "1. Compute the target osmolarity of blood (~0.30 osmol/L).",
        "4. Dissolve in LESS than the final volume, then dilute to the mark.",
        "3. Weigh 0.15 mol × 58.44 g/mol = 8.77 g per litre of final solution.",
      ],
      trap: "Forgetting i = 2 for NaCl gives a hypotonic bag that lyses red cells. Adding water to the full litre before dissolving gives a solution more dilute than intended.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "You propose to drain a lake with a pipe. The lake is cursed; pipes cannot drain curses.", e: "smug" }, { s: "kira", t: "The lake is a saturated solution under pressure. A pipe lowers the pressure, and Henry's law does the rest.", e: "hype" }],
    problems: [
      tpl("c12-p1", "Freezing point depression", "colligative properties", 2, (rng) => {
        const m = clean(rng, 0.5, 4.5, 3);
        const i = rng.pick([1, 2, 3]);
        const solute = i === 1 ? "ethylene glycol (nonelectrolyte)" : i === 2 ? "NaCl" : "CaCl₂";
        const dTf = 1.86 * m * i;
        return numeric("c12-p1", "Freezing point depression", "colligative properties", {
          prompt: `An antifreeze mixture is prepared at ${m} m in ${solute}. Compute the freezing point of the solution in °C (K_f for water = 1.86 °C/m; pure water freezes at 0.00 °C).`,
          givens: `ΔT_f = K_f·m·i · i = ${i} for ${solute}`,
          answer: -dTf,
          unit: "°C",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Freezing point depression is proportional to the number of PARTICLES, so electrolytes must be multiplied by the van 't Hoff factor.",
            `ΔT_f = 1.86 × ${m} × ${i} = ${dTf.toFixed(2)} °C; the solution freezes at 0 − ΔT_f.`,
            `T_f = −${dTf.toFixed(2)} °C.`,
          ],
          steps: [`ΔT_f = K_f·m·i = 1.86 × ${m} × ${i}`, `= ${dTf.toFixed(2)} °C`, `T_f = 0 − ${dTf.toFixed(2)} = −${dTf.toFixed(2)} °C`],
          trap: "Forgetting i for CaCl₂ underestimates the protection threefold — and the engine block cracks.",
        });
      }),
      tpl("c12-p2", "Osmotic pressure", "osmotic pressure", 2, (rng) => {
        const M = clean(rng, 0.05, 0.6, 2);
        const T = rng.pick([298, 310, 273]);
        const i = rng.pick([1, 2]);
        const pi = i * M * R_ATM * T;
        return numeric("c12-p2", "Osmotic pressure", "osmotic pressure", {
          prompt: `Compute the osmotic pressure in atm of a ${M} M solution at ${T} K (van 't Hoff factor i = ${i}).`,
          givens: `π = iMRT · R = 0.08206 L·atm/(mol·K)`,
          answer: pi,
          unit: "atm",
          sigFigs: 3,
          tiers: [
            "Osmotic pressure uses MOLARITY (not molality) and the gas constant in L·atm.",
            `π = ${i} × ${M} × 0.08206 × ${T}.`,
            `π = ${pi.toFixed(3)} atm — enough to lift a column of water ${(pi * 10.3).toFixed(1)} m.`,
          ],
          steps: [`π = iMRT`, `= ${i} × ${M} × 0.08206 × ${T}`, `= ${pi.toFixed(3)} atm`],
          trap: "Osmotic pressure is the most sensitive colligative property — that is why it is used to determine the molar mass of proteins.",
        });
      }),
      tpl("c12-p3", "Raoult vapour-pressure lowering", "vapour pressure", 2, (rng) => {
        const xSolute = clean(rng, 0.05, 0.3, 2);
        const p0 = rng.pick([23.76, 31.8, 17.5]);
        const p = (1 - xSolute) * p0;
        return numeric("c12-p3", "Raoult vapour-pressure lowering", "vapour pressure", {
          prompt: `A solution has a solute mole fraction of ${xSolute}. The pure solvent's vapour pressure at this temperature is ${p0} torr. Compute the solution's vapour pressure.`,
          givens: `P = X_solvent · P° · X_solvent = 1 − ${xSolute}`,
          answer: p,
          unit: "torr",
          sigFigs: 3,
          tiers: [
            "Only the SOLVENT molecules at the surface can evaporate; solute particles block some of that surface.",
            `X_solvent = 1 − ${xSolute} = ${(1 - xSolute).toFixed(3)}; then P = X_solvent × ${p0}.`,
            `P = ${(1 - xSolute).toFixed(3)} × ${p0} = ${p.toFixed(3)} torr; lowering = ${(p0 - p).toFixed(3)} torr.`,
          ],
          steps: [`X_solvent = ${(1 - xSolute).toFixed(3)}`, `P = X_solvent P° = ${p.toFixed(3)} torr`],
          trap: "A LOWER vapour pressure means a HIGHER boiling point — the same effect seen from two directions.",
        });
      }),
      tpl("c12-p4", "Henry's law and the killer lake", "gas solubility", 3, (rng) => {
        const kH = clean(rng, 3.0, 4.5, 3);
        const p1 = rng.pick([3.5, 6.0, 8.0]);
        const p2 = rng.pick([0.3, 0.5, 1.0]);
        const c1 = kH * p1;
        const released = c1 - kH * p2;
        return numeric("c12-p4", "Henry's law and the killer lake", "gas solubility", {
          prompt: `Deep lake water holds CO₂ at a partial pressure of ${p1} atm with k_H = ${kH} mol/(L·atm). If that water rises to the surface where p(CO₂) = ${p2} atm, how many mol/L of CO₂ are released as gas?`,
          givens: `C = k_H·P · C_deep = ${kH} × ${p1} · C_surface = ${kH} × ${p2}`,
          answer: released,
          unit: "mol/L",
          sigFigs: 3,
          tiers: [
            "Solubility is proportional to partial pressure. Compute the concentration at depth and at the surface, then subtract.",
            `C_deep = ${kH} × ${p1}; C_surface = ${kH} × ${p2}; released = difference.`,
            `released = ${kH} × (${p1} − ${p2}) = ${released.toFixed(2)} mol/L = ${(released * 22.4).toFixed(1)} L of gas per litre of water at STP — that is the limnic eruption.`,
          ],
          steps: [`C_deep = ${c1.toFixed(2)} mol/L`, `C_surface = ${(kH * p2).toFixed(2)} mol/L`, `released = ${released.toFixed(2)} mol/L`],
          trap: "One litre of lake water can release twenty litres of CO₂. CO₂ is denser than air, so it flows downhill and suffocates — Lake Nyos, 1986, 1700 deaths.",
        });
      }),
      tpl("c12-p5", "Which colligative statement is right?", "conceptual", 1, (rng) => {
        const pool = [
          { q: "Why does spreading salt on ice melt it even when the air is −10 °C?", a: "Salt lowers the freezing point of the surface water film; the solution's freezing point drops below −10 °C, so ice melts and dissolves more salt", wrong: ["Salt reacts exothermically with ice", "Salt raises the temperature of the ice by friction", "Salt increases the vapour pressure of ice"] },
          { q: "Why must IV fluid be isotonic with blood?", a: "A hypotonic solution drives water into red cells by osmosis until they burst; a hypertonic one shrivels them", wrong: ["Because blood is a colloid and colloids cannot be diluted", "Because isotonic solutions have zero vapour pressure", "Because salts cannot cross capillary walls at all"] },
          { q: "A beam of light is visible passing through a flask of milk but not through salt water. Why?", a: "Milk is a colloid: particles 1–1000 nm scatter light (Tyndall effect); dissolved ions are far too small to scatter visible light", wrong: ["Milk is opaque so light cannot pass", "Salt water absorbs all visible light", "The beam is absorbed by fat and re-emitted"] },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.a, ...p.wrong]);
        return choice("c12-p5", "Which colligative statement is right?", "conceptual", {
          prompt: p.q,
          choices: opts,
          answer: opts.indexOf(p.a),
          tiers: [
            "Colligative properties depend on particle COUNT. Ask which answer talks about particle numbers and their effect on a phase equilibrium.",
            "Freezing point, boiling point, vapour pressure and osmotic pressure all shift because solute particles disrupt the solvent's equilibrium.",
            p.a + ".",
          ],
          steps: [p.q, p.a],
          trap: "Every colligative effect is the same phenomenon viewed through a different phase boundary.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Lake That Breathes Out",
    mystery: "Chemistry in Action (Lake Nyos): quantify the dissolved CO₂ in the deep water, design the degassing siphon, and mix the rescue medics' isotonic saline — all with the same particle-counting arithmetic.",
    intro: [
      { s: "tala", t: "The shepherds' dogs died first, then the shepherds, all in low ground around the crater. No wounds. That is a gas, and it is heavier than air.", e: "grim" },
      { s: "kira", t: "CO₂ from the deep layer. We need three numbers: how much is dissolved, how fast it can be released safely, and what the medics must mix for anyone already affected.", e: "think" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · how much gas is down there?",
        template: tpl("c12-b1", "Dissolved CO₂ inventory", "Henry's law", 3, () => {
          const kH = 3.4e-2;
          const p = 8.0;
          const vol = 1.0e6;
          const moles = kH * p * vol;
          return numeric("c12-b1", "Dissolved CO₂ inventory", "Henry's law", {
            prompt: `The deep layer holds ${vol.toExponential(0)} L of water saturated with CO₂ at ${p} atm (k_H = ${kH} mol/(L·atm)). Compute the moles of dissolved CO₂ in that layer (enter in units of 10⁴ mol).`,
            givens: `n = k_H·P·V`,
            answer: moles / 1e4,
            unit: "×10⁴ mol",
            sigFigs: 2,
            relTol: 0.03,
            tiers: [
              "Henry's law gives concentration; multiply by the water volume to get moles.",
              `C = ${kH} × ${p} = ${(kH * p).toFixed(3)} mol/L → n = C × ${vol.toExponential(0)} L.`,
              `n = ${(kH * p * vol).toExponential(3)} mol = ${(moles / 1e4).toFixed(1)} × 10⁴ mol ≈ ${((kH * p * vol) * 44.01 / 1000).toFixed(0)} tonnes of CO₂.`,
            ],
            steps: [`C = ${(kH * p).toFixed(3)} mol/L`, `n = ${vol.toExponential(0)} × C = ${moles.toExponential(3)} mol`],
            trap: "That is enough gas to blanket the crater floor several metres deep — the mechanism of a limnic eruption.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 2 · the degassing siphon",
        puzzle: {
          kind: "sequence",
          brief: "Build a controlled degassing pipe so the lake releases its gas slowly instead of all at once.",
          steps: [
            "1. Sink a pipe to the deep layer and prime it so water rises by itself.",
            "2. As water rises, pressure falls and CO₂ comes out of solution (Henry).",
            "3. The bubbles make the column buoyant, so it self-siphons — the fountain effect.",
            "4. Control the flow with a valve so the release rate stays below the wind's dispersal rate.",
            "5. Monitor surface CO₂ with a flame lamp and a chemical sensor downstream.",
            "6. Continue until deep-water concentration falls below the safety threshold.",
          ],
          shuffled: [
            "4. Control the flow with a valve so the release rate stays below the wind's dispersal rate.",
            "1. Sink a pipe to the deep layer and prime it so water rises by itself.",
            "6. Continue until deep-water concentration falls below the safety threshold.",
            "3. The bubbles make the column buoyant, so it self-siphons — the fountain effect.",
            "5. Monitor surface CO₂ with a flame lamp and a chemical sensor downstream.",
            "2. As water rises, pressure falls and CO₂ comes out of solution (Henry).",
          ],
          trap: "Uncontrolled, the fountain effect entrains neighbouring water and triggers a full overturn — the siphon must be throttled (step 4).",
        },
      },
      {
        kind: "problem",
        label: "Stage 3 · isotonic saline for the survivors",
        template: tpl("c12-b2", "Isotonic saline", "osmotic pressure", 2, () => {
          const M = 0.154;
          const T = 310;
          const pi = 2 * M * R_ATM * T;
          return numeric("c12-b2", "Isotonic saline", "osmotic pressure", {
            prompt: `Medical saline is 0.154 M NaCl (i ≈ 2). Compute its osmotic pressure at body temperature ${T} K in atm, and confirm it matches blood (~7.6 atm).`,
            givens: `π = iMRT · R = 0.08206 L·atm/(mol·K)`,
            answer: pi,
            unit: "atm",
            sigFigs: 3,
            tiers: [
              "Count particles: NaCl gives two ions, so i = 2.",
              `π = 2 × 0.154 × 0.08206 × ${T}.`,
              `π = ${pi.toFixed(2)} atm ≈ blood plasma — isotonic, safe to infuse.`,
            ],
            steps: [`π = iMRT = 2 × 0.154 × 0.08206 × ${T}`, `= ${pi.toFixed(2)} atm`],
            trap: "0.9 % w/v NaCl is the same solution expressed differently — 9 g/L ÷ 58.44 g/mol = 0.154 M.",
          });
        }),
      },
    ],
    outro: [
      { s: "bram", t: "The fountain has been running three days and the dogs are sleeping near the water again. That is how I know it worked.", e: "calm" },
      { s: "kira", t: "Particle counting. That is all a colligative property is — and it just saved a crater.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Degassing Pipe, Osmotic Saline Rig & Antifreeze Still. Element badges: Na, Cl, C." },
    ],
    reward: "Degassing Pipe, Osmotic Saline Rig & Antifreeze Still",
  },
};

/* ─────────────────── CHAPTER 13 · CHEMICAL KINETICS ─────────────────────── */

const ch13: Chapter = {
  id: 13,
  arc: 4,
  title: "Chemical Kinetics",
  subtitle: "Date the relic, dose the medicine, tune the catalyst reactor",
  crisis:
    "A salvaged painting is claimed to be pre-Equilibrium and therefore priceless — or a fresh forgery worth nothing. Radiocarbon dating settles it. At the same time the medics need a dosing schedule that keeps a drug inside its therapeutic window, and the ammonia reactor needs a catalyst that works at 400 °C instead of 900 °C.",
  invention: {
    name: "Radiocarbon Dating Bench, Dosing Clock & Catalytic Reactor",
    icon: "⏳",
    desc: "A shielded counter for ¹⁴C activity, a pharmacokinetic dosing wheel, and a packed-bed reactor with an iron catalyst for ammonia.",
  },
  prerequisites: [12],
  elementBadges: ["C", "Fe", "Pt"],
  sections: [
    "13.1 Reaction rate and its expression in terms of reactants and products (with stoichiometric factors)",
    "13.2 Rate laws determined from initial-rate experiments; reaction order",
    "13.3 Units of the rate constant k for zero, first and second order",
    "13.4 Integrated rate laws and half-lives; linear plots that identify order",
    "13.5 Collision theory, activation energy and the Arrhenius equation",
    "13.6 Reaction mechanisms, intermediates, rate-determining step and pre-equilibrium",
    "13.7 Catalysis: homogeneous, heterogeneous and enzymatic",
  ],
  equations: [
    { eq: "rate = k[A]^x[B]^y", name: "Rate law", note: "Orders x, y come from EXPERIMENT, never from the coefficients (unless the step is elementary)." },
    { eq: "ln[A] = ln[A]₀ − kt", name: "First-order integrated law", note: "A plot of ln[A] vs t is linear; t½ = 0.693/k, independent of concentration." },
    { eq: "1/[A] = 1/[A]₀ + kt", name: "Second-order integrated law", note: "Linear 1/[A] vs t; t½ = 1/(k[A]₀)." },
    { eq: "[A] = [A]₀ − kt", name: "Zero-order integrated law", note: "Linear [A] vs t; t½ = [A]₀/2k." },
    { eq: "k = A·e^(−Ea/RT)", name: "Arrhenius equation", note: "ln k = ln A − Ea/(RT); two-point form gives Ea from two k values." },
    { eq: "ln(k₂/k₁) = (Ea/R)(1/T₁ − 1/T₂)", name: "Two-point Arrhenius", note: "The workhorse for activation energy." },
    { eq: "t = (t½/0.693)·ln(N₀/N)", name: "Radiometric age", note: "For ¹⁴C t½ = 5730 a." },
  ],
  vocab: [
    { term: "Reaction order", def: "The exponent of a concentration in the rate law; the overall order is their sum." },
    { term: "Rate-determining step", def: "The slowest elementary step; it alone sets the observed rate law." },
    { term: "Intermediate", def: "Produced then consumed inside the mechanism; never appears in the overall equation." },
    { term: "Catalyst", def: "Lowers Ea by providing an alternative pathway; is regenerated; changes rate, NOT ΔH or K." },
    { term: "Activation energy", def: "The minimum energy a correctly oriented collision needs to reach the transition state." },
  ],
  traps: [
    "Rate law orders are experimental. Coefficients give orders only for elementary steps.",
    "k's units change with order: s⁻¹ (1st), M⁻¹s⁻¹ (2nd), M·s⁻¹ (0th).",
    "A catalyst speeds up BOTH forward and reverse rates equally — it cannot shift an equilibrium.",
    "For first-order decay, the half-life is constant; for second order it grows as concentration falls.",
    "In radiocarbon dating, the ratio measured is ¹⁴C/¹²C, and contamination with modern carbon makes a fake look young.",
  ],
  coldOpen: [
    { s: "tala", t: "A trader says this painting is two hundred years old and worth a season's harvest. Another says it was painted last spring. One of them is lying and both can produce paperwork.", e: "think" },
    { s: "kira", t: "Then we ask the canvas. Every living thing takes in ¹⁴C until it dies, and after that the clock only runs one way. First-order kinetics: t½ = 5730 years.", e: "hype" },
    { s: "bram", t: "WAIT — WHY does the clock run at a constant speed? Should not the atoms run out faster when there are more of them?", e: "shock" },
    { s: "kira", t: "They DO decay faster in absolute numbers when there are more — but the FRACTION lost per year never changes. That is what first-order means, and it is why a half-life is a constant.", e: "think" },
    { s: "tala", t: "And the medicine? My patient needs a dose every so often, and 'so often' has to be a number.", e: "grim" },
    { s: "kira", t: "Same equation. The body clears drugs by first-order kinetics; we compute the interval from the half-life and the therapeutic window.", e: "hype" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "The collision chamber shows energy and orientation both mattering; the Arrhenius plot shows how to extract Ea from a straight line.", e: "think" }],
    sims: [
      { id: "reactor", variant: "kinetics", title: "Collision Chamber", why: "Activation-energy hurdle, orientation factor and a catalyst tunnel that lowers Ea without changing ΔH." },
      { id: "plot", variant: "arrhenius", title: "Arrhenius Plot", why: "ln k vs 1/T with slope −Ea/R, and the catalyst's shallower barrier overlaid." },
      { id: "plot", variant: "ratelaws", title: "Integrated Rate Law Plots", why: "[A], ln[A] and 1/[A] versus time on one screen — whichever is straight names the order." },
    ],
    objectives: [
      { id: SIM_GOALS.reactor[0], text: "Raise the temperature until collisions start succeeding and connect the success rate to e^(−Ea/RT).", sim: "reactor" },
      { id: SIM_GOALS.reactor[1], text: "Insert the catalyst and watch the hurdle drop while ΔH stays fixed.", sim: "reactor" },
      { id: SIM_GOALS.plot[2], text: "Read Ea off the Arrhenius slope within tolerance.", sim: "plot" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Design the reactor run order: I want the rate law established by experiment before anyone buys a catalyst.", e: "smug" }],
    puzzle: {
      kind: "sequence",
      brief: "Determine a rate law experimentally and then choose a catalyst.",
      steps: [
        "1. Run several experiments measuring INITIAL rates at different starting concentrations.",
        "2. Vary one reactant at a time while holding the others constant.",
        "3. Take ratios of rates to extract each order (e.g. rate doubles when [A] doubles → first order).",
        "4. Compute k from any run and check its units match the overall order.",
        "5. Measure k at two or more temperatures to obtain Ea from the Arrhenius plot.",
        "6. Only then screen catalysts — by the drop in Ea, not by a change in yield.",
      ],
      shuffled: [
        "5. Measure k at two or more temperatures to obtain Ea from the Arrhenius plot.",
        "1. Run several experiments measuring INITIAL rates at different starting concentrations.",
        "3. Take ratios of rates to extract each order (e.g. rate doubles when [A] doubles → first order).",
        "6. Only then screen catalysts — by the drop in Ea, not by a change in yield.",
        "2. Vary one reactant at a time while holding the others constant.",
        "4. Compute k from any run and check its units match the overall order.",
      ],
      trap: "Initial rates only. As the reaction proceeds, concentrations change and the reverse reaction starts, so late-time rates lie about the order.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "You claim to know the age of a painting by counting invisible atoms.", e: "smug" }, { s: "kira", t: "I claim to know it by measuring a decay rate that has never once been observed to vary. Which of us is making the mystical claim?", e: "hype" }],
    problems: [
      tpl("c13-p1", "Half-life and rate constant", "first-order kinetics", 2, (rng) => {
        const t12 = clean(rng, 2, 90, 3);
        const k = Math.LN2 / t12;
        return numeric("c13-p1", "Half-life and rate constant", "first-order kinetics", {
          prompt: `A drug is cleared from the bloodstream by first-order kinetics with a half-life of ${t12} h. Compute the rate constant k in h⁻¹.`,
          givens: `t½ = 0.693/k → k = 0.693/t½`,
          answer: k,
          unit: "h⁻¹",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "For first-order reactions the half-life and the rate constant are locked together by ln 2.",
            `k = 0.693/${t12}.`,
            `k = ${k.toFixed(4)} h⁻¹ (units of a first-order k are always time⁻¹).`,
          ],
          steps: [`k = ln 2/t½ = 0.693/${t12}`, `= ${k.toFixed(4)} h⁻¹`],
          trap: "A zero-order half-life depends on concentration; only first order gives a constant half-life.",
        });
      }),
      tpl("c13-p2", "Radiocarbon age of the painting", "radioactive decay kinetics", 3, (rng) => {
        const frac = rng.pick([0.98, 0.95, 0.88, 0.76, 0.62]);
        const t = (5730 / Math.LN2) * Math.log(1 / frac);
        return numeric("c13-p2", "Radiocarbon age of the painting", "radioactive decay kinetics", {
          prompt: `The canvas fibre shows ${(frac * 100).toFixed(0)} % of the ¹⁴C/¹²C ratio of a living plant. Using t½ = 5730 a, compute the age of the canvas in years.`,
          givens: `N/N₀ = ${frac} · t = (t½/0.693)·ln(N₀/N)`,
          answer: t,
          unit: "years",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "First-order decay: ln(N₀/N) = kt with k = 0.693/t½. Solve for t.",
            `k = 0.693/5730 = 1.209e-4 a⁻¹; t = ln(1/${frac})/k.`,
            `ln(1/${frac}) = ${Math.log(1 / frac).toFixed(4)} → t = ${Math.log(1 / frac).toFixed(4)}/1.209e-4 = ${t.toFixed(0)} years.`,
          ],
          steps: [`k = 0.693/5730 = 1.209e-4 a⁻¹`, `t = ln(N₀/N)/k = ln(1/${frac})/1.209e-4`, `= ${t.toFixed(0)} a`],
          trap: "Below ~50 000 years the method works; below ~300 years bomb-pulse carbon and contamination dominate, which is exactly how forgers get caught.",
        });
      }),
      tpl("c13-p3", "Arrhenius activation energy", "Arrhenius equation", 3, (rng) => {
        const t1 = rng.pick([300, 310, 298]);
        const t2 = t1 + rng.pick([10, 20, 25]);
        const ratio = rng.pick([2.0, 2.6, 3.4, 4.1]);
        const Ea = (R * Math.log(ratio)) / (1 / t1 - 1 / t2) / 1000;
        return numeric("c13-p3", "Arrhenius activation energy", "Arrhenius equation", {
          prompt: `A reaction's rate constant increases by a factor of ${ratio} when the temperature rises from ${t1} K to ${t2} K. Compute the activation energy in kJ/mol.`,
          givens: `ln(k₂/k₁) = (Ea/R)(1/T₁ − 1/T₂) · R = 8.314 J/(mol·K)`,
          answer: Ea,
          unit: "kJ/mol",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Take the two-point Arrhenius form and solve for Ea. Note the SUBTRACTION ORDER: 1/T₁ − 1/T₂ (positive because T₂ > T₁).",
            `Ea = R·ln(${ratio})/(1/${t1} − 1/${t2}), then divide by 1000 for kJ/mol.`,
            `1/${t1} − 1/${t2} = ${(1 / t1 - 1 / t2).toExponential(3)} K⁻¹ → Ea = ${(R * Math.log(ratio)).toFixed(3)}/${(1 / t1 - 1 / t2).toExponential(3)} = ${(Ea * 1000).toFixed(0)} J/mol = ${Ea.toFixed(1)} kJ/mol.`,
          ],
          steps: [`ln(${ratio}) = ${Math.log(ratio).toFixed(4)}`, `1/T₁ − 1/T₂ = ${(1 / t1 - 1 / t2).toExponential(3)}`, `Ea = ${(Ea * 1000).toFixed(0)} J/mol = ${Ea.toFixed(1)} kJ/mol`],
          trap: "A rule of thumb: near room temperature, a 10 K rise roughly doubles the rate — which implies Ea ≈ 50 kJ/mol.",
        });
      }),
      tpl("c13-p4", "Determining order from initial rates", "rate laws", 2, (rng) => {
        const sets = [
          { d: "Doubling [A] doubles the rate; doubling [B] has no effect", oa: 1, ob: 0, total: 1 },
          { d: "Doubling [A] quadruples the rate; doubling [B] doubles the rate", oa: 2, ob: 1, total: 3 },
          { d: "Doubling [A] doubles the rate; doubling [B] doubles the rate", oa: 1, ob: 1, total: 2 },
          { d: "Doubling [A] has no effect; doubling [B] quadruples the rate", oa: 0, ob: 2, total: 2 },
        ];
        const p = rng.pick(sets);
        return numeric("c13-p4", "Determining order from initial rates", "rate laws", {
          prompt: `Initial-rate data: ${p.d}. What is the OVERALL reaction order? (Also state the units of k in your working.)`,
          givens: "rate = k[A]^x[B]^y · overall order = x + y",
          answer: p.total,
          sigFigs: 2,
          relTol: 0.001,
          tiers: [
            "Compare runs where only one concentration changed. A doubling that doubles the rate means first order in that species; no change means zero order; a quadrupling means second order.",
            `${p.d} → x = ${p.oa}, y = ${p.ob}. Overall = x + y.`,
            `Overall order = ${p.total}; units of k = M^(1−${p.total})·s⁻¹${p.total === 1 ? " = s⁻¹" : p.total === 2 ? " = M⁻¹s⁻¹" : p.total === 3 ? " = M⁻²s⁻¹" : ""}.`,
          ],
          steps: [p.d, `order in A = ${p.oa}, order in B = ${p.ob}`, `overall = ${p.total}`],
          trap: "Zero order means the rate does not depend on that species — usually because a catalyst surface is saturated.",
        });
      }),
      tpl("c13-p5", "Mechanisms and the rate-determining step", "mechanisms", 2, (rng) => {
        const pool = [
          {
            q: "A proposed mechanism is: (1) NO₂ + F₂ → NO₂F + F  [slow]  (2) F + NO₂ → NO₂F  [fast]. What is the rate law and what is the intermediate?",
            a: "rate = k[NO₂][F₂]; F is the intermediate",
            why: "The slow step's molecularity gives the rate law directly; F is produced then consumed and never appears in the overall equation 2NO₂ + F₂ → 2NO₂F.",
          },
          {
            q: "Mechanism: (1) A ⇌ B  [fast equilibrium, K]  (2) B + C → D  [slow]. What is the rate law?",
            a: "rate = k₂K[A][C] — first order in A and C, with the pre-equilibrium constant folded into the observed k",
            why: "Substitute [B] = K[A] from the fast pre-equilibrium into the slow step's rate expression.",
          },
          {
            q: "A catalyst is added to a reaction at equilibrium. What happens to K and to the time to reach equilibrium?",
            a: "K is unchanged; equilibrium is reached faster because both forward and reverse rates increase equally",
            why: "A catalyst lowers Ea for both directions by the same amount, so the ratio k_f/k_r = K is unaffected.",
          },
        ];
        const p = rng.pick(pool);
        const wrongs = [
          "rate = k[D]; D is the intermediate",
          "rate = k[A]²[B]; the catalyst raises K by lowering ΔH",
          "rate = k[B][C]²; B is a catalyst and K doubles",
        ];
        const opts = rng.shuffled([p.a, ...wrongs]);
        return choice("c13-p5", "Mechanisms and the rate-determining step", "mechanisms", {
          prompt: p.q,
          choices: opts,
          answer: opts.indexOf(p.a),
          tiers: [
            "The rate law of a mechanism comes from the SLOW step, with any intermediate replaced using the fast steps.",
            "Intermediates are produced and consumed; catalysts are consumed and regenerated. Neither appears in the overall equation.",
            p.why + " Answer: " + p.a,
          ],
          steps: [p.q, p.why, p.a],
          trap: "A species that appears in the rate law but not the overall equation is a catalyst or comes from a pre-equilibrium — not a mistake.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Forgery and the Fever",
    mystery: "Chemical Mystery (art forgery): a 'pre-Equilibrium' canvas is dated by ¹⁴C, while the same first-order mathematics sets a child's dosing schedule. Two lives settled by one integrated rate law.",
    intro: [
      { s: "vex", t: "That canvas is a temple relic. Its age is a matter of faith, and faith is not measured.", e: "smug" },
      { s: "kira", t: "Faith is not. Canvas fibre is. And right now a child needs a dose every N hours, where N is also not a matter of faith.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · date the canvas",
        template: tpl("c13-b1", "Canvas dating", "radiocarbon kinetics", 3, () => {
          const frac = 0.995;
          const t = (5730 / Math.LN2) * Math.log(1 / frac);
          return numeric("c13-b1", "Canvas dating", "radiocarbon kinetics", {
            prompt: `The canvas fibre retains ${(frac * 100).toFixed(1)} % of modern ¹⁴C. Compute its apparent radiocarbon age in years.`,
            givens: `t = (5730/0.693)·ln(1/${frac})`,
            answer: t,
            unit: "years",
            sigFigs: 2,
            relTol: 0.08,
            tiers: [
              "A percentage this close to modern means an age of decades, not centuries.",
              `k = 1.209e-4 a⁻¹; t = ln(1/0.995)/k.`,
              `t = ${Math.log(1 / frac).toFixed(5)}/1.209e-4 = ${t.toFixed(0)} years — the canvas is modern. The 'temple relic' was woven this decade.`,
            ],
            steps: [`ln(1/0.995) = ${Math.log(1 / frac).toFixed(5)}`, `t = ${t.toFixed(0)} a`, "→ modern forgery (allowing for the bomb-pulse caveat)"],
            trap: "Post-1950 material has ELEVATED ¹⁴C from atmospheric nuclear testing, so a value above modern is a signature of the atomic era — an even sharper forgery test.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · the dosing interval",
        template: tpl("c13-b2", "Dosing clock", "first-order clearance", 3, () => {
          const k = 0.231;
          const t12 = Math.LN2 / k;
          const fracLeft = Math.exp(-k * t12);
          return numeric("c13-b2", "Dosing clock", "first-order clearance", {
            prompt: `A medicine is cleared with k = ${k} h⁻¹. The dose must be repeated when only half remains. Compute the dosing interval in hours, and the fraction remaining after that interval (as a decimal).`,
            givens: `t½ = 0.693/k`,
            answer: t12,
            unit: "h",
            sigFigs: 3,
            tiers: [
              "Repeating 'when half remains' is by definition one half-life.",
              `t½ = 0.693/${k} = ${(Math.LN2 / k).toFixed(2)} h; fraction remaining = e^(−k·t½) = 0.5.`,
              `Interval = ${t12.toFixed(2)} h (≈ 3 h) with ${fracLeft.toFixed(2)} of the dose remaining — the standard 5-half-lives-to-steady-state rule then applies.`,
            ],
            steps: [`t½ = 0.693/${k} = ${t12.toFixed(2)} h`, `fraction left = e^(−${k}×${t12.toFixed(2)}) = ${fracLeft.toFixed(2)}`],
            trap: "Steady state is reached after about 5 half-lives regardless of dose size — a fact every medic must know.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · tune the catalytic reactor",
        puzzle: {
          kind: "sequence",
          brief: "Bring the ammonia reactor from 900 °C to 400 °C with a catalyst, without changing the equilibrium yield.",
          steps: [
            "1. Measure the uncatalysed Ea from a two-temperature Arrhenius run.",
            "2. Screen candidate catalysts (Fe with K₂O/Al₂O₃ promoters) at fixed T.",
            "3. Confirm the catalyst lowers Ea but leaves ΔH and K unchanged.",
            "4. Choose the operating temperature that gives an acceptable RATE.",
            "5. Re-check the equilibrium yield at that temperature (lower T favours the exothermic forward reaction).",
            "6. Run at high pressure to push the equilibrium toward fewer gas moles.",
          ],
          shuffled: [
            "5. Re-check the equilibrium yield at that temperature (lower T favours the exothermic forward reaction).",
            "1. Measure the uncatalysed Ea from a two-temperature Arrhenius run.",
            "6. Run at high pressure to push the equilibrium toward fewer gas moles.",
            "3. Confirm the catalyst lowers Ea but leaves ΔH and K unchanged.",
            "2. Screen candidate catalysts (Fe with K₂O/Al₂O₃ promoters) at fixed T.",
            "4. Choose the operating temperature that gives an acceptable RATE.",
          ],
          trap: "A catalyst buys speed, never yield. Haber's real compromise is 400–500 °C at 200 atm with an iron catalyst — rate from the catalyst, yield from the temperature and pressure.",
        },
      },
    ],
    outro: [
      { s: "tala", t: "The canvas is modern, the trader is in the stocks, and the child gets a dose every three hours instead of every three guesses.", e: "calm" },
      { s: "kira", t: "One integrated rate law, two problems solved. Next: equilibrium — because a reactor that never finishes is more useful than one that never starts.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Radiocarbon Dating Bench, Dosing Clock & Catalytic Reactor. Element badges: C, Fe, Pt." },
    ],
    reward: "Radiocarbon Dating Bench, Dosing Clock & Catalytic Reactor",
  },
};

/* ─────────────────── CHAPTER 14 · CHEMICAL EQUILIBRIUM ──────────────────── */

const ch14: Chapter = {
  id: 14,
  arc: 4,
  title: "Chemical Equilibrium",
  subtitle: "Build the Haber–Bosch tower and solve the high-altitude oxygen crisis",
  crisis:
    "Famine is nine weeks away unless the ammonia tower runs. Ammonia synthesis is exothermic and mole-reducing, so the conditions that make it FAST are the conditions that make it SLOW, and the conditions that make it complete are the ones the furnace cannot hold. Separately, a survey team at 5000 m is losing consciousness because haemoglobin cannot load oxygen at low partial pressure.",
  invention: {
    name: "Haber–Bosch Ammonia Tower & Pressure-Acute Clinic",
    icon: "🏭",
    desc: "A 200 atm catalytic converter with heat exchange and recycle, plus a hyperbaric oxygen protocol derived from the haemoglobin equilibrium.",
  },
  prerequisites: [13],
  elementBadges: ["N", "H", "Fe"],
  sections: [
    "14.1 The concept of dynamic equilibrium and the equilibrium constant",
    "14.2 Kc and Kp and their relationship Kp = Kc(RT)^Δn",
    "14.3 Reaction quotient Q and predicting the direction of shift",
    "14.4 Heterogeneous equilibria: pure solids and liquids are omitted",
    "14.5 Solving equilibrium problems with ICE tables and the small-x approximation",
    "14.6 The kinetic link: K = k_f/k_r",
    "14.7 Le Châtelier's principle: concentration, pressure/volume, temperature and inert gas",
  ],
  equations: [
    { eq: "Kc = [C]^c[D]^d/([A]^a[B]^b)", name: "Equilibrium constant", note: "Products over reactants, each raised to its coefficient; pure solids and liquids omitted." },
    { eq: "Kp = Kc(RT)^Δn", name: "Kp from Kc", note: "Δn = moles of gaseous products − moles of gaseous reactants. R = 0.08206, T in K." },
    { eq: "Q vs K", name: "Direction of shift", note: "Q < K → forward; Q > K → reverse; Q = K → at equilibrium." },
    { eq: "K = k_f/k_r", name: "Kinetics–equilibrium link", note: "Explains why a catalyst cannot change K." },
    { eq: "ln(K₂/K₁) = −(ΔH/R)(1/T₂ − 1/T₁)", name: "van 't Hoff equation", note: "For an exothermic reaction, raising T lowers K." },
  ],
  vocab: [
    { term: "Dynamic equilibrium", def: "Forward and reverse rates are equal; concentrations constant, reactions ongoing." },
    { term: "Reaction quotient Q", def: "The K expression evaluated at any moment, not only at equilibrium." },
    { term: "ICE table", def: "Initial, Change, Equilibrium — the standard bookkeeping for equilibrium concentrations." },
    { term: "Small-x approximation", def: "When K is very small, x ≪ initial concentration, so (C₀ − x) ≈ C₀; validate by checking x < 5 % of C₀." },
    { term: "Le Châtelier's principle", def: "A system at equilibrium shifts to partially counteract an imposed stress." },
  ],
  traps: [
    "K has no units in thermodynamic form (activities), and it is temperature-dependent ONLY — concentration and pressure changes move Q, not K.",
    "Adding an inert gas at CONSTANT VOLUME changes total pressure but no concentrations, so no shift occurs.",
    "Halving the volume doubles every concentration: the side with FEWER gas moles wins.",
    "Pure solids and liquids never enter the K expression — but their amounts must be nonzero for equilibrium to exist.",
    "For an exothermic reaction, heating DECREASES K. Many students predict the opposite.",
  ],
  coldOpen: [
    { s: "bram", t: "The tower has been running for a week and the ammonia gauge has not moved. Is it broken?", e: "grim" },
    { s: "kira", t: "It is not broken, it is BALANCED. The forward and reverse rates have met, and that meeting is the wall we have to push.", e: "think" },
    { s: "tala", t: "So we make it hotter to go faster?", e: "think" },
    { s: "kira", t: "Faster, yes — and with a WORSE yield, because the reaction is exothermic and heat is a product. This is the central compromise of industrial chemistry: rate wants heat, yield wants cold, and the catalyst is what lets us have both.", e: "hype" },
    { s: "bram", t: "WAIT — WHY does adding heat push it backwards? Heat is not a chemical!", e: "shock" },
    { s: "kira", t: "Treat it as one. N₂ + 3H₂ ⇌ 2NH₃ + 92 kJ. Adding heat is adding a product, and the system consumes what you add. Watch it happen in the chamber.", e: "think" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "Stress the equilibrium chamber and watch Q slide back to K. Then read the van 't Hoff slope on the curve explorer.", e: "think" }],
    sims: [
      { id: "reactor", variant: "equilibrium", title: "Le Châtelier Chamber", why: "Inject reactant, compress the volume or crank the heat and watch forward/reverse arrow sizes and particle ratios surge until Q = K again." },
      { id: "plot", variant: "gibbs", title: "ΔG Crossover Plot", why: "See where ΔG = 0 — the same condition as Q = K — and why temperature decides the sign." },
    ],
    objectives: [
      { id: SIM_GOALS.reactor[2], text: "Apply a stress (inject A, compress, or heat) and watch Q return to K, then state the direction of the shift.", sim: "reactor" },
      { id: SIM_GOALS.reactor[1], text: "Compress the volume and confirm the side with fewer gas moles is favoured.", sim: "reactor" },
      { id: SIM_GOALS.plot[2], text: "Find the temperature at which ΔG = 0 and connect it to K = 1.", sim: "plot" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Give me the tower's operating recipe as an ordered procedure I can hand to the night shift, with the reason for each condition written next to it.", e: "smug" }],
    puzzle: {
      kind: "sequence",
      brief: "Set up the Haber–Bosch tower for maximum practical ammonia output.",
      steps: [
        "1. Compress the N₂/H₂ feed to ~200 atm — fewer gas moles on the product side, so pressure drives the equilibrium forward.",
        "2. Preheat the feed and pass it over the promoted iron catalyst at 400–500 °C for an acceptable RATE.",
        "3. Accept the equilibrium penalty of the higher temperature (exothermic forward reaction).",
        "4. Cool the outlet so NH₃ condenses and is removed as a liquid — removing a product pulls the equilibrium forward.",
        "5. Recycle the unreacted N₂ and H₂ back to the compressor.",
        "6. Log conversion per pass and total yield; tune temperature against catalyst life.",
      ],
      shuffled: [
        "5. Recycle the unreacted N₂ and H₂ back to the compressor.",
        "2. Preheat the feed and pass it over the promoted iron catalyst at 400–500 °C for an acceptable RATE.",
        "1. Compress the N₂/H₂ feed to ~200 atm — fewer gas moles on the product side, so pressure drives the equilibrium forward.",
        "4. Cool the outlet so NH₃ condenses and is removed as a liquid — removing a product pulls the equilibrium forward.",
        "6. Log conversion per pass and total yield; tune temperature against catalyst life.",
        "3. Accept the equilibrium penalty of the higher temperature (exothermic forward reaction).",
      ],
      trap: "Running at 900 °C would be fast and give almost no ammonia (K tiny). Running at 100 °C would give a huge K and take a century. The catalyst plus recycle is the industrial answer.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "A reaction that runs in both directions at once is indecision, not chemistry.", e: "smug" }, { s: "kira", t: "It is the most productive indecision in history — it feeds half the planet. Nitrogen fixation via Haber–Bosch puts about half the nitrogen in your body there.", e: "hype" }],
    problems: [
      tpl("c14-p1", "Writing and evaluating Kc", "equilibrium constant", 2, (rng) => {
        const a = clean(rng, 0.2, 0.9, 3);
        const b = clean(rng, 0.2, 0.9, 3);
        const c = clean(rng, 0.1, 0.8, 3);
        const d = clean(rng, 0.1, 0.8, 3);
        const K = (c * d) / (a * b);
        return numeric("c14-p1", "Writing and evaluating Kc", "equilibrium constant", {
          prompt: `At equilibrium for A(g) + B(g) ⇌ C(g) + D(g): [A] = ${a} M, [B] = ${b} M, [C] = ${c} M, [D] = ${d} M. Compute Kc.`,
          givens: `Kc = [C][D]/([A][B])`,
          answer: K,
          sigFigs: 3,
          tiers: [
            "Products over reactants, each raised to its stoichiometric coefficient (all 1 here).",
            `Kc = (${c} × ${d})/(${a} × ${b}).`,
            `Kc = ${(c * d).toFixed(4)}/${(a * b).toFixed(4)} = ${K.toFixed(3)} — ${K > 1 ? "products favoured" : "reactants favoured"}.`,
          ],
          steps: [`Kc = [C][D]/([A][B])`, `= (${c} × ${d})/(${a} × ${b})`, `= ${K.toFixed(3)}`],
          trap: "K ≫ 1 means products dominate; K ≪ 1 means reactants dominate. The magnitude, not the sign, carries the information.",
        });
      }),
      tpl("c14-p2", "Kp from Kc", "Kp vs Kc", 2, (rng) => {
        const cases = [
          { eq: "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)", dn: -2 },
          { eq: "2SO₂(g) + O₂(g) ⇌ 2SO₃(g)", dn: -1 },
          { eq: "H₂(g) + I₂(g) ⇌ 2HI(g)", dn: 0 },
          { eq: "CaCO₃(s) ⇌ CaO(s) + CO₂(g)", dn: 1 },
        ];
        const c = rng.pick(cases);
        const Kc = clean(rng, 0.5, 60, 3);
        const T = rng.pick([298, 500, 700, 1000]);
        const Kp = Kc * Math.pow(R_ATM * T, c.dn);
        return numeric("c14-p2", "Kp from Kc", "Kp vs Kc", {
          prompt: `For ${c.eq}, Kc = ${Kc} at ${T} K. Compute Kp.`,
          givens: `Kp = Kc(RT)^Δn · Δn = ${c.dn} (gas moles product − gas moles reactant) · R = 0.08206 L·atm/(mol·K)`,
          answer: Kp,
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Count only GASEOUS moles for Δn. Solids are excluded entirely.",
            `Δn = ${c.dn}; Kp = ${Kc} × (0.08206 × ${T})^${c.dn}.`,
            `RT = ${(R_ATM * T).toFixed(2)} → Kp = ${Kc} × ${(R_ATM * T).toFixed(2)}^(${c.dn}) = ${Kp.toExponential(3)}.`,
          ],
          steps: [`Δn = ${c.dn}`, `RT = ${(R_ATM * T).toFixed(3)}`, `Kp = ${Kc} × ${(R_ATM * T).toFixed(3)}^(${c.dn}) = ${Kp.toExponential(3)}`],
          trap: "When Δn = 0 (H₂ + I₂ ⇌ 2HI) Kp = Kc exactly, and units cancel completely.",
        });
      }),
      tpl("c14-p3", "ICE table", "equilibrium calculations", 3, (rng) => {
        const c0 = clean(rng, 0.5, 2.0, 2);
        const K = clean(rng, 1e-4, 8e-4, 2);
        const x = Math.sqrt(K) * c0 / Math.sqrt(1);
        // For A ⇌ B + C with K = x²/(c0 − x): solve quadratic
        const disc = Math.sqrt(K * K + 4 * K * c0);
        const xRoot = (-K + disc) / 2;
        return numeric("c14-p3", "ICE table", "equilibrium calculations", {
          prompt: `For A(g) ⇌ B(g) + C(g) with Kc = ${K}, starting from [A]₀ = ${c0} M and no products, compute the equilibrium concentration of B in M.`,
          givens: `Kc = x²/(${c0} − x) where x = [B] = [C] at equilibrium`,
          answer: xRoot,
          unit: "M",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Set up ICE: change is −x for A and +x for both B and C, so K = x²/(C₀ − x). This is a quadratic unless K is small enough to approximate.",
            `Rearrange to x² + Kx − K·${c0} = 0 and use x = [−K + √(K² + 4K·${c0})]/2.`,
            `x = (−${K} + √(${K}² + 4×${K}×${c0}))/2 = ${xRoot.toExponential(3)} M. Check the approximation: x/${c0} = ${((xRoot / c0) * 100).toFixed(1)} % ${xRoot / c0 < 0.05 ? "(< 5 %, so C₀ − x ≈ C₀ was legitimate)" : "(> 5 %, so the quadratic was necessary)"}.`,
          ],
          steps: [`ICE: [A] = ${c0} − x, [B] = [C] = x`, `K = x²/(${c0} − x)`, `x² + ${K}x − ${(K * c0).toExponential(3)} = 0`, `x = ${xRoot.toExponential(3)} M`],
          trap: `Always test the 5 % rule after approximating; when K is not tiny the quadratic is mandatory. (A quick √(K·C₀) estimate would have given ${x.toExponential(2)} M.)`,
        });
      }),
      tpl("c14-p4", "Le Châtelier verdicts", "Le Châtelier", 2, (rng) => {
        const pool = [
          { stress: "increasing the total pressure by halving the volume", eq: "N₂ + 3H₂ ⇌ 2NH₃", dir: "shifts RIGHT — 4 gas moles become 2, so the system reduces pressure", why: "Halving volume raises every concentration; the side with fewer gas moles is favoured." },
          { stress: "raising the temperature", eq: "N₂ + 3H₂ ⇌ 2NH₃ (ΔH = −92 kJ)", dir: "shifts LEFT — heat is a product of an exothermic reaction, so K decreases", why: "The system absorbs the added heat by favouring the endothermic (reverse) direction." },
          { stress: "adding an inert gas at constant volume", eq: "N₂ + 3H₂ ⇌ 2NH₃", dir: "NO SHIFT — concentrations are unchanged, so Q still equals K", why: "Total pressure rises but partial pressures of the reacting species do not." },
          { stress: "removing NH₃ as it forms by liquefying it", eq: "N₂ + 3H₂ ⇌ 2NH₃", dir: "shifts RIGHT continuously — removing a product keeps Q below K", why: "This is the industrial trick: continuous removal converts an equilibrium limit into a throughput." },
          { stress: "adding a catalyst", eq: "N₂ + 3H₂ ⇌ 2NH₃", dir: "NO SHIFT in position — equilibrium is reached faster, K unchanged", why: "A catalyst speeds both directions equally, so k_f/k_r = K is unaffected." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.dir, "shifts LEFT", "shifts RIGHT", "no shift — equilibrium position unchanged", "cannot be predicted without K"]);
        return choice("c14-p4", "Le Châtelier verdicts", "Le Châtelier", {
          prompt: `For ${p.eq}, predict the effect of ${p.stress}.`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(p.dir),
          tiers: [
            "Ask what quantity the stress actually changes: a concentration, a partial pressure, a temperature, or nothing that appears in Q.",
            "Only temperature changes K. Concentration and volume changes move Q, and the system shifts to restore Q = K.",
            p.why + " → " + p.dir,
          ],
          steps: [p.stress, p.why, p.dir],
          trap: "The inert-gas-at-constant-volume case fools almost everyone: pressure rises, nothing shifts.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Tower and the Thin Air",
    mystery: "Chemistry in Action (high-altitude physiology): the same equilibrium logic that optimises the ammonia tower explains why haemoglobin fails at 5000 m — Hb + O₂ ⇌ HbO₂ shifts left as pO₂ falls. Design the tower AND the treatment.",
    intro: [
      { s: "tala", t: "The survey team came down from the pass blue-lipped and confused. They are young, fit and well fed.", e: "grim" },
      { s: "kira", t: "Haemoglobin oxygen binding is an equilibrium, and at 5000 m the oxygen partial pressure is roughly half of sea level. Q falls below K, the equilibrium shifts left, and oxygen comes OFF the haemoglobin.", e: "think" },
      { s: "bram", t: "That is the same sentence you just used about the ammonia tower.", e: "shock" },
      { s: "kira", t: "Because it IS the same sentence. Le Châtelier does not care whether the vessel is steel or a lung.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · Kp for the tower",
        template: tpl("c14-b1", "Tower equilibrium", "Kp", 3, () => {
          const Kc = 0.5;
          const T = 700;
          const Kp = Kc * Math.pow(R_ATM * T, -2);
          return numeric("c14-b1", "Tower equilibrium", "Kp", {
            prompt: `At ${T} K the ammonia synthesis has Kc = ${Kc}. Compute Kp (Δn = −2) and explain what the small value implies for the single-pass conversion.`,
            givens: `Kp = Kc(RT)^Δn`,
            answer: Kp,
            sigFigs: 3,
            relTol: 0.03,
            tiers: [
              "Δn = 2 − 4 = −2, so Kp = Kc/(RT)².",
              `RT = 0.08206 × ${T} = ${(R_ATM * T).toFixed(2)}; Kp = ${Kc}/${(R_ATM * T).toFixed(2)}².`,
              `Kp = ${Kp.toExponential(3)} — small, so single-pass conversion is poor (~15 %) and the RECYCLE loop (not the equilibrium) is what makes the plant work.`,
            ],
            steps: [`Δn = −2`, `Kp = ${Kc} × (${(R_ATM * T).toFixed(2)})^(−2)`, `= ${Kp.toExponential(3)}`],
            trap: "Industrial Haber–Bosch gets its yield from pressure, product removal and recycle — the equilibrium constant at 700 K is genuinely unfavourable.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · haemoglobin at altitude",
        template: tpl("c14-b2", "Altitude oxygen loading", "equilibrium shift", 3, () => {
          const seaP = 0.21 * 101.3;
          const altP = 0.21 * 53.3;
          const ratio = altP / seaP;
          return numeric("c14-b2", "Altitude oxygen loading", "equilibrium shift", {
            prompt: `At sea level pO₂ ≈ ${seaP.toFixed(1)} kPa; at 5000 m the barometric pressure is 53.3 kPa, so pO₂ ≈ ${altP.toFixed(1)} kPa. Compute the ratio of the two oxygen partial pressures (altitude/sea level) and state the direction the Hb + O₂ ⇌ HbO₂ equilibrium shifts.`,
            givens: `pO₂ = 0.21 × P_barometric`,
            answer: ratio,
            sigFigs: 3,
            relTol: 0.02,
            tiers: [
              "The mole fraction of oxygen in air is essentially constant at 0.21; only the total pressure changes with altitude.",
              `ratio = ${altP.toFixed(1)}/${seaP.toFixed(1)}.`,
              `ratio = ${ratio.toFixed(3)} (53.3/101.3). Removing a reactant (O₂) drives Q below K, so the equilibrium shifts LEFT — oxygen unloads from haemoglobin, causing hypoxia.`,
            ],
            steps: [`pO₂ sea = 0.21 × 101.3 = ${seaP.toFixed(1)} kPa`, `pO₂ 5000 m = 0.21 × 53.3 = ${altP.toFixed(1)} kPa`, `ratio = ${ratio.toFixed(3)} → shift LEFT → hypoxia`],
            trap: "The air is not 'thinner in oxygen fraction' — it is lower in pressure. Supplemental oxygen raises pO₂, not the fraction, which is why masks work.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 3 · the treatment",
        template: tpl("c14-b3", "Hyperbaric correction", "Le Châtelier applied", 2, () => {
          const target = 21.3;
          const total = 101.3;
          const frac = target / total;
          return numeric("c14-b3", "Hyperbaric correction", "Le Châtelier applied", {
            prompt: `To restore a sea-level pO₂ of ${target} kPa inside a chamber pressurised to ${total} kPa total, what oxygen MOLE FRACTION must the clinic deliver? (Report as a decimal, e.g. 0.21.)`,
            givens: `pO₂ = X_O₂ × P_total → X_O₂ = pO₂/P_total`,
            answer: frac,
            sigFigs: 3,
            relTol: 0.02,
            tiers: [
              "Dalton's law again: partial pressure = mole fraction × total pressure.",
              `X_O₂ = ${target}/${total}.`,
              `X_O₂ = ${frac.toFixed(3)} — ordinary air at ordinary pressure, which is exactly the point: restoring the PARTIAL pressure restores the equilibrium position.`,
            ],
            steps: [`X_O₂ = pO₂/P_total`, `= ${target}/${total}`, `= ${frac.toFixed(3)}`],
            trap: "At altitude you can instead deliver 0.40 mole fraction oxygen at 53.3 kPa to reach the same pO₂ — same equilibrium, different route.",
          });
        }),
      },
    ],
    outro: [
      { s: "tala", t: "The survey team is breathing 40 % oxygen at low pressure and their colour is back. The tower is running at 200 atm with a recycle loop.", e: "calm" },
      { s: "kira", t: "One principle, two rescues: shift the equilibrium by changing a partial pressure. Next we make the equilibrium do ELECTRICAL work.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Haber–Bosch Ammonia Tower & Pressure-Acute Clinic. Element badges: N, H, Fe. Arc IV continues: acids, buffers, entropy, electrons." },
    ],
    reward: "Haber–Bosch Ammonia Tower & Pressure-Acute Clinic",
  },
};

/* ──────────────────── CHAPTER 15 · ACIDS AND BASES ──────────────────────── */

const ch15: Chapter = {
  id: 15,
  arc: 4,
  title: "Acids and Bases",
  subtitle: "Manufacture antacids and survive the Phlogiston acid ambush",
  crisis:
    "Vex's enforcers have begun throwing corrosive 'holy water' — actually dilute sulfuric acid — at crowds that refuse the tithe. The Kingdom needs both a treatment (antacid, buffer, dilution protocol) and an analysis: how strong is the acid, how much base neutralises it, and which salts will make the water safe again.",
  invention: {
    name: "Antacid Works & Field Neutralisation Kit",
    icon: "🧯",
    desc: "A plant making Mg(OH)₂/CaCO₃ antacid tablets, plus field kits of bicarbonate, limewater and pH paper for acid attacks.",
  },
  prerequisites: [14],
  elementBadges: ["H", "Cl", "S"],
  sections: [
    "15.1 Brønsted–Lowry acids and bases; conjugate acid–base pairs",
    "15.2 The acid–base properties of water and Kw = 1.0 × 10⁻¹⁴",
    "15.3 pH and pOH scales; pH + pOH = 14 at 25 °C",
    "15.4 Strong acids and strong bases; their pH calculations",
    "15.5 Weak acids: Ka, the small-x approximation and percent ionisation",
    "15.6 Weak bases: Kb and the Ka·Kb = Kw relationship for conjugate pairs",
    "15.7 Diprotic and polyprotic acids",
    "15.8 Molecular structure and acid strength (bond polarity, bond strength, oxoacid oxygen count)",
    "15.9 Salt hydrolysis: acidic, basic and neutral salts",
    "15.10 Acidic, basic and amphoteric oxides and hydroxides",
    "15.11 Lewis acids and bases",
  ],
  equations: [
    { eq: "Kw = [H⁺][OH⁻] = 1.0 × 10⁻¹⁴ (25 °C)", name: "Water autoionisation", note: "Rises steeply with temperature — Kw = 5.5 × 10⁻¹⁴ at 60 °C." },
    { eq: "pH = −log[H⁺] ; pOH = −log[OH⁻]", name: "pH scales", note: "pH + pOH = 14.00 at 25 °C only." },
    { eq: "Ka = [H⁺][A⁻]/[HA]", name: "Acid dissociation", note: "Small Ka → weak acid; pKa = −log Ka." },
    { eq: "Ka × Kb = Kw", name: "Conjugate pair", note: "The stronger the acid, the weaker its conjugate base." },
    { eq: "% ionisation = [H⁺]eq/[HA]₀ × 100", name: "Percent ionisation", note: "Falls as the acid becomes more concentrated." },
    { eq: "[H⁺] ≈ √(Ka·C)", name: "Weak-acid shortcut", note: "Valid when C/Ka > 400 (i.e. x < 5 % of C)." },
  ],
  vocab: [
    { term: "Conjugate pair", def: "Two species differing by one proton: HA/A⁻." },
    { term: "Amphoteric", def: "Reacting as both acid and base: H₂O, HCO₃⁻, Al(OH)₃, amino acids." },
    { term: "Lewis acid", def: "An electron-pair ACCEPTOR (BF₃, AlCl₃, H⁺, all metal cations)." },
    { term: "Lewis base", def: "An electron-pair DONOR (NH₃, OH⁻, H₂O, any species with a lone pair)." },
    { term: "Salt hydrolysis", def: "The reaction of an ion with water to give an acidic or basic solution." },
  ],
  traps: [
    "For a strong acid, [H⁺] equals the acid concentration TIMES the number of ionisable protons (H₂SO₄ → 2, in the first dissociation).",
    "Very dilute strong acids (below ~10⁻⁶ M) need water's own contribution — pH 6.98, not 7.5.",
    "Percent ionisation RISES as concentration falls, which is why weak acids seem stronger when dilute.",
    "NH₄Cl is ACIDIC (cation hydrolyses), NaCH₃COO is BASIC (anion hydrolyses), NaCl is neutral.",
    "For oxoacids, acid strength rises with the number of oxygens on the central atom: HClO < HClO₂ < HClO₃ < HClO₄.",
    "pH + pOH = 14 is temperature-dependent; at 60 °C neutral pH is 6.51, not 7.00.",
  ],
  coldOpen: [
    { s: "tala", t: "They threw acid on the market crowd this morning. Two people have burns on their arms and nobody knows what to pour on it.", e: "angry" },
    { s: "kira", t: "Dilute, then buffer — never a strong base, because the neutralisation is violent and exothermic and you will cook the tissue you are trying to save. Bicarbonate: weak base, gentle, and it fizzes so you can see it working.", e: "think" },
    { s: "bram", t: "WAIT — WHY is one acid corrosive and another one is in my stomach right now doing the same job?", e: "shock" },
    { s: "kira", t: "Because strength is about how completely it donates protons, not about how dangerous it feels. HCl in your stomach is 100 % ionised. Vinegar is 0.4 % ionised at the same concentration. Same proton, different commitment.", e: "hype" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "The titrator has strong–strong, weak–strong and strong–weak modes. Watch where the equivalence point sits — it is NOT always pH 7.", e: "think" }],
    sims: [
      { id: "titration", title: "Acid–Base Titrator", why: "Strong/weak combinations with live pH curves, indicator selection and the salt-hydrolysis shift of the equivalence point." },
      { id: "plot", variant: "gibbs", title: "Equilibrium Crossover", why: "Reinforce how a temperature-dependent constant (Kw, Ka) reshapes a curve." },
    ],
    objectives: [
      { id: SIM_GOALS.titration[1], text: "Choose phenolphthalein for a weak-acid/strong-base titration and explain why the equivalence point sits above pH 7.", sim: "titration" },
      { id: SIM_GOALS.titration[0], text: "Land within 0.12 mL of the equivalence point in a weak-acid run.", sim: "titration" },
      { id: SIM_GOALS.titration[2], text: "Compute the unknown acid molarity from your own endpoint reading.", sim: "titration" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Make me an antacid tablet that neutralises stomach acid without producing gas that hurts, and a field kit that will not burn the person using it.", e: "grim" }],
    puzzle: {
      kind: "balance",
      brief: "Write the balanced neutralisation that the antacid performs in the stomach.",
      species: ["Mg(OH)₂", "HCl", "MgCl₂", "H₂O"],
      split: 2,
      solution: [1, 2, 1, 2],
      trap: "Two HCl per Mg(OH)₂ — each hydroxide takes one proton. If you write CaCO₃ instead you get CO₂ gas (bloating); Mg(OH)₂ avoids that but is a laxative, which is why commercial tablets pair it with Al(OH)₃, which constipates.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "My holy water purifies. Your 'pH' is a number with no soul.", e: "smug" }, { s: "kira", t: "Your holy water is 0.5 M sulfuric acid, and its pH is 0.0. That number has no soul either, but it does have a treatment protocol.", e: "hype" }],
    problems: [
      tpl("c15-p1", "pH of a strong acid", "strong acid pH", 1, (rng) => {
        const M = rng.pick([0.05, 0.01, 0.0025, 0.1, 1.0e-3]);
        const diprotic = rng.chance(0.4);
        const acid = diprotic ? "H₂SO₄" : "HCl";
        const hConc = diprotic ? 2 * M : M;
        const pH = -Math.log10(hConc);
        return numeric("c15-p1", "pH of a strong acid", "strong acid pH", {
          prompt: `Compute the pH of a ${M} M solution of ${acid} ${diprotic ? "(treat both protons as fully dissociated)" : "(complete dissociation)"}.`,
          givens: diprotic ? `[H⁺] = 2 × ${M} M` : `[H⁺] = ${M} M`,
          answer: pH,
          sigFigs: 3,
          relTol: 0.01,
          tiers: [
            "Strong acids dissociate completely, so count the protons per formula unit first.",
            `[H⁺] = ${hConc} M → pH = −log(${hConc}).`,
            `pH = ${pH.toFixed(2)} (${diprotic ? "two protons per molecule doubles [H⁺] and lowers pH by 0.30" : "monoprotic, so [H⁺] = M"}).`,
          ],
          steps: [`[H⁺] = ${hConc.toExponential(3)} M`, `pH = −log[H⁺] = ${pH.toFixed(3)}`],
          trap: "Sig-fig rule for logs: the mantissa of pH carries the sig figs of [H⁺]. 0.05 M (1 s.f.) → pH 1.3, not 1.301.",
        });
      }),
      tpl("c15-p2", "Weak acid pH", "weak acid equilibrium", 2, (rng) => {
        const pool = [
          { name: "acetic acid", ka: 1.8e-5 }, { name: "formic acid", ka: 1.8e-4 }, { name: "nitrous acid", ka: 4.5e-4 }, { name: "hydrocyanic acid", ka: 4.9e-10 },
        ];
        const p = rng.pick(pool);
        const c = rng.pick([0.1, 0.25, 0.5, 0.05]);
        const h = Math.sqrt(p.ka * c);
        const pH = -Math.log10(h);
        return numeric("c15-p2", "Weak acid pH", "weak acid equilibrium", {
          prompt: `Compute the pH of a ${c} M solution of ${p.name} (Ka = ${p.ka.toExponential(1)}).`,
          givens: `[H⁺] ≈ √(Ka·C) · validity: C/Ka = ${(c / p.ka).toExponential(1)}`,
          answer: pH,
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Set up Ka = x²/(C − x), then check whether the small-x approximation is allowed (C/Ka > 400).",
            `C/Ka = ${(c / p.ka).toExponential(1)} ${c / p.ka > 400 ? "> 400, so x ≈ √(Ka·C) is safe" : "< 400, so solve the quadratic"}.`,
            `[H⁺] = √(${p.ka.toExponential(1)} × ${c}) = ${h.toExponential(3)} M → pH = ${pH.toFixed(2)}.`,
          ],
          steps: [`Ka = x²/(C − x)`, `C/Ka = ${(c / p.ka).toExponential(1)}`, `x = √(KaC) = ${h.toExponential(3)} M`, `pH = ${pH.toFixed(3)}`],
          trap: "% ionisation = x/C × 100 — for acetic acid at 0.1 M that is only 1.3 %, and it rises as you dilute.",
        });
      }),
      tpl("c15-p3", "Ka from pH", "acid strength", 3, (rng) => {
        const c = rng.pick([0.05, 0.1, 0.2]);
        const pH = clean(rng, 2.4, 3.6, 3);
        const h = Math.pow(10, -pH);
        const ka = (h * h) / (c - h);
        return numeric("c15-p3", "Ka from pH", "acid strength", {
          prompt: `A ${c} M solution of an unknown weak acid has a measured pH of ${pH}. Compute Ka.`,
          givens: `[H⁺] = 10^(−pH) · Ka = [H⁺]²/(C − [H⁺])`,
          answer: ka,
          sigFigs: 2,
          relTol: 0.05,
          tiers: [
            "Convert pH to [H⁺] first (antilog), then use the equilibrium expression with x = [H⁺] = [A⁻].",
            `[H⁺] = 10^(−${pH}) M; Ka = [H⁺]²/(${c} − [H⁺]).`,
            `[H⁺] = ${h.toExponential(3)} M → Ka = ${(h * h).toExponential(3)}/(${c} − ${h.toExponential(3)}) = ${ka.toExponential(2)} (pKa = ${(-Math.log10(ka)).toFixed(2)}).`,
          ],
          steps: [`[H⁺] = 10^(−${pH}) = ${h.toExponential(3)} M`, `Ka = ${h.toExponential(3)}²/(${c} − ${h.toExponential(3)})`, `= ${ka.toExponential(2)}`],
          trap: "Subtracting x from C matters here; dropping it inflates Ka by several percent when ionisation exceeds 5 %.",
        });
      }),
      tpl("c15-p4", "Salt hydrolysis verdict", "salt hydrolysis", 2, (rng) => {
        const pool = [
          { s: "NH₄Cl", v: "acidic", why: "NH₄⁺ is the conjugate acid of the weak base NH₃ (Ka = 5.6 × 10⁻¹⁰) and hydrolyses; Cl⁻ comes from a strong acid and is neutral." },
          { s: "NaCH₃COO", v: "basic", why: "CH₃COO⁻ is the conjugate base of a weak acid (Kb = 5.6 × 10⁻¹⁰) and hydrolyses to give OH⁻; Na⁺ is neutral." },
          { s: "KNO₃", v: "neutral", why: "Both ions come from a strong acid and a strong base — neither hydrolyses." },
          { s: "AlCl₃", v: "acidic", why: "The small, highly charged Al³⁺ polarises its hydration water and releases H⁺; Cl⁻ is neutral." },
          { s: "NH₄F", v: "acidic", why: "Ka(NH₄⁺) = 5.6 × 10⁻¹⁰ > Kb(F⁻) = 1.4 × 10⁻¹¹, so the cation wins." },
          { s: "NaHCO₃", v: "basic", why: "HCO₃⁻ is amphoteric, but its Kb (2.3 × 10⁻⁸) exceeds its Ka (4.8 × 10⁻¹¹), so the solution is basic." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.v, "acidic", "basic", "neutral", "cannot be predicted"]);
        return choice("c15-p4", "Salt hydrolysis verdict", "salt hydrolysis", {
          prompt: `Predict whether an aqueous solution of ${p.s} is acidic, basic or neutral.`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(p.v),
          tiers: [
            "Split the salt into its ions. An ion from a STRONG acid or base is neutral; an ion from a WEAK one hydrolyses.",
            `Cation from ${p.s}: weak-base conjugate? Anion: weak-acid conjugate? Compare Ka and Kb if both hydrolyse.`,
            p.why + ` → ${p.v}.`,
          ],
          steps: [`dissociate ${p.s}`, "classify each ion by its parent's strength", p.why, `→ ${p.v}`],
          trap: "Small, highly charged metal cations (Al³⁺, Fe³⁺, Cr³⁺) are acidic even though they are not Brønsted acids in the classical sense.",
        });
      }),
      tpl("c15-p5", "Lewis acid–base identification", "Lewis theory", 2, (rng) => {
        const pool = [
          { r: "BF₃ + NH₃ → F₃B–NH₃", acid: "BF₃", base: "NH₃", why: "BF₃ has an empty p orbital (electron-pair acceptor = Lewis acid); NH₃ donates its lone pair (Lewis base). No proton is involved at all." },
          { r: "AlCl₃ + Cl⁻ → AlCl₄⁻", acid: "AlCl₃", base: "Cl⁻", why: "Aluminium accepts a lone pair to complete its octet; chloride donates it." },
          { r: "CO₂ + OH⁻ → HCO₃⁻", acid: "CO₂", base: "OH⁻", why: "The carbon of CO₂ accepts the hydroxide lone pair — CO₂ is a Lewis acid, which is why it is an acidic oxide." },
          { r: "Ag⁺ + 2 NH₃ → Ag(NH₃)₂⁺", acid: "Ag⁺", base: "NH₃", why: "Every metal cation is a Lewis acid; ligands with lone pairs are Lewis bases. This is coordination chemistry." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([`${p.acid} is the Lewis acid and ${p.base} is the Lewis base`, `${p.base} is the Lewis acid and ${p.acid} is the Lewis base`, "Both are Lewis acids because no proton is transferred", "Neither is a Lewis species because water is absent"]);
        return choice("c15-p5", "Lewis acid–base identification", "Lewis theory", {
          prompt: `Identify the Lewis acid and Lewis base in: ${p.r}`,
          choices: opts,
          answer: opts.indexOf(`${p.acid} is the Lewis acid and ${p.base} is the Lewis base`),
          tiers: [
            "Lewis theory is about ELECTRON PAIRS, not protons. The acceptor is the acid; the donor is the base.",
            "Look for an empty orbital or an electron-deficient atom (acceptor) versus a lone pair (donor).",
            p.why,
          ],
          steps: [p.r, p.why],
          trap: "Lewis theory is the widest definition: it includes every Brønsted reaction plus all of coordination chemistry and every Friedel–Crafts reaction.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Acid Ambush",
    mystery: "Chemical Mystery: identify the thrown acid, quantify its strength, and formulate a field neutraliser that is safe on skin — then explain why the antacid works in the stomach but the same dose would be dangerous in the eye.",
    intro: [
      { s: "tala", t: "Here is a sample of what they threw. It is oily, it fizzes with carbonate, and it eats through the iron lid I carried it in.", e: "grim" },
      { s: "kira", t: "Fizzing with carbonate means an acid stronger than carbonic. Eating iron means it displaces hydrogen. Let us titrate it and find out exactly what we are dealing with.", e: "think" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · identify and quantify",
        template: tpl("c15-b1", "Unknown acid strength", "pH and Ka", 3, () => {
          const c = 0.05;
          const pH = 1.25;
          const h = Math.pow(10, -pH);
          return numeric("c15-b1", "Unknown acid strength", "pH and Ka", {
            prompt: `The recovered acid measures pH = ${pH} at a formal concentration of ${c} M. Compute [H⁺] in M and decide whether it behaves as a strong or weak acid at this concentration.`,
            givens: `[H⁺] = 10^(−pH)`,
            answer: h * 1e2,
            unit: "×10⁻² M",
            sigFigs: 2,
            relTol: 0.04,
            tiers: [
              "Convert pH to concentration. Then compare [H⁺] with the formal concentration: equal means strong, less means weak.",
              `[H⁺] = 10^(−${pH}) = ${h.toExponential(3)} M; compare with ${c} M.`,
              `[H⁺] = ${(h * 100).toFixed(2)} × 10⁻² M, MORE than the ${c} M formal concentration — so each formula unit gives more than one proton: one completely, a second partially (Ka₂ = 1.2 × 10⁻²). This is sulfuric acid.`,
            ],
            steps: [`[H⁺] = 10^(−${pH}) = ${h.toExponential(3)} M`, `ratio to formal concentration = ${(h / c).toFixed(2)}`, `ratio > 1 → more than one proton per formula unit → H₂SO₄ (strong first, partial second dissociation)`],
            trap: "A monoprotic strong acid at 0.05 M would read pH 1.30. Reading 1.25 means [H⁺] exceeds the formal concentration — but not double, because HSO₄⁻ only partly dissociates.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 2 · field neutralisation protocol",
        puzzle: {
          kind: "sequence",
          brief: "Write the field protocol for an acid attack on skin — order matters, and a wrong step causes more damage.",
          steps: [
            "1. Flood the site with copious cool water for at least 15 minutes — dilution first, always.",
            "2. Remove contaminated clothing while flushing to stop continued contact.",
            "3. Apply a WEAK base (sodium bicarbonate paste) only after dilution, never a strong base.",
            "4. Neutralisation is exothermic, so keep flushing to carry the heat away.",
            "5. Cover with a clean dry dressing and record the acid identity and exposure time.",
            "6. Transport for medical review — deep acid burns keep progressing after the surface looks fine.",
          ],
          shuffled: [
            "4. Neutralisation is exothermic, so keep flushing to carry the heat away.",
            "1. Flood the site with copious cool water for at least 15 minutes — dilution first, always.",
            "6. Transport for medical review — deep acid burns keep progressing after the surface looks fine.",
            "3. Apply a WEAK base (sodium bicarbonate paste) only after dilution, never a strong base.",
            "5. Cover with a clean dry dressing and record the acid identity and exposure time.",
            "2. Remove contaminated clothing while flushing to stop continued contact.",
          ],
          trap: "Applying concentrated base first cooks the tissue with neutralisation heat AND adds caustic damage. Dilution is always step one.",
        },
      },
      {
        kind: "problem",
        label: "Stage 3 · the antacid capacity",
        template: tpl("c15-b2", "Antacid neutralising capacity", "stoichiometry of neutralisation", 3, () => {
          const mass = 0.4;
          const mMgOH2 = mm([["Mg", 1], ["O", 2], ["H", 2]]);
          const mol = mass / mMgOH2;
          const hcl = mol * 2;
          const volHCl = (hcl / 0.1) * 1000;
          return numeric("c15-b2", "Antacid neutralising capacity", "stoichiometry of neutralisation", {
            prompt: `One tablet contains ${mass} g of Mg(OH)₂ (M = ${mMgOH2.toFixed(2)} g/mol). How many mL of 0.100 M HCl (simulated stomach acid) can it neutralise?`,
            givens: `Mg(OH)₂ + 2HCl → MgCl₂ + 2H₂O`,
            answer: volHCl,
            unit: "mL",
            sigFigs: 3,
            relTol: 0.03,
            tiers: [
              "Each Mg(OH)₂ neutralises TWO protons. Convert mass → moles → moles HCl → volume via molarity.",
              `n(Mg(OH)₂) = ${mass}/${mMgOH2.toFixed(2)}; n(HCl) = 2 × that; V = n/0.100 L, then × 1000.`,
              `n = ${mol.toExponential(3)} mol → n(HCl) = ${(hcl).toExponential(3)} mol → V = ${volHCl.toFixed(1)} mL of 0.1 M acid per tablet.`,
            ],
            steps: [`n(Mg(OH)₂) = ${mass}/${mMgOH2.toFixed(2)} = ${mol.toExponential(3)} mol`, `n(HCl) = 2n = ${hcl.toExponential(3)} mol`, `V = n/M = ${(hcl / 0.1).toExponential(3)} L = ${volHCl.toFixed(1)} mL`],
            trap: "CaCO₃ neutralises more acid per gram but releases CO₂ (bloating); Al(OH)₃ is gentler but constipates. Real formulations combine them.",
          });
        }),
      },
    ],
    outro: [
      { s: "tala", t: "Sulfuric acid, quantified, with a field kit in every market stall and antacid tablets in every kitchen. The 'holy water' is now a labelled hazard with a treatment.", e: "calm" },
      { s: "vex", t: "You have made my purification mundane.", e: "angry" },
      { s: "kira", t: "Mundane is what saves the person who has never met you. Next: buffers, because a stomach is not the only thing that needs a stable pH.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Antacid Works & Field Neutralisation Kit. Element badges: H, Cl, S." },
    ],
    reward: "Antacid Works & Field Neutralisation Kit",
  },
};

/* ─────── CHAPTER 16 · ACID-BASE AND SOLUBILITY EQUILIBRIA ───────────────── */

const ch16: Chapter = {
  id: 16,
  arc: 4,
  title: "Acid-Base Equilibria and Solubility Equilibria",
  subtitle: "Hold a dying patient's blood pH and separate the poisoned ore ions",
  crisis:
    "A miner has collapsed with acidosis: his blood pH has fallen from 7.40 to 7.20 and every enzyme in his body is losing its shape. At the same time the well water contains both lead and calcium, and the settlement needs to remove one without removing the other.",
  invention: {
    name: "Bicarbonate Buffer Ward & Selective Precipitation Plant",
    icon: "🩸",
    desc: "A clinical buffer protocol with blood-gas reference charts, plus a staged precipitation plant that separates metal ions by controlled Ksp and pH.",
  },
  prerequisites: [15],
  elementBadges: ["Ca", "Pb", "Ba"],
  sections: [
    "16.1 The common-ion effect",
    "16.2 Buffer solutions and the Henderson–Hasselbalch equation; buffer capacity and range",
    "16.3 Acid–base titration curves: strong–strong, weak–strong, strong–weak, polyprotic; choice of indicator",
    "16.4 Solubility product Ksp and molar solubility",
    "16.5 Q vs Ksp and the prediction of precipitation",
    "16.6 Fractional precipitation and selective separation",
    "16.7 Factors affecting solubility: pH, complex-ion formation (Kf), amphoterism",
    "16.8 Qualitative analysis of cations — the separation tree",
  ],
  equations: [
    { eq: "pH = pKa + log([A⁻]/[HA])", name: "Henderson–Hasselbalch", note: "Best within pKa ± 1; at the half-equivalence point pH = pKa exactly." },
    { eq: "Ksp = [cation]^m[anion]^n", name: "Solubility product", note: "For MX₂: Ksp = 4s³. Solids are omitted from the expression." },
    { eq: "Q vs Ksp", name: "Precipitation criterion", note: "Q > Ksp → precipitate; Q = Ksp → saturated; Q < Ksp → all dissolved." },
    { eq: "Kf = [complex]/([metal][ligand]^n)", name: "Formation constant", note: "Large Kf dissolves otherwise insoluble salts: AgCl + 2NH₃ → Ag(NH₃)₂⁺." },
    { eq: "blood buffer", name: "Bicarbonate system", note: "CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻; pH = 6.1 + log([HCO₃⁻]/(0.03·pCO₂))." },
  ],
  vocab: [
    { term: "Buffer", def: "A weak acid with its conjugate base (or weak base with its conjugate acid) that resists pH change." },
    { term: "Buffer capacity", def: "Moles of strong acid/base a buffer can absorb before pH shifts appreciably; greatest when [HA] = [A⁻]." },
    { term: "Molar solubility s", def: "Moles of solid dissolving per litre of saturated solution." },
    { term: "Fractional precipitation", def: "Separating ions by adding a reagent slowly so the least soluble salt precipitates first." },
    { term: "Complex ion", def: "A metal ion surrounded by ligands; formation can raise apparent solubility enormously." },
  ],
  traps: [
    "A buffer works best when the ratio [A⁻]/[HA] is near 1 and within one pH unit of pKa.",
    "At the half-equivalence point of a weak-acid titration, pH = pKa — the easiest pKa you will ever measure.",
    "For MX₂ salts, Ksp = 4s³, not s². Write the stoichiometry before the expression.",
    "Adding acid can INCREASE the solubility of salts of weak acids (carbonates, sulfides, phosphates) but not of chlorides.",
    "A large Kf can dissolve a precipitate entirely — AgCl in ammonia, Al(OH)₃ in excess base.",
    "Diluting a buffer does NOT change its pH (the ratio is unchanged) but it does reduce its capacity.",
  ],
  coldOpen: [
    { s: "tala", t: "He came up from the deep seam breathing fast and confused. I have a chart from the old world that says his blood should be 7.40. It is 7.20.", e: "grim" },
    { s: "kira", t: "That is acidosis, and 0.2 of a pH unit is a 58 % rise in proton concentration. His enzymes are unfolding right now. He needs bicarbonate — but not too fast, or we overshoot into alkalosis.", e: "think" },
    { s: "bram", t: "WAIT — WHY does a little extra acid matter so much? It is only 0.2 on a scale!", e: "shock" },
    { s: "kira", t: "Because the scale is logarithmic. And because his blood is a BUFFER: it has been fighting this for hours, which means the reserve is nearly spent. We are not topping up a number, we are refilling a sponge.", e: "hype" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "The titrator in weak-acid mode is a buffer in action: flat, flat, flat, then a cliff. That flat region IS the buffer.", e: "think" }],
    sims: [
      { id: "titration", title: "Buffer & Titration Lab", why: "Watch the buffer region absorb added base with almost no pH change, then hit the equivalence cliff." },
      { id: "plot", variant: "raoult", title: "Solubility & Colligative Curves", why: "Practise reading a curve's slope and intercept for equilibrium quantities." },
    ],
    objectives: [
      { id: SIM_GOALS.titration[0], text: "Stop inside the buffer region and confirm pH ≈ pKa at half-equivalence.", sim: "titration" },
      { id: SIM_GOALS.titration[1], text: "Choose the indicator whose transition range brackets the equivalence pH for a weak-acid run.", sim: "titration" },
      { id: SIM_GOALS.plot[1], text: "Tag a curve region and interpret its slope in an equilibrium context.", sim: "plot" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Two jobs: a blood-buffer protocol and a precipitation sequence that removes lead from the well without taking the calcium the children need.", e: "grim" }],
    puzzle: {
      kind: "sequence",
      brief: "Separate Pb²⁺ from Ca²⁺ in well water by selective precipitation.",
      steps: [
        "1. Compare Ksp values for candidate precipitants (sulfide, chromate, sulfate, carbonate).",
        "2. Choose the reagent with the largest Ksp RATIO between the two metals — sulfide gives 10²⁰.",
        "3. Add the reagent slowly with stirring so the least soluble salt (PbS) forms first.",
        "4. Monitor with a spot test; stop before the second metal begins to fall.",
        "5. Filter, then confirm the filtrate is lead-free and calcium-rich.",
        "6. Treat the lead sludge as hazardous waste — do not return it to the ground upstream.",
      ],
      shuffled: [
        "4. Monitor with a spot test; stop before the second metal begins to fall.",
        "1. Compare Ksp values for candidate precipitants (sulfide, chromate, sulfate, carbonate).",
        "6. Treat the lead sludge as hazardous waste — do not return it to the ground upstream.",
        "2. Choose the reagent with the largest Ksp RATIO between the two metals — sulfide gives 10²⁰.",
        "5. Filter, then confirm the filtrate is lead-free and calcium-rich.",
        "3. Add the reagent slowly with stirring so the least soluble salt (PbS) forms first.",
      ],
      trap: "Adding the reagent in one dump precipitates both metals. Fractional precipitation only works if you add slowly and stop on time — and carbonate would remove the calcium too.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "You propose to fix a man's blood with baking soda.", e: "smug" }, { s: "kira", t: "I propose to fix it with a conjugate pair whose pKa is 6.1 and whose ratio his lungs and kidneys already control. Baking soda is just the cheapest source of one half of it.", e: "hype" }],
    problems: [
      tpl("c16-p1", "Buffer pH", "Henderson–Hasselbalch", 2, (rng) => {
        const ka = rng.pick([1.8e-5, 4.5e-4, 6.2e-8]);
        const acid = ka === 1.8e-5 ? "CH₃COOH" : ka === 4.5e-4 ? "HNO₂" : "H₂PO₄⁻";
        const ha = clean(rng, 0.1, 0.6, 2);
        const a = clean(rng, 0.1, 0.6, 2);
        const pH = -Math.log10(ka) + Math.log10(a / ha);
        return numeric("c16-p1", "Buffer pH", "Henderson–Hasselbalch", {
          prompt: `A buffer contains ${ha} M ${acid} and ${a} M of its conjugate base (Ka = ${ka.toExponential(1)}). Compute its pH.`,
          givens: `pH = pKa + log([A⁻]/[HA]) · pKa = ${(-Math.log10(ka)).toFixed(2)}`,
          answer: pH,
          sigFigs: 3,
          relTol: 0.01,
          tiers: [
            "Compute pKa first, then add the log of the base-to-acid ratio. Equal concentrations give pH = pKa exactly.",
            `pKa = −log(${ka.toExponential(1)}) = ${(-Math.log10(ka)).toFixed(3)}; ratio = ${a}/${ha} = ${(a / ha).toFixed(3)}.`,
            `pH = ${(-Math.log10(ka)).toFixed(2)} + log(${(a / ha).toFixed(3)}) = ${(-Math.log10(ka)).toFixed(2)} ${a / ha >= 1 ? "+" : "−"} ${Math.abs(Math.log10(a / ha)).toFixed(3)} = ${pH.toFixed(2)}.`,
          ],
          steps: [`pKa = ${(-Math.log10(ka)).toFixed(3)}`, `log([A⁻]/[HA]) = ${Math.log10(a / ha).toFixed(3)}`, `pH = ${pH.toFixed(3)}`],
          trap: "The ratio can be moles instead of molarity (same volume cancels) — that shortcut saves a lot of arithmetic.",
        });
      }),
      tpl("c16-p2", "Buffer response to added acid", "buffer capacity", 3, (rng) => {
        const ha = 0.25;
        const a = 0.25;
        const vol = 0.5;
        const added = clean(rng, 0.01, 0.06, 2);
        const ka = 1.8e-5;
        const nA = a * vol - added;
        const nHA = ha * vol + added;
        const pH = -Math.log10(ka) + Math.log10(nA / nHA);
        return numeric("c16-p2", "Buffer response to added acid", "buffer capacity", {
          prompt: `A 0.500 L buffer contains 0.25 M CH₃COOH and 0.25 M CH₃COO⁻. Adding ${added} mol of strong HCl converts acetate to acetic acid. Compute the new pH (Ka = 1.8 × 10⁻⁵).`,
          givens: `moles A⁻ = 0.125 − ${added} · moles HA = 0.125 + ${added} · volume cancels in the ratio`,
          answer: pH,
          sigFigs: 3,
          relTol: 0.01,
          tiers: [
            "Added H⁺ is consumed by the conjugate base: A⁻ decreases and HA increases by the same amount. Then use Henderson–Hasselbalch with MOLES.",
            `n(A⁻) = 0.25×0.5 − ${added} = ${(0.125 - added).toFixed(4)}; n(HA) = 0.125 + ${added} = ${(0.125 + added).toFixed(4)}.`,
            `pH = 4.745 + log(${(0.125 - added).toFixed(4)}/${(0.125 + added).toFixed(4)}) = ${pH.toFixed(3)} — a change of only ${Math.abs(4.745 - pH).toFixed(2)} pH units for ${added} mol of strong acid.`,
          ],
          steps: [`n(A⁻) = ${(0.125 - added).toFixed(4)} mol`, `n(HA) = ${(0.125 + added).toFixed(4)} mol`, `pH = 4.745 + log(ratio) = ${pH.toFixed(3)}`],
          trap: "The same acid in pure water would drop the pH by more than 3 units. That difference is the entire value of a buffer.",
        });
      }),
      tpl("c16-p3", "Molar solubility from Ksp", "solubility equilibria", 2, (rng) => {
        const pool = [
          { s: "AgCl", ksp: 1.8e-10, form: "s²", solve: (k: number) => Math.sqrt(k), ions: "Ag⁺ + Cl⁻" },
          { s: "PbCl₂", ksp: 1.6e-5, form: "4s³", solve: (k: number) => Math.cbrt(k / 4), ions: "Pb²⁺ + 2Cl⁻" },
          { s: "CaF₂", ksp: 3.5e-11, form: "4s³", solve: (k: number) => Math.cbrt(k / 4), ions: "Ca²⁺ + 2F⁻" },
          { s: "BaSO₄", ksp: 1.1e-10, form: "s²", solve: (k: number) => Math.sqrt(k), ions: "Ba²⁺ + SO₄²⁻" },
          { s: "Fe(OH)₃", ksp: 2.8e-39, form: "27s⁴", solve: (k: number) => Math.pow(k / 27, 0.25), ions: "Fe³⁺ + 3OH⁻" },
        ];
        const p = rng.pick(pool);
        const s = p.solve(p.ksp);
        return numeric("c16-p3", "Molar solubility from Ksp", "solubility equilibria", {
          prompt: `Compute the molar solubility of ${p.s} in pure water (Ksp = ${p.ksp.toExponential(1)}; dissociation: ${p.ions}).`,
          givens: `Ksp = ${p.form}`,
          answer: s,
          unit: "mol/L",
          sigFigs: 2,
          relTol: 0.04,
          tiers: [
            "Write the dissociation, let s be the molar solubility, express each ion concentration in terms of s, then substitute into Ksp.",
            `For ${p.s}: Ksp = ${p.form} = ${p.ksp.toExponential(1)} → solve for s.`,
            `s = ${s.toExponential(2)} M (from ${p.form}).`,
          ],
          steps: [`${p.s} ⇌ ${p.ions}`, `Ksp = ${p.form}`, `s = ${s.toExponential(2)} mol/L`],
          trap: "Do NOT compare solubilities directly from Ksp when the stoichiometries differ — Ag₂CrO₄ (Ksp 1.1 × 10⁻¹²) is more soluble than AgCl (1.8 × 10⁻¹⁰).",
        });
      }),
      tpl("c16-p4", "Will it precipitate?", "Q vs Ksp", 3, (rng) => {
        const v1 = rng.pick([100, 200, 250]);
        const v2 = rng.pick([100, 150, 250]);
        const m1 = clean(rng, 0.002, 0.02, 2);
        const m2 = clean(rng, 0.002, 0.02, 2);
        const totalV = v1 + v2;
        const ag = (m1 * v1) / totalV;
        const cl = (m2 * v2) / totalV;
        const Q = ag * cl;
        const ksp = 1.8e-10;
        const yes = Q > ksp;
        const opts = rng.shuffled([
          `Q = ${Q.toExponential(2)} ${yes ? ">" : "<"} Ksp = 1.8 × 10⁻¹⁰ → ${yes ? "AgCl precipitates" : "no precipitate"}`,
          `Q = ${Q.toExponential(2)} ${yes ? "<" : ">"} Ksp → ${yes ? "no precipitate" : "AgCl precipitates"}`,
          "Precipitation depends on temperature only, so it cannot be predicted from Q",
          "Both ions are soluble by rule, so nothing can precipitate",
        ]);
        return choice("c16-p4", "Will it precipitate?", "Q vs Ksp", {
          prompt: `Mix ${v1} mL of ${m1} M AgNO₃ with ${v2} mL of ${m2} M NaCl. Predict whether AgCl precipitates.`,
          choices: opts,
          answer: opts.indexOf(`Q = ${Q.toExponential(2)} ${yes ? ">" : "<"} Ksp = 1.8 × 10⁻¹⁰ → ${yes ? "AgCl precipitates" : "no precipitate"}`),
          tiers: [
            "Mixing changes both concentrations — dilute each by the TOTAL volume first.",
            `[Ag⁺] = ${m1}×${v1}/${totalV} = ${ag.toExponential(3)} M; [Cl⁻] = ${m2}×${v2}/${totalV} = ${cl.toExponential(3)} M; Q = [Ag⁺][Cl⁻].`,
            `Q = ${Q.toExponential(2)}, Ksp = 1.8 × 10⁻¹⁰ → ${yes ? "Q > Ksp, so AgCl precipitates until Q falls to Ksp" : "Q < Ksp, no solid forms"}.`,
          ],
          steps: [`[Ag⁺] = ${ag.toExponential(3)} M`, `[Cl⁻] = ${cl.toExponential(3)} M`, `Q = ${Q.toExponential(2)}`, `compare with Ksp = 1.8e-10 → ${yes ? "precipitate" : "no precipitate"}`],
          trap: "Forgetting the dilution on mixing is the most common error here: both concentrations fall when volumes combine.",
        });
      }),
      tpl("c16-p5", "Solubility and pH / complex ions", "factors affecting solubility", 2, (rng) => {
        const pool = [
          { q: "Which solid becomes much MORE soluble in dilute HCl than in pure water, and why?", a: "CaCO₃ — carbonate is the conjugate base of a weak acid, so H⁺ consumes CO₃²⁻ (forming HCO₃⁻ then CO₂ + H₂O), pulling the dissolution equilibrium right", wrong: ["AgCl — chloride complexes with H⁺", "BaSO₄ — sulfate is protonated by strong acid", "PbS — sulfides are unaffected by acid"] },
          { q: "Why does solid AgCl dissolve completely in aqueous ammonia?", a: "Ag⁺ forms the complex Ag(NH₃)₂⁺ with Kf = 1.7 × 10⁷, removing free Ag⁺ and driving dissolution forward", wrong: ["NH₃ is a strong base that neutralises the chloride", "Ammonia raises the temperature enough to increase Ksp", "NH₄⁺ precipitates the chloride as NH₄Cl"] },
          { q: "Why is Al(OH)₃ soluble in BOTH strong acid and strong base?", a: "It is amphoteric: acid protonates the hydroxide to Al³⁺(aq), while excess base forms the aluminate complex Al(OH)₄⁻", wrong: ["It is a molecular solid that dissolves in any polar liquid", "It decomposes to Al₂O₃ in both cases", "Its Ksp is so large that it is essentially soluble"] },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.a, ...p.wrong]);
        return choice("c16-p5", "Solubility and pH / complex ions", "factors affecting solubility", {
          prompt: p.q,
          choices: opts,
          answer: opts.indexOf(p.a),
          tiers: [
            "Solubility rises when something REMOVES one of the ions from solution: H⁺ removes anions of weak acids, ligands remove metal cations.",
            "Check whether the anion is the conjugate base of a weak acid, or whether the cation forms a stable complex.",
            p.a + ".",
          ],
          steps: [p.q, p.a],
          trap: "This is exactly how the qualitative-analysis cation tree works: acid, then base, then ammonia, then sulfide — each step removes a group.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — Blood at 7.40 and Water Without Lead",
    mystery: "Chemistry in Action (blood buffering): compute the bicarbonate ratio the patient needs, design the infusion, then use selective precipitation to clear the well of lead while keeping the calcium.",
    intro: [
      { s: "tala", t: "He is still breathing fast. His body is trying to blow off CO₂, which is the only lever he has left.", e: "grim" },
      { s: "kira", t: "Then we give him the other lever: bicarbonate. The blood buffer is CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻ with pKa 6.1, and at pH 7.40 the ratio [HCO₃⁻]/[CO₂] must be exactly 20:1.", e: "think" },
      { s: "bram", t: "Twenty to one? That is not a balance, that is a landslide.", e: "shock" },
      { s: "kira", t: "It is a buffer working one unit above its pKa, which is where blood deliberately sits — maximum capacity against the acid his tissues are making.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · the required buffer ratio",
        template: tpl("c16-b1", "Blood buffer ratio", "Henderson–Hasselbalch", 3, () => {
          const pKa = 6.1;
          const pH = 7.4;
          const ratio = Math.pow(10, pH - pKa);
          return numeric("c16-b1", "Blood buffer ratio", "Henderson–Hasselbalch", {
            prompt: `Using the bicarbonate system (pKa = ${pKa}), compute the [HCO₃⁻]/[H₂CO₃] ratio needed to hold blood at pH ${pH}.`,
            givens: `pH = pKa + log(ratio) → ratio = 10^(pH − pKa)`,
            answer: ratio,
            sigFigs: 2,
            relTol: 0.03,
            tiers: [
              "Rearrange Henderson–Hasselbalch and take the antilog. One pH unit above pKa means a ratio of 10.",
              `ratio = 10^(${pH} − ${pKa}) = 10^${(pH - pKa).toFixed(1)}.`,
              `ratio = ${ratio.toFixed(1)} — the classic 20:1 of arterial blood. At pH 7.20 it would be ${Math.pow(10, 7.2 - pKa).toFixed(1)}:1, which is why he is sick.`,
            ],
            steps: [`pH − pKa = ${(pH - pKa).toFixed(1)}`, `ratio = 10^${(pH - pKa).toFixed(1)} = ${ratio.toFixed(1)}`],
            trap: "The lungs control the CO₂ (acid) side and the kidneys the bicarbonate (base) side — that is why breathing rate is a pH control.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · the bicarbonate dose",
        template: tpl("c16-b2", "Corrective dose", "buffer calculation", 3, () => {
          const bloodL = 5.0;
          const hco3 = 0.024;
          const target = 0.028;
          const dose = (target - hco3) * bloodL * 84.01;
          return numeric("c16-b2", "Corrective dose", "buffer calculation", {
            prompt: `The patient has ${bloodL.toFixed(1)} L of blood at [HCO₃⁻] = ${(hco3 * 1000).toFixed(0)} mmol/L and needs ${(target * 1000).toFixed(0)} mmol/L. Compute the mass of NaHCO₃ (M = 84.01 g/mol) to infuse, in grams.`,
            givens: `Δ[HCO₃⁻] = ${(target - hco3).toFixed(3)} mol/L`,
            answer: dose,
            unit: "g",
            sigFigs: 2,
            relTol: 0.04,
            tiers: [
              "Find the concentration deficit, multiply by blood volume to get moles, then convert to grams.",
              `moles = (${target} − ${hco3}) × ${bloodL.toFixed(1)}; mass = moles × 84.01.`,
              `moles = ${((target - hco3) * bloodL).toFixed(3)} → mass = ${dose.toFixed(2)} g (in practice given as a slow isotonic infusion, never as a bolus).`,
            ],
            steps: [`Δ = ${(target - hco3).toFixed(3)} mol/L`, `n = ${(target - hco3).toFixed(3)} × ${bloodL.toFixed(1)} = ${((target - hco3) * bloodL).toFixed(3)} mol`, `m = ${dose.toFixed(2)} g`],
            trap: "Rapid bicarbonate pushes CO₂ into cells and can worsen intracellular acidosis — rate matters as much as dose.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 3 · clearing the well",
        template: tpl("c16-b3", "Selective sulfide precipitation", "fractional precipitation", 3, () => {
          const kspPbS = 8.0e-28;
          const s2 = 1e-6;
          const pb = kspPbS / s2;
          return numeric("c16-b3", "Selective sulfide precipitation", "fractional precipitation", {
            prompt: `To remove lead without touching calcium, sulfide is dosed to leave [S²⁻] = ${s2.toExponential(0)} M. With Ksp(PbS) = ${kspPbS.toExponential(0)}, compute the residual [Pb²⁺] left in solution, in M.`,
            givens: `Ksp = [Pb²⁺][S²⁻] → [Pb²⁺] = Ksp/[S²⁻]`,
            answer: pb,
            unit: "M",
            sigFigs: 1,
            relTol: 0.05,
            tiers: [
              "Rearrange the Ksp expression: the sulfide concentration you leave behind fixes how much lead can stay dissolved.",
              `[Pb²⁺] = ${kspPbS.toExponential(0)}/${s2.toExponential(0)}.`,
              `[Pb²⁺] = ${pb.toExponential(1)} M ≈ ${(pb * 207.2 * 1e6).toFixed(2)} µg/L — well below the 10 µg/L drinking-water limit. CaS is far more soluble, so the calcium stays.`,
            ],
            steps: [`[Pb²⁺] = Ksp/[S²⁻]`, `= ${kspPbS.toExponential(0)}/${s2.toExponential(0)}`, `= ${pb.toExponential(1)} M`],
            trap: "Sulfide dosing must be controlled: excess H₂S is itself toxic and smells at parts-per-billion levels.",
          });
        }),
      },
    ],
    outro: [
      { s: "tala", t: "He is sitting up and arguing about grain prices. That is how I know his pH is back.", e: "calm" },
      { s: "kira", t: "And the well reads below ten micrograms of lead per litre with the calcium intact. Buffers and Ksp — two equilibrium constants doing medicine and civil engineering in the same afternoon.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Bicarbonate Buffer Ward & Selective Precipitation Plant. Element badges: Ca, Pb, Ba." },
    ],
    reward: "Bicarbonate Buffer Ward & Selective Precipitation Plant",
  },
};

/* ─────── CHAPTER 17 · ENTROPY, GIBBS ENERGY AND EQUILIBRIUM ─────────────── */

const ch17: Chapter = {
  id: 17,
  arc: 4,
  title: "Entropy, Gibbs Energy, and Equilibrium",
  subtitle: "Optimise the heat engine and explain why a stretched rubber band snaps back",
  crisis:
    "The Kingdom's first steam engine wastes two-thirds of its fuel and nobody can say why. Meanwhile a salvaged rubber band snaps back when released and contracts when heated — behaviour that seems to violate intuition about energy. Both are entropy questions, and both are worth a season of grain.",
  invention: {
    name: "Heat-Engine Efficiency Ledger & Entropy Bench",
    icon: "♨️",
    desc: "A Carnot-reference ledger for every engine in the Kingdom plus a bench that measures ΔH and ΔS of elastomers directly.",
  },
  prerequisites: [16],
  elementBadges: ["S", "O", "H"],
  sections: [
    "17.1 Spontaneous processes and the direction of time",
    "17.2 Entropy and microstates: S = k ln W; the statistical meaning of disorder",
    "17.3 The second law (ΔS_univ > 0) and the third law (S = 0 for a perfect crystal at 0 K)",
    "17.4 Standard entropies and calculating ΔS° of reaction",
    "17.5 Gibbs free energy: ΔG = ΔH − TΔS and the four sign cases",
    "17.6 ΔG = ΔG° + RT ln Q and ΔG° = −RT ln K",
    "17.7 Temperature dependence of spontaneity; the crossover temperature T = ΔH/ΔS",
    "17.8 Coupled reactions in living systems (ATP hydrolysis driving biosynthesis)",
  ],
  equations: [
    { eq: "S = k ln W", name: "Boltzmann entropy", note: "k = 1.381 × 10⁻²³ J/K; W = number of microstates." },
    { eq: "ΔS_univ = ΔS_sys + ΔS_surr > 0", name: "Second law", note: "ΔS_surr = −ΔH_sys/T for a constant-pressure process." },
    { eq: "ΔG = ΔH − TΔS", name: "Gibbs energy", note: "ΔG < 0 spontaneous; = 0 at equilibrium; > 0 non-spontaneous." },
    { eq: "ΔG° = −RT ln K", name: "Equilibrium link", note: "The bridge between thermodynamics and the equilibrium constant." },
    { eq: "ΔG = ΔG° + RT ln Q", name: "Non-standard conditions", note: "At equilibrium Q = K and ΔG = 0, which proves the equation above." },
    { eq: "ΔG° = ΔH° − TΔS°", name: "Temperature crossover", note: "T_cross = ΔH°/ΔS° where ΔG° changes sign." },
  ],
  vocab: [
    { term: "Spontaneous", def: "Occurs without continuous outside intervention — says nothing about SPEED." },
    { term: "Microstate W", def: "A specific arrangement of energy and particles; more microstates means higher entropy." },
    { term: "State function", def: "Path-independent: ΔS and ΔG depend only on initial and final states." },
    { term: "Coupled reaction", def: "A thermodynamically unfavourable process driven by a favourable one sharing an intermediate (ATP)." },
    { term: "Third law", def: "A perfect crystal at 0 K has zero entropy; this gives absolute entropies, unlike enthalpies." },
  ],
  traps: [
    "Spontaneous ≠ fast. Diamond → graphite is spontaneous and takes geological time.",
    "ΔS° of reaction uses PRODUCTS minus REACTANTS (same order as ΔH°).",
    "ΔG° = −RT ln K requires R = 8.314 J and ΔG in JOULES, not kJ — the 1000× trap.",
    "For ΔH > 0 and ΔS > 0, the reaction is spontaneous only ABOVE T = ΔH/ΔS.",
    "A stretched rubber band CONTRACTS when heated because its restoring force is entropic (ΔS < 0 on stretching), not energetic.",
    "ΔS_surr = −ΔH_sys/T carries the opposite sign of the system's enthalpy change.",
  ],
  coldOpen: [
    { s: "bram", t: "The engine burns three carts of charcoal and moves one cart of water. Where does the rest of the heat GO?", e: "angry" },
    { s: "kira", t: "Into entropy. No engine can convert heat completely into work, because heat is energy spread randomly over microstates and work is energy moving in one direction. Some must be dumped to the cold reservoir.", e: "think" },
    { s: "tala", t: "And the rubber band? It gets warmer when I stretch it and it CONTRACTS when I heat it. That is backwards.", e: "think" },
    { s: "kira", t: "It is exactly forwards — for entropy. A stretched polymer chain is ORDERED, so stretching reduces entropy; releasing restores disorder, and heat helps it do that. The rubber band is an entropy engine, and it is the same equation that runs your steam engine.", e: "hype" },
    { s: "bram", t: "WAIT — WHY does the universe care about arrangements at all?", e: "shock" },
    { s: "kira", t: "Because there are overwhelmingly more disordered arrangements than ordered ones. Random motion finds them. That is not a preference, it is arithmetic.", e: "think" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "Push ΔH and ΔS on the Gibbs plot until the line crosses zero, then read the crossover temperature — that is the moment a reaction changes from impossible to inevitable.", e: "hype" }],
    sims: [
      { id: "plot", variant: "gibbs", title: "Gibbs Crossover Explorer", why: "ΔG = ΔH − TΔS drawn live with the temperature where spontaneity flips marked." },
      { id: "gas", variant: "kmt", title: "Microstate Box", why: "Watch particles spread to fill available volume — entropy as counting arrangements." },
    ],
    objectives: [
      { id: SIM_GOALS.plot[2], text: "Find T where ΔG = 0 by adjusting ΔH and ΔS, and confirm T = ΔH/ΔS.", sim: "plot" },
      { id: SIM_GOALS.plot[1], text: "Tag the spontaneous region of the curve and state the sign combination that makes it spontaneous at all temperatures.", sim: "plot" },
      { id: SIM_GOALS.gas[2], text: "Expand the box and connect the pressure fall to the entropy rise of the gas.", sim: "gas" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Give me the engine audit procedure. I want to know which of our four engines is worth fuel and which is a charcoal bonfire.", e: "smug" }],
    puzzle: {
      kind: "sequence",
      brief: "Audit a steam engine thermodynamically, in order.",
      steps: [
        "1. Measure the boiler temperature T_hot and the condenser/exhaust temperature T_cold in kelvin.",
        "2. Compute the Carnot ceiling: η_max = 1 − T_cold/T_hot.",
        "3. Measure the actual work output and heat input to get η_actual.",
        "4. Compare η_actual with η_max to find the irreversibility (friction, leaks, incomplete combustion).",
        "5. Compute ΔS_univ per cycle to confirm no engine exceeds the second law.",
        "6. Raise T_hot or lower T_cold — the only two levers that improve the ceiling.",
      ],
      shuffled: [
        "4. Compare η_actual with η_max to find the irreversibility (friction, leaks, incomplete combustion).",
        "1. Measure the boiler temperature T_hot and the condenser/exhaust temperature T_cold in kelvin.",
        "6. Raise T_hot or lower T_cold — the only two levers that improve the ceiling.",
        "2. Compute the Carnot ceiling: η_max = 1 − T_cold/T_hot.",
        "5. Compute ΔS_univ per cycle to confirm no engine exceeds the second law.",
        "3. Measure the actual work output and heat input to get η_actual.",
      ],
      trap: "Improving lubrication raises η_actual toward the ceiling but can never raise the ceiling itself — only temperature can do that.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "Entropy. You have invented a name for laziness and called it a law.", e: "smug" }, { s: "kira", t: "Laziness does not predict the boiling point of water at altitude or the maximum efficiency of your forge. Entropy predicts both, to three significant figures.", e: "hype" }],
    problems: [
      tpl("c17-p1", "ΔG at a given temperature", "Gibbs energy", 2, (rng) => {
        const dH = rng.pick([-92, 180, -46, 57, -110]);
        const dS = rng.pick([-0.198, 0.165, -0.099, 0.175, -0.137]);
        const T = rng.pick([298, 400, 700, 1000]);
        const dG = dH - T * dS;
        return numeric("c17-p1", "ΔG at a given temperature", "Gibbs energy", {
          prompt: `For a reaction with ΔH° = ${dH} kJ/mol and ΔS° = ${(dS * 1000).toFixed(0)} J/(mol·K), compute ΔG° at ${T} K in kJ/mol and state whether it is spontaneous.`,
          givens: `ΔG° = ΔH° − TΔS° · keep units consistent (kJ vs J!)`,
          answer: dG,
          unit: "kJ/mol",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Convert ΔS to kJ/(mol·K) before multiplying, or convert ΔH to J. The classic error is mixing the two.",
            `ΔS = ${dS.toFixed(4)} kJ/(mol·K); ΔG = ${dH} − ${T} × ${dS.toFixed(4)}.`,
            `ΔG = ${dH} − ${(T * dS).toFixed(2)} = ${dG.toFixed(2)} kJ/mol → ${dG < 0 ? "spontaneous" : "non-spontaneous"} at ${T} K.`,
          ],
          steps: [`ΔS = ${(dS * 1000).toFixed(1)} J = ${dS.toFixed(4)} kJ/(mol·K)`, `TΔS = ${(T * dS).toFixed(2)} kJ`, `ΔG = ${dH} − ${(T * dS).toFixed(2)} = ${dG.toFixed(2)} kJ/mol`],
          trap: dH < 0 && dS < 0 ? "Exothermic with falling entropy: spontaneous only at LOW temperature." : dH > 0 && dS > 0 ? "Endothermic with rising entropy: spontaneous only at HIGH temperature." : "This sign combination is spontaneous at all temperatures or at none.",
        });
      }),
      tpl("c17-p2", "Crossover temperature", "spontaneity temperature", 2, (rng) => {
        const dH = rng.pick([40.7, 90.2, 131, 178]);
        const dS = rng.pick([0.109, 0.198, 0.134, 0.161]);
        const T = dH / dS;
        return numeric("c17-p2", "Crossover temperature", "spontaneity temperature", {
          prompt: `A reaction has ΔH° = +${dH} kJ/mol and ΔS° = +${(dS * 1000).toFixed(0)} J/(mol·K). Above what temperature (K) does it become spontaneous?`,
          givens: `ΔG = 0 when T = ΔH/ΔS`,
          answer: T,
          unit: "K",
          sigFigs: 3,
          tiers: [
            "Both terms are positive, so temperature decides. Set ΔG = 0 and solve for T.",
            `T = ${dH} kJ / ${dS.toFixed(4)} kJ·K⁻¹ (convert ΔS to kJ first!).`,
            `T = ${T.toFixed(1)} K — above this the TΔS term wins and the reaction runs on its own.`,
          ],
          steps: [`ΔS = ${dS.toFixed(4)} kJ/(mol·K)`, `T = ΔH/ΔS = ${dH}/${dS.toFixed(4)}`, `= ${T.toFixed(1)} K`],
          trap: "Below the crossover the reaction is non-spontaneous in the forward direction but spontaneous in REVERSE — the same equation, opposite sign.",
        });
      }),
      tpl("c17-p3", "K from ΔG°", "thermodynamic equilibrium", 3, (rng) => {
        const dG = rng.pick([-33.3, -8.9, 5.4, -16.7, 12.0]);
        const T = rng.pick([298, 500, 700]);
        const K = Math.exp((-dG * 1000) / (R * T));
        return numeric("c17-p3", "K from ΔG°", "thermodynamic equilibrium", {
          prompt: `Compute the equilibrium constant K at ${T} K for a reaction with ΔG° = ${dG} kJ/mol. (Enter as a coefficient × power of ten, e.g. 3.2e5 or 3.2 × 10^5.)`,
          givens: `ΔG° = −RT ln K → K = e^(−ΔG°/RT) · R = 8.314 J/(mol·K)`,
          answer: K,
          sigFigs: 2,
          relTol: 0.1,
          tiers: [
            "Convert ΔG° to JOULES first — this is where the 1000× error lives.",
            `K = exp(−(${dG} × 1000)/(8.314 × ${T})).`,
            `exponent = ${(-dG * 1000 / (R * T)).toFixed(3)} → K = ${K.toExponential(2)}. ${K > 1 ? "Products favoured." : "Reactants favoured."}`,
          ],
          steps: [`ΔG° = ${dG * 1000} J/mol`, `−ΔG°/RT = ${(-dG * 1000 / (R * T)).toFixed(4)}`, `K = e^that = ${K.toExponential(3)}`],
          trap: "A ΔG° of −5.7 kJ/mol at 298 K gives K = 10 exactly. Every −5.7 kJ is one power of ten.",
        });
      }),
      tpl("c17-p4", "Entropy change predictions", "entropy", 1, (rng) => {
        const pool = [
          { p: "H₂O(l) → H₂O(g)", s: "increases", why: "A liquid becomes a gas: vastly more positional microstates and more translational freedom." },
          { p: "N₂(g) + 3H₂(g) → 2NH₃(g)", s: "decreases", why: "4 mol of gas become 2 mol: fewer particles means fewer ways to distribute energy." },
          { p: "NaCl(s) → NaCl(aq)", s: "increases", why: "A rigid lattice disperses into mobile hydrated ions (though water ordering partially offsets it)." },
          { p: "2 O₃(g) → 3 O₂(g)", s: "increases", why: "More gas moles on the product side." },
          { p: "Ag⁺(aq) + Cl⁻(aq) → AgCl(s)", s: "decreases", why: "Free ions become an ordered crystal; released water molecules partly compensate but not enough." },
          { p: "stretching a rubber band", s: "decreases", why: "Polymer chains align, reducing the number of conformations — which is why releasing it is spontaneous and heating makes it contract." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.s, p.s === "increases" ? "decreases" : "increases", "no change", "cannot be predicted without ΔH"]);
        return choice("c17-p4", "Entropy change predictions", "entropy", {
          prompt: `Predict the sign of ΔS for the system in: ${p.p}`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(p.s),
          tiers: [
            "Count the ways energy and matter can be arranged: gas > liquid > solid; more moles > fewer moles; mixed > separated; coiled > aligned.",
            `Look for a phase change or a change in the number of gas moles in ${p.p}.`,
            p.why + ` → ΔS ${p.s}.`,
          ],
          steps: [p.p, p.why, `ΔS ${p.s}`],
          trap: "Dissolving can DECREASE total entropy when a highly charged ion orders a lot of water (e.g. Al³⁺, Mg²⁺).",
        });
      }),
      tpl("c17-p5", "Coupled reactions and ATP", "bioenergetics", 3, (rng) => {
        const atp = -30.5;
        const needed = rng.pick([14.2, 22.0, 33.0]);
        const n = Math.ceil(needed / Math.abs(atp));
        const total = n * atp + needed;
        return numeric("c17-p5", "Coupled reactions and ATP", "bioenergetics", {
          prompt: `A biosynthetic step has ΔG° = +${needed} kJ/mol. ATP hydrolysis provides ΔG° = ${atp} kJ/mol. What is the MINIMUM number of ATP molecules that must be hydrolysed to drive it, and what is the net ΔG° for the coupled reaction?`,
          givens: `coupled ΔG° = ΔG°_biosynthesis + n × ΔG°_ATP`,
          answer: n,
          sigFigs: 2,
          relTol: 0.001,
          tiers: [
            "Coupling means adding the free energies. Find the smallest integer n that makes the sum negative.",
            `n ≥ ${needed}/${Math.abs(atp)} = ${(needed / Math.abs(atp)).toFixed(2)} → round UP to an integer.`,
            `n = ${Math.ceil(needed / Math.abs(atp))} ATP; net ΔG° = ${needed} + (${n} × ${atp}) = ${total.toFixed(1)} kJ/mol < 0, so the coupled process runs.`,
          ],
          steps: [`ratio = ${needed}/${Math.abs(atp)} = ${(needed / Math.abs(atp)).toFixed(3)}`, `n = ceil = ${n}`, `net ΔG° = ${(n * atp + needed).toFixed(1)} kJ/mol`],
          trap: "Cells actually run ATP hydrolysis far from standard conditions, so the real ΔG is about −50 kJ/mol — cells get more work per ATP than ΔG° suggests.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Engine and the Rubber Band",
    mystery: "Chemistry in Action: audit the Kingdom's steam engine against its Carnot ceiling, and explain the rubber band's contraction on heating with ΔG = ΔH − TΔS. Two apparently unrelated machines, one equation.",
    intro: [
      { s: "bram", t: "Three carts of charcoal for one cart of water. And this rubber band contracts when I hold it near the fire. Explain both or I am burning the engine for scrap.", e: "angry" },
      { s: "kira", t: "Both are entropy. The engine dumps heat it cannot convert; the rubber band releases the order you forced into it. Give me two temperatures and one stretch and I will give you the numbers.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · the Carnot ceiling",
        template: tpl("c17-b1", "Maximum engine efficiency", "second law", 3, () => {
          const th = 623;
          const tc = 313;
          const eta = (1 - tc / th) * 100;
          return numeric("c17-b1", "Maximum engine efficiency", "second law", {
            prompt: `The boiler runs at ${th} K and the exhaust condenses at ${tc} K. Compute the maximum possible (Carnot) efficiency as a percentage.`,
            givens: `η_max = 1 − T_cold/T_hot (temperatures in KELVIN)`,
            answer: eta,
            unit: "%",
            sigFigs: 3,
            tiers: [
              "No engine can be more efficient than a reversible one operating between the same two temperatures — this is the second law in engineering form.",
              `η = 1 − ${tc}/${th}.`,
              `η = 1 − ${(tc / th).toFixed(4)} = ${(1 - tc / th).toFixed(4)} = ${eta.toFixed(1)} %. Anything worse is friction, leaks or lost combustion.`,
            ],
            steps: [`η_max = 1 − ${tc}/${th}`, `= ${eta.toFixed(1)} %`, "actual engines reach roughly half the Carnot value"],
            trap: "Using °C instead of K here gives an efficiency above 100 % — a perpetual motion machine on paper.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · the rubber band's ΔG",
        template: tpl("c17-b2", "Elastomer thermodynamics", "ΔG = ΔH − TΔS", 3, () => {
          const dH = 1.5;
          const dS = -0.0062;
          const T = 350;
          const dG = dH - T * dS;
          return numeric("c17-b2", "Elastomer thermodynamics", "ΔG = ΔH − TΔS", {
            prompt: `Stretching a rubber band has ΔH = +${dH} kJ/mol and ΔS = ${(dS * 1000).toFixed(1)} J/(mol·K). Compute ΔG at ${T} K and explain why heating a stretched band makes it contract.`,
            givens: `ΔG = ΔH − TΔS`,
            answer: dG,
            unit: "kJ/mol",
            sigFigs: 3,
            tiers: [
              "Stretching is endothermic here and ENTROPY-DECREASING, so the −TΔS term is positive and grows with temperature.",
              `ΔG = ${dH} − ${T} × (${dS}) = ${dH} + ${Math.abs(T * dS).toFixed(2)}.`,
              `ΔG = ${dG.toFixed(2)} kJ/mol > 0: stretching is non-spontaneous and MORE so when hot. Therefore the reverse — contraction — becomes more favourable as T rises.`,
            ],
            steps: [`TΔS = ${T} × ${dS} = ${(T * dS).toFixed(3)} kJ/mol`, `ΔG = ${dH} − (${(T * dS).toFixed(3)}) = ${dG.toFixed(2)} kJ/mol`, "positive and larger at high T → contraction favoured when heated"],
            trap: "This is the opposite of a metal spring, where the restoring force is energetic (enthalpic). Elastomers are entropic springs.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · engine improvement plan",
        puzzle: {
          kind: "sequence",
          brief: "Rank and apply the changes that actually raise useful work output.",
          steps: [
            "1. Raise boiler temperature (raises the Carnot ceiling) within material limits.",
            "2. Lower condenser temperature with better cooling water flow.",
            "3. Insulate the steam lines to cut irreversible heat loss.",
            "4. Recover exhaust heat to preheat the feed water (a regenerator).",
            "5. Reduce mechanical friction and steam leaks.",
            "6. Re-audit η_actual against η_max after each change.",
          ],
          shuffled: [
            "4. Recover exhaust heat to preheat the feed water (a regenerator).",
            "1. Raise boiler temperature (raises the Carnot ceiling) within material limits.",
            "6. Re-audit η_actual against η_max after each change.",
            "3. Insulate the steam lines to cut irreversible heat loss.",
            "5. Reduce mechanical friction and steam leaks.",
            "2. Lower condenser temperature with better cooling water flow.",
          ],
          trap: "Only steps 1 and 2 raise the CEILING. Steps 3–5 move you toward it. Confusing the two wastes a season of charcoal.",
        },
      },
    ],
    outro: [
      { s: "bram", t: "Hotter boiler, colder condenser, insulated pipes. Fuel use is down a third and the rubber band is not magic. I am keeping the engine.", e: "calm" },
      { s: "kira", t: "Entropy: the only law that tells you which way time runs, and it just paid for itself in charcoal.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Heat-Engine Efficiency Ledger & Entropy Bench. Element badges: S, O, H." },
    ],
    reward: "Heat-Engine Efficiency Ledger & Entropy Bench",
  },
};

/* ─────────────────── CHAPTER 18 · ELECTROCHEMISTRY ──────────────────────── */

const ch18: Chapter = {
  id: 18,
  arc: 4,
  title: "Electrochemistry",
  subtitle: "Electrify the Kingdom — from a potato cell to aluminium smelting",
  crisis:
    "The harbour's iron pilings are being eaten alive where they touch salvaged copper, and the Kingdom has no power at all. You need a battery (Cu/Zn), an understanding of why the pilings corrode (galvanic couples), a way to protect them (sacrificial anodes), and eventually an electrolytic plant to smelt aluminium and plate tools.",
  invention: {
    name: "Voltaic Grid, Sacrificial Anode Program & Electrolytic Plating Shop",
    icon: "🔋",
    desc: "Banked Daniell cells driving the first grid, zinc blocks bolted to every iron piling, and a plating bath for tools and reflectors.",
  },
  prerequisites: [17],
  elementBadges: ["Zn", "Cu", "Al", "Ag"],
  sections: [
    "18.1 Balancing redox equations in acidic and basic solution (half-reaction method)",
    "18.2 Galvanic/voltaic cells, cell notation and the salt bridge",
    "18.3 Standard reduction potentials and E°cell = E°cathode − E°anode",
    "18.4 ΔG° = −nFE° and the relation to K",
    "18.5 The Nernst equation, concentration cells and non-standard conditions",
    "18.6 Batteries (Leclanché, alkaline, lead-acid, lithium) and fuel cells",
    "18.7 Corrosion and its prevention: sacrificial anodes, galvanising, passivation",
    "18.8 Electrolysis and Faraday's laws: Q = It, m = ItM/(nF)",
  ],
  equations: [
    { eq: "E°cell = E°cathode − E°anode", name: "Cell potential", note: "Both values as REDUCTION potentials; do not flip signs manually as well as subtracting." },
    { eq: "ΔG° = −nFE°", name: "Free energy from potential", note: "n = moles of electrons transferred; F = 96 485 C/mol." },
    { eq: "E° = (RT/nF) ln K = (0.0257/n) ln K", name: "Potential and K", note: "At 298 K, E° = (0.0592/n) log K." },
    { eq: "E = E° − (0.0592/n) log Q", name: "Nernst equation (298 K)", note: "Concentration cells have E° = 0 and still produce voltage." },
    { eq: "Q = I·t", name: "Charge", note: "1 A = 1 C/s; the basis of all electrolysis stoichiometry." },
    { eq: "m = I·t·M/(n·F)", name: "Faraday's law", note: "Mass deposited or dissolved; n is the electrons per ion." },
  ],
  vocab: [
    { term: "Anode / cathode", def: "Site of oxidation / reduction — in BOTH galvanic and electrolytic cells. The sign of the electrode differs between the two." },
    { term: "Salt bridge", def: "Completes the circuit by ion migration; without it charge builds up and the cell stops." },
    { term: "Cell notation", def: "anode | anode ion || cathode ion | cathode (oxidation on the left)." },
    { term: "Sacrificial anode", def: "A more active metal (Zn, Mg) that oxidises in place of the protected iron." },
    { term: "Overvoltage", def: "Extra potential needed beyond the thermodynamic value, especially for gas evolution — it is why NaCl(aq) electrolysis gives Cl₂ rather than O₂." },
  ],
  traps: [
    "E° values are INTENSIVE: doubling the equation does not double E°, but it does double n in ΔG° = −nFE°.",
    "In a galvanic cell the anode is NEGATIVE; in an electrolytic cell the anode is POSITIVE. Oxidation is always at the anode.",
    "Subtracting reduction potentials already accounts for the flip — do not also reverse a sign.",
    "In aqueous electrolysis, water can be oxidised or reduced instead of the solute; check the potentials (and overvoltages).",
    "Corrosion of iron needs BOTH oxygen and water; dry air or oxygen-free water stops it.",
  ],
  coldOpen: [
    { s: "bram", t: "The harbour pilings are half gone where the copper sheathing touches them. Copper is noble! It should protect the iron!", e: "angry" },
    { s: "kira", t: "Copper protects nothing — it is the CATHODE of a giant galvanic cell, and your iron is the anode. You have built a battery out of a harbour and the iron is paying for it.", e: "think" },
    { s: "tala", t: "Then bolt something cheaper to the pilings.", e: "think" },
    { s: "kira", t: "Zinc. More active than iron, so it oxidises instead. A sacrificial anode — it dies so the piling lives, and we replace a block of zinc instead of a pier.", e: "hype" },
    { s: "bram", t: "WAIT — WHY do the electrons move through the metal at all? Why not just sit there?", e: "shock" },
    { s: "kira", t: "Because zinc's electrons are held less tightly than copper's. The potential difference is real: 1.10 V for Zn/Cu, measurable with a voltmeter you can build from a lemon and two coins.", e: "hype" },
  ],
  discovery: {
    intro: [{ s: "kira", t: "Build the cell in the simulator: swap electrodes, change concentrations and watch Nernst move the voltage, then pull the salt bridge and watch it die.", e: "think" }],
    sims: [
      { id: "cell", variant: "galvanic", title: "Galvanic Cell", why: "Dissolving anode, growing cathode, electrons along the wire, ion migration in the salt bridge, and a live Nernst readout." },
      { id: "cell", variant: "electrolytic", title: "Electrolysis & Faraday's Law", why: "Force a non-spontaneous reaction with current and compute deposited mass from Q = It." },
    ],
    objectives: [
      { id: SIM_GOALS.cell[0], text: "Build a spontaneous cell (E° > 0) and confirm electrons flow anode → cathode through the wire.", sim: "cell" },
      { id: SIM_GOALS.cell[2], text: "Change one ion concentration and move E off E° by at least 0.02 V — Nernst in action.", sim: "cell" },
      { id: SIM_GOALS.cell[1], text: "Remove the salt bridge and observe the cell die from charge buildup, then restore it.", sim: "cell" },
    ],
  },
  crafting: {
    intro: [{ s: "tala", t: "Plate the reflector dishes before the rainy season. I want thickness, adhesion and a current bill I can afford.", e: "smug" }],
    puzzle: {
      kind: "redox",
      brief: "Balance the dichromate–iron redox reaction used to assay the plating bath, in acidic solution.",
      medium: "acidic",
      unbalanced: "Cr₂O₇²⁻ + Fe²⁺ + H⁺ → Cr³⁺ + Fe³⁺ + H₂O",
      halfOx: "Fe²⁺ → Fe³⁺ + e⁻  (×6)",
      halfRed: "Cr₂O₇²⁻ + 14 H⁺ + 6 e⁻ → 2 Cr³⁺ + 7 H₂O",
      balanced: "Cr₂O₇²⁻ + 6 Fe²⁺ + 14 H⁺ → 2 Cr³⁺ + 6 Fe³⁺ + 7 H₂O",
      coefficients: { species: ["Cr₂O₇²⁻", "Fe²⁺", "H⁺", "Cr³⁺", "Fe³⁺", "H₂O"], split: 3, solution: [1, 6, 14, 2, 6, 7] },
      trap: "Six electrons: two Cr(VI) each gaining three. Balance oxygen with H₂O, hydrogen with H⁺, and charge with electrons — in that order.",
    },
  },
  arena: {
    intro: [{ s: "vex", t: "You propose to store lightning in jars of copper and zinc.", e: "smug" }, { s: "kira", t: "Not store — CONVERT. A galvanic cell turns the free energy of a spontaneous redox reaction directly into electrical work, at an efficiency no steam engine can match.", e: "hype" }],
    problems: [
      tpl("c18-p1", "Standard cell potential", "E°cell", 2, (rng) => {
        const pairs = [
          { an: "Zn", anE: -0.76, cat: "Cu", catE: 0.34 },
          { an: "Mg", anE: -2.37, cat: "Ag", catE: 0.8 },
          { an: "Fe", anE: -0.44, cat: "Cu", catE: 0.34 },
          { an: "Al", anE: -1.66, cat: "Ni", catE: -0.25 },
          { an: "Zn", anE: -0.76, cat: "Ag", catE: 0.8 },
        ];
        const p = rng.pick(pairs);
        const e = p.catE - p.anE;
        return numeric("c18-p1", "Standard cell potential", "E°cell", {
          prompt: `A cell is built with a ${p.an} anode (E° = ${p.anE} V) and a ${p.cat} cathode (E° = ${p.catE} V). Compute E°cell in volts and state whether the cell is galvanic or electrolytic.`,
          givens: `E°cell = E°cathode − E°anode`,
          answer: e,
          unit: "V",
          sigFigs: 3,
          relTol: 0.01,
          tiers: [
            "Both tabulated values are REDUCTION potentials. Subtract the anode's from the cathode's — do not also flip a sign.",
            `E°cell = ${p.catE} − (${p.anE}) = ${p.catE} + ${Math.abs(p.anE)}.`,
            `E°cell = ${e.toFixed(2)} V > 0 → spontaneous → a GALVANIC cell that can do work.`,
          ],
          steps: [`E°cell = E°cat − E°an`, `= ${p.catE} − (${p.anE})`, `= +${e.toFixed(2)} V (galvanic)`],
          trap: "A negative E°cell means the reaction as written is non-spontaneous; the reverse reaction would be spontaneous.",
        });
      }),
      tpl("c18-p2", "ΔG° from E°cell", "thermodynamics of cells", 2, (rng) => {
        const e = clean(rng, 0.4, 2.4, 3);
        const n = rng.pick([1, 2, 3, 6]);
        const dG = (-n * F * e) / 1000;
        return numeric("c18-p2", "ΔG° from E°cell", "thermodynamics of cells", {
          prompt: `A cell has E°cell = ${e} V with n = ${n} electrons transferred. Compute ΔG° in kJ/mol.`,
          givens: `ΔG° = −nFE° · F = 96 485 C/mol`,
          answer: dG,
          unit: "kJ/mol",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Multiply n, F and E°, then convert joules to kilojoules. The negative sign means spontaneous.",
            `ΔG° = −${n} × 96485 × ${e} J/mol.`,
            `ΔG° = ${(-n * F * e).toFixed(0)} J/mol = ${dG.toFixed(1)} kJ/mol.`,
          ],
          steps: [`ΔG° = −nFE°`, `= −${n} × 96485 × ${e}`, `= ${dG.toFixed(1)} kJ/mol`],
          trap: "E° is intensive but ΔG° is extensive: doubling the balanced equation doubles n and ΔG° while E° stays the same.",
        });
      }),
      tpl("c18-p3", "Nernst equation", "non-standard conditions", 3, (rng) => {
        const e0 = 1.1;
        const zn = rng.pick([0.01, 0.1, 1.0, 2.0]);
        const cu = rng.pick([0.01, 0.1, 1.0, 2.0]);
        const q = zn / cu;
        const e = e0 - (0.0592 / 2) * Math.log10(q);
        return numeric("c18-p3", "Nernst equation", "non-standard conditions", {
          prompt: `For the Daniell cell Zn|Zn²⁺(${zn} M)||Cu²⁺(${cu} M)|Cu with E° = ${e0} V, compute the cell potential at 298 K.`,
          givens: `E = E° − (0.0592/n) log Q · Q = [Zn²⁺]/[Cu²⁺] · n = 2`,
          answer: e,
          unit: "V",
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Q for this cell is [Zn²⁺]/[Cu²⁺] — products over reactants of Zn + Cu²⁺ → Zn²⁺ + Cu. Solids are omitted.",
            `Q = ${zn}/${cu} = ${q.toFixed(3)}; E = 1.10 − (0.0592/2)·log(${q.toFixed(3)}).`,
            `log Q = ${Math.log10(q).toFixed(4)} → E = 1.10 − ${(0.0296 * Math.log10(q)).toFixed(4)} = ${e.toFixed(3)} V.`,
          ],
          steps: [`Q = ${q.toFixed(4)}`, `(0.0592/2)·log Q = ${(0.0296 * Math.log10(q)).toFixed(4)} V`, `E = ${e.toFixed(3)} V`],
          trap: "As the cell discharges, [Zn²⁺] rises and [Cu²⁺] falls, Q grows, and E falls to zero — that is a dead battery, not a broken one.",
        });
      }),
      tpl("c18-p4", "Electrolysis mass", "Faraday's law", 3, (rng) => {
        const i = clean(rng, 1.5, 12, 3);
        const t = rng.pick([600, 1800, 3600, 7200]);
        const pool = [
          { m: "Cu", M: 63.55, n: 2 }, { m: "Ag", M: 107.87, n: 1 }, { m: "Al", M: 26.98, n: 3 }, { m: "Zn", M: 65.38, n: 2 },
        ];
        const p = rng.pick(pool);
        const mass = (i * t * p.M) / (p.n * F);
        return numeric("c18-p4", "Electrolysis mass", "Faraday's law", {
          prompt: `A current of ${i} A is passed through a solution of ${p.m} ions for ${t} s. Compute the mass of ${p.m} deposited at the cathode in grams (M = ${p.M} g/mol, ${p.n} electrons per ion).`,
          givens: `Q = It · moles of e⁻ = Q/F · m = moles × M/${p.n}`,
          answer: mass,
          unit: "g",
          sigFigs: 3,
          relTol: 0.03,
          tiers: [
            "Charge first (current × time), then moles of electrons (÷ F), then moles of metal (÷ n), then grams (× M).",
            `Q = ${i} × ${t} = ${(i * t).toFixed(0)} C → mol e⁻ = ${((i * t) / F).toExponential(3)} → mol ${p.m} = that ÷ ${p.n}.`,
            `m = ${((i * t) / (p.n * F) * p.M).toFixed(3)} g of ${p.m}.`,
          ],
          steps: [`Q = ${i} A × ${t} s = ${(i * t).toFixed(0)} C`, `mol e⁻ = ${(i * t).toFixed(0)}/96485 = ${((i * t) / F).toExponential(3)} mol`, `mol ${p.m} = ${((i * t) / (p.n * F)).toExponential(3)} mol`, `m = ${mass.toFixed(3)} g`],
          trap: "Aluminium needs THREE electrons per atom, so smelting it costs three times the charge per mole of a divalent metal — hence the enormous power bills of aluminium plants.",
        });
      }),
      tpl("c18-p5", "Corrosion and protection", "corrosion", 2, (rng) => {
        const pool = [
          { q: "Why does iron corrode faster where it contacts copper in seawater?", a: "Copper is the cathode of a galvanic cell with a lower reduction potential partner; iron becomes the anode and oxidises, while seawater provides the conducting electrolyte", wrong: ["Copper catalyses the oxidation of iron chemically", "Copper absorbs the protective oxide layer", "Copper is more active than iron in the activity series"] },
          { q: "Why does galvanising (a zinc coating) protect iron even when the coating is scratched?", a: "Zinc is more active than iron, so it acts as a sacrificial anode and oxidises preferentially, protecting the exposed iron cathodically", wrong: ["Zinc forms an impermeable glass that seals the scratch", "Zinc is less reactive and simply shields the iron", "Zinc raises the pH locally so iron cannot oxidise"] },
          { q: "Why does aluminium resist corrosion despite being very reactive?", a: "It forms a thin, dense, self-healing Al₂O₃ passivation layer that blocks further oxidation", wrong: ["Aluminium is below hydrogen in the activity series", "Aluminium has no tendency to oxidise", "Aluminium corrodes only in the absence of oxygen"] },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.a, ...p.wrong]);
        return choice("c18-p5", "Corrosion and protection", "corrosion", {
          prompt: p.q,
          choices: opts,
          answer: opts.indexOf(p.a),
          tiers: [
            "Corrosion is electrochemistry: an anode site, a cathode site, a metallic path and an electrolyte. Remove any one and it stops.",
            "Compare positions in the activity series / reduction potentials, and ask which metal becomes the anode.",
            p.a + ".",
          ],
          steps: [p.q, p.a],
          trap: "Rust (Fe₂O₃·xH₂O) is FLAKY, so it exposes fresh metal; Al₂O₃ is dense and adherent, so it protects. Same reactivity, opposite outcome.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — Lightning the Kingdom",
    mystery: "Chemistry in Action (the Statue of Liberty's iron frame): a galvanic couple between iron and copper sheathing ate a national monument. Diagnose the harbour's corrosion, design the sacrificial-anode program, and size the first battery bank that will light the workshop.",
    intro: [
      { s: "bram", t: "Half the pilings are lace. The copper-sheathed ones are the worst. I want the reason and the fix before winter.", e: "angry" },
      { s: "kira", t: "Reason: iron anode, copper cathode, seawater electrolyte — a short-circuited battery that has been running for eleven years. Fix: zinc blocks, and a battery bank that puts that same 1.10 V to work for us.", e: "hype" },
    ],
    stages: [
      {
        kind: "problem",
        label: "Stage 1 · size the first battery bank",
        template: tpl("c18-b1", "Battery bank design", "cell potential & ΔG", 3, () => {
          const cells = 24;
          const e0 = 1.1;
          const total = cells * e0;
          return numeric("c18-b1", "Battery bank design", "cell potential & ΔG", {
            prompt: `Twenty-four Daniell cells (Zn/Cu, E° = ${e0} V each) are connected in SERIES to light the workshop. Compute the total emf, and the ΔG° available per mole of reaction for one cell (n = 2).`,
            givens: `series voltages add · ΔG° = −nFE°`,
            answer: total,
            unit: "V",
            sigFigs: 3,
            tiers: [
              "Series connection adds potentials; parallel would add capacity instead. Then apply ΔG° = −nFE° for one cell.",
              `total = 24 × ${e0} V; ΔG° = −2 × 96485 × ${e0} J/mol.`,
              `total = ${total.toFixed(1)} V; ΔG° = ${(-2 * F * e0 / 1000).toFixed(1)} kJ/mol per mole of Zn consumed.`,
            ],
            steps: [`E_total = 24 × ${e0} = ${total.toFixed(1)} V`, `ΔG° = −2 × 96485 × ${e0} = ${(-2 * F * e0).toFixed(0)} J/mol`, `= ${(-2 * F * e0 / 1000).toFixed(1)} kJ/mol`],
            trap: "Series raises voltage but the same charge flows; the bank's ENERGY is set by how much zinc you have, not by how you wire it.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 2 · the sacrificial anode budget",
        template: tpl("c18-b2", "Zinc anode lifetime", "Faraday's law", 3, () => {
          const current = 0.05;
          const years = 5;
          const seconds = years * 365 * 24 * 3600;
          const mass = (current * seconds * 65.38) / (2 * F);
          return numeric("c18-b2", "Zinc anode lifetime", "Faraday's law", {
            prompt: `A piling corrodes at an equivalent protective current of ${current} A. Compute the mass of zinc (M = 65.38, n = 2) consumed over ${years} years, in kg.`,
            givens: `m = ItM/(nF) · 1 year = 3.156 × 10⁷ s`,
            answer: mass / 1000,
            unit: "kg",
            sigFigs: 3,
            relTol: 0.03,
            tiers: [
              "Total charge is current × total seconds. Then convert charge to moles of electrons to moles of zinc to kilograms.",
              `Q = ${current} × ${seconds.toExponential(3)} C → mol e⁻ = Q/F → mol Zn = mol e⁻/2.`,
              `m = ${(current * seconds * 65.38 / (2 * F)).toFixed(1)} g = ${(mass / 1000).toFixed(2)} kg of zinc per piling per five years — cheaper than a piling by a large factor.`,
            ],
            steps: [`Q = ${current} A × ${seconds.toExponential(3)} s = ${(current * seconds).toExponential(3)} C`, `mol Zn = ${(current * seconds / (2 * F)).toFixed(2)} mol`, `m = ${(mass / 1000).toFixed(2)} kg`],
            trap: "This is why ships and pipelines carry zinc or magnesium blocks and why they are replaced on a schedule, not on inspection.",
          });
        }),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · the plating shop",
        puzzle: {
          kind: "redox",
          brief: "Balance the permanganate–oxalate reaction used to standardise the plating bath, in acidic solution.",
          medium: "acidic",
          unbalanced: "MnO₄⁻ + C₂O₄²⁻ + H⁺ → Mn²⁺ + CO₂ + H₂O",
          halfOx: "C₂O₄²⁻ → 2 CO₂ + 2 e⁻  (×5)",
          halfRed: "MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O  (×2)",
          balanced: "2 MnO₄⁻ + 5 C₂O₄²⁻ + 16 H⁺ → 2 Mn²⁺ + 10 CO₂ + 8 H₂O",
          coefficients: { species: ["MnO₄⁻", "C₂O₄²⁻", "H⁺", "Mn²⁺", "CO₂", "H₂O"], split: 3, solution: [2, 5, 16, 2, 10, 8] },
          trap: "Ten electrons exchanged: Mn(VII)→Mn(II) is 5 e⁻ each and each oxalate releases 2 e⁻, so the least common multiple is 10 — multiply 2 and 5.",
        },
      },
    ],
    outro: [
      { s: "bram", t: "Zinc on every piling, a battery bank in the workshop, and a plating bath that puts a mirror on the reflectors. The harbour will outlive me.", e: "calm" },
      { s: "vex", t: "You have chained lightning to a piling. There is no reverence left in the world.", e: "angry" },
      { s: "kira", t: "Reverence is a good battery and a harbour that does not fall down. ARC IV COMPLETE — next we go into the nucleus itself.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Voltaic Grid, Sacrificial Anode Program & Electrolytic Plating Shop. Element badges: Zn, Cu, Al, Ag." },
    ],
    reward: "Voltaic Grid, Sacrificial Anode Program & Electrolytic Plating Shop",
  },
};

void roundSig; void MM; void SIM_GOALS;

export const ARC4_CHAPTERS: Chapter[] = [ch12, ch13, ch14, ch15, ch16, ch17, ch18];
