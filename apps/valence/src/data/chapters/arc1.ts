import type { RNG } from "@/engine/rng";
import { roundSig } from "@/engine/rng";
import type { Chapter } from "./types";
import { SIM_GOALS } from "./types";
import { choice, clean, mm, numeric, tpl, MM } from "./helpers";

/* ═══════════════════════════════════════════════════════════════════════════
   ARC I — THE STONE LAB  (Chapters 1–4) · fully playable
   ═══════════════════════════════════════════════════════════════════════════ */

/* ──────────────────────────── CHAPTER 1 ─────────────────────────────────── */

const ch1: Chapter = {
  id: 1,
  arc: 1,
  title: "Measurement and the Properties of Matter",
  subtitle: "Rebuild the thermometer; survive the pound-versus-newton catastrophe",
  crisis:
    "The Stone Lab's furnace has no scale. Tala's village lost a whole kiln of lime because someone read '240' and nobody asked '240 WHAT?'. You must rebuild measurement itself — units, precision, density, temperature — before a single reaction can be trusted.",
  invention: {
    name: "Calibrated Furnace Thermometer & Assay Balance",
    icon: "🌡️",
    desc: "A sealed glass thermometer fixed at the triple point of water, plus a beam balance with a full set of brass reference masses traceable to SI.",
  },
  prerequisites: [],
  elementBadges: ["H", "O", "C"],
  sections: [
    "1.1 Chemistry: A Science for the Twenty-First Century",
    "1.2 The Scientific Method",
    "1.3 Classification of Matter (elements, compounds, mixtures; physical vs chemical change)",
    "1.4 The Three States of Matter",
    "1.5 Physical and Chemical Properties of Matter (intensive vs extensive)",
    "1.6 Measurement · SI Units · prefixes",
    "1.7 Derived SI Units (volume, density)",
    "1.8 Scales: temperature, K/°C/°F",
    "1.9 Handling Numbers: scientific notation, significant figures, accuracy vs precision",
    "1.10 Dimensional Analysis and the Fermi estimation method",
  ],
  equations: [
    { eq: "ρ = m / V", name: "Density", note: "Intensive property: independent of sample size. Water = 0.997 g/cm³ at 25 °C, 1.000 at 4 °C." },
    { eq: "T(K) = T(°C) + 273.15", name: "Kelvin scale", note: "0 K is absolute zero. NEVER write '°K'." },
    { eq: "T(°F) = 1.8·T(°C) + 32", name: "Fahrenheit conversion", note: "The 1.8 comes first, then the 32 — order matters." },
    { eq: "% error = |measured − true| / true × 100", name: "Percent error", note: "Measures ACCURACY, not precision." },
    { eq: "log/antilog rule", name: "Sig figs in logs", note: "Digits in the mantissa of log x = sig figs of x. pH of [H⁺] = 2.0 × 10⁻³ (2 s.f.) is 2.70, not 2.699." },
  ],
  vocab: [
    { term: "Intensive property", def: "Independent of amount: density, temperature, colour, melting point." },
    { term: "Extensive property", def: "Proportional to amount: mass, volume, energy, length." },
    { term: "Accuracy", def: "Closeness to the true value — destroyed by systematic error." },
    { term: "Precision", def: "Reproducibility of repeated measurements — destroyed by random error." },
    { term: "Systematic error", def: "One-directional bias (uncalibrated balance). Cannot be reduced by repetition." },
    { term: "Random error", def: "Scatter both ways; reduced by averaging many trials." },
    { term: "Significant figures", def: "All certain digits plus one estimated digit." },
    { term: "Dimensional analysis", def: "Carry units through every step; multiply by conversion factors equal to 1." },
  ],
  traps: [
    "Multiplication/division: answer carries the FEWEST significant figures. Addition/subtraction: the FEWEST decimal places.",
    "Exact numbers (12 eggs, the 2 in 2πr, defined conversions like 1 in = 2.54 cm) have infinite sig figs.",
    "Trailing zeros with no decimal point are ambiguous: 4500 is 2 s.f. by convention; 4500. is 4 s.f.",
    "ΔT in K equals ΔT in °C but NOT in °F (1 K = 1.8 °F).",
    "The Mars Climate Orbiter burned up because one team used lbf·s and the other N·s. 1 lbf = 4.448 N.",
  ],
  coldOpen: [
    { s: "narrator", t: "A collapsed university basement. Dust, a cracked Solar Field Slate, and one surviving page of an ancient textbook: 'Chemistry, 15th International Student Edition'.", e: "grim" },
    { s: "kira", t: "You're awake! Excellent. Bad news: the White Equilibrium froze every calibrated instrument on Earth. Good news: chemistry does not need electricity. It needs NUMBERS THAT MEAN SOMETHING.", e: "hype" },
    { s: "bram", t: "Numbers are numbers. I smashed my furnace gauge this morning, it said 240, I built it hot, and my crucible cracked. Fix my furnace, not my philosophy.", e: "angry" },
    { s: "kira", t: "240 WHAT, Bram?! 240 °C? 240 °F? 240 kelvin would have been −33 °C and your clay would still be wet mud!", e: "shock" },
    { s: "bram", t: "...WAIT. So the number was useless without its unit?", e: "shock" },
    { s: "kira", t: "That is the entire first chapter of civilization's comeback. Magic is just chemistry before you zoom in — and chemistry is measurement before it is anything else.", e: "hype" },
    { s: "narrator", t: "OBJECTIVE: rebuild the thermometer, the balance and the ruler. Then catch the unit error that killed a Mars spacecraft — before it kills the kiln." },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "Three things live at every measurement: the MACRO thing you see, the SYMBOLIC number you write, and the MICRO reason it behaves. Keep all three open or you will memorise rules you cannot use.", e: "think" },
      { s: "bram", t: "So when the block floats, that's macro. When you write ρ < 1.00, that's symbolic. And the particles... doing what?", e: "think" },
      { s: "kira", t: "Spreading out. Ice's hydrogen bonds force an OPEN lattice — fewer molecules per cm³. Drag the temperature through 273.15 K and watch it happen.", e: "hype" },
    ],
    sims: [
      {
        id: "bench",
        title: "Measurement Bench",
        why: "Live density/buoyancy tank, Kelvin–Celsius–Fahrenheit thermometer and a significant-figure reader — all three levels of representation at once.",
      },
    ],
    objectives: [
      { id: SIM_GOALS.bench[0], text: "Make the block neutrally buoyant: tune mass and volume until ρ = 1.00 g/cm³ and discover that density is mass/volume, not 'heaviness'.", sim: "bench" },
      { id: SIM_GOALS.bench[1], text: "Drag the temperature across a phase change (273.15 K or 373.15 K) and watch the MICRO panel rearrange — including ice's open lattice.", sim: "bench" },
      { id: SIM_GOALS.bench[2], text: "Call the significant figures of three consecutive readings correctly, including the ambiguous 4500.", sim: "bench" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "Before you touch my glasshouse: I have watched three 'scientists' ruin a batch because they could not round. Prove you can read an instrument.", e: "smug" },
      { s: "kira", t: "Tala! You're alive — and you're hired. She is right, by the way. Reporting 12.5000 g from a balance that reads 0.01 g is a lie with extra zeros.", e: "hype" },
    ],
    puzzle: {
      kind: "sigfig",
      brief: "Tala's Glasshouse Calibration — report each reading with the correct precision before the kiln cools.",
      items: [
        { raw: "0.00450", op: "count", expected: "3", rule: "Leading zeros never count; trailing zeros AFTER a decimal point always count." },
        { raw: "12.50", op: "count", expected: "4", rule: "A decimal point promotes the trailing zero to significant." },
        { raw: "4500", op: "count", expected: "2", rule: "No decimal point → trailing zeros are placeholders only (ambiguous, convention = 2 s.f.)." },
        { raw: "3.06 × 10⁴", op: "count", expected: "3", rule: "Only the mantissa counts; the exponent is scale, not precision." },
        { raw: "2.5 × 3.42", op: "round", sigFigs: 2, expected: "8.6", rule: "Multiplication → fewest sig figs wins (2.5 has two)." },
        { raw: "12.11 + 18.0", op: "round", sigFigs: 1, expected: "30.1", rule: "Addition → fewest DECIMAL PLACES wins (18.0 has one)." },
        { raw: "log(2.0 × 10⁻³)", op: "round", sigFigs: 2, expected: "-2.70", rule: "Log rule: mantissa digits = sig figs of the argument (2 s.f. → 2 decimals)." },
        { raw: "0.997 × 100.0", op: "round", sigFigs: 3, expected: "99.7", rule: "100.0 has four s.f.; 0.997 has three → answer takes three." },
      ],
      trap: "The log rule is the one everybody loses: −2.70 has TWO significant figures, because only the mantissa (.70) carries precision.",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "Ah. A mud-scratcher with a book. Tell me, child: if your 'units' are sacred, why did the Old World's finest spacecraft fall out of the sky?", e: "smug" },
      { s: "kira", t: "Because one team wrote pound-force and the other read newtons — a 4.45× error, and a $125 million crater. Vex, you are about to lose to arithmetic.", e: "hype" },
    ],
    problems: [
      tpl("c1-p1", "Density of a scavenged bolt", "density", 1, (rng) => {
        const mass = clean(rng, 40, 260, 4);
        const vol = clean(rng, 4.5, 32, 3);
        const rho = mass / vol;
        const sf = Math.min(4, 3);
        return numeric("c1-p1", "Density of a scavenged bolt", "density", {
          prompt: `Bram pulls a corroded bolt from the rubble. On the assay balance it reads ${mass} g; by water displacement it occupies ${vol} mL. Report its density in g/cm³ to the correct number of significant figures.`,
          givens: `m = ${mass} g   V = ${vol} mL = ${vol} cm³   (1 mL ≡ 1 cm³)`,
          answer: roundSig(rho, sf),
          unit: "g/cm³",
          sigFigs: sf,
          tiers: [
            `Density is INTENSIVE — it does not care how big the sample is. You already have both quantities; nothing needs converting except trusting that 1 mL = 1 cm³.`,
            `Use ρ = m/V with m = ${mass} g and V = ${vol} cm³. The answer must carry the FEWEST sig figs of the inputs: ${mass} has 4, ${vol} has 3.`,
            `First step done for you: ρ = ${mass} g ÷ ${vol} cm³ = ${rho.toFixed(5)} g/cm³. Now round to 3 significant figures — that means ${roundSig(rho, 3)} g/cm³. Enter that value.`,
          ],
          steps: [`ρ = m/V = ${mass} g / ${vol} cm³`, `= ${rho.toFixed(4)} g/cm³ (unrounded)`, `→ ${roundSig(rho, 3)} g/cm³ (3 s.f., limited by the volume)`],
          trap: "Reporting all the calculator digits is a precision lie. The 3-s.f. volume caps the answer.",
        });
      }),
      tpl("c1-p2", "Furnace temperature in kelvin", "temperature conversion", 1, (rng) => {
        const f = rng.int(180, 900);
        const c = (f - 32) / 1.8;
        const k = c + 273.15;
        return numeric("c1-p2", "Furnace temperature in kelvin", "temperature conversion", {
          prompt: `Bram's cracked gauge reads ${f} °F. Kira needs the SAME temperature in kelvin to compare it with the kiln's firing chart (which is in K). Report T in K.`,
          givens: `T = ${f} °F   ·   T(°C) = (T(°F) − 32)/1.8   ·   T(K) = T(°C) + 273.15`,
          answer: k,
          unit: "K",
          sigFigs: 3,
          relTol: 0.004,
          tiers: [
            "Two steps, and the order matters: subtract the 32 FIRST (that is the offset between the scales' zeros), then divide by 1.8 (that is the size of one degree).",
            `Convert to Celsius first: T(°C) = (${f} − 32)/1.8. Then add 273.15 to reach kelvin.`,
            `T(°C) = (${f} − 32)/1.8 = ${c.toFixed(2)} °C. Final step: T = ${c.toFixed(2)} + 273.15 = ${k.toFixed(2)} K. Enter that.`,
          ],
          steps: [`T(°C) = (${f} − 32)/1.8 = ${c.toFixed(2)} °C`, `T(K) = ${c.toFixed(2)} + 273.15 = ${k.toFixed(2)} K`],
          trap: "Dividing by 1.8 before subtracting 32 is the classic wrong order — it gives a different answer.",
        });
      }),
      tpl("c1-p3", "The Mars Climate Orbiter trap", "dimensional analysis", 2, (rng) => {
        const lbf = clean(rng, 12, 95, 3);
        const newtons = lbf * 4.4482;
        return numeric("c1-p3", "The Mars Climate Orbiter trap", "dimensional analysis", {
          prompt: `A recovered thruster datasheet rates the engine at ${lbf} lbf (pound-force). The flight software expects newtons. Report the thrust in N.`,
          givens: `1 lbf = 4.4482 N (exact conversion factor)`,
          answer: newtons,
          unit: "N",
          sigFigs: 3,
          tiers: [
            "This is the 1999 Mars Climate Orbiter failure in miniature: a unit mismatch, not a physics error. You are converting force units, so multiply by a factor equal to 1.",
            `Set it up as ${lbf} lbf × (4.4482 N / 1 lbf). The lbf units cancel and N survives.`,
            `${lbf} × 4.4482 = ${newtons.toFixed(3)} N. Round to 3 significant figures (the datasheet value has 3): ${roundSig(newtons, 3)} N.`,
          ],
          steps: [`F = ${lbf} lbf × (4.4482 N / 1 lbf)`, `= ${newtons.toFixed(3)} N`, `→ ${roundSig(newtons, 3)} N (3 s.f.)`],
          trap: "A 4.448× error is invisible in the arithmetic and fatal in orbit. Always write the units of the answer.",
        });
      }),
      tpl("c1-p4", "Counting significant figures", "significant figures", 1, (rng) => {
        const pool = [
          { v: "0.00720", n: 3, why: "Leading zeros are placeholders; the trailing zero after a decimal point IS significant." },
          { v: "1.0300", n: 5, why: "Every zero after the decimal point and after a nonzero digit is significant." },
          { v: "8.31 × 10⁵", n: 3, why: "Only the mantissa 8.31 counts." },
          { v: "2400", n: 2, why: "No decimal point → the trailing zeros are ambiguous placeholders, conventionally not significant." },
          { v: "100.0", n: 4, why: "The decimal point makes all four digits significant." },
          { v: "0.02", n: 1, why: "One nonzero digit only." },
        ];
        const pick = rng.pick(pool);
        const wrong = [pick.n + 1, pick.n + 2, Math.max(1, pick.n - 1)].map(String);
        const opts = rng.shuffled([String(pick.n), ...wrong]);
        return choice("c1-p4", "Counting significant figures", "significant figures", {
          prompt: `Tala writes the reading ${pick.v} g on the kiln log. How many significant figures does it contain?`,
          choices: opts,
          answer: opts.indexOf(String(pick.n)),
          tiers: [
            "Ask two questions: are there leading zeros (never count)? Is there a decimal point (then trailing zeros DO count)?",
            `${pick.v} — identify the first nonzero digit, then count every digit to its right, including zeros, IF a decimal point is present.`,
            pick.why + ` The answer is ${pick.n} significant figures.`,
          ],
          steps: [`${pick.v}`, pick.why, `→ ${pick.n} s.f.`],
          trap: "Zeros are only 'invisible' when they are leading, or trailing without a decimal point.",
        });
      }),
      tpl("c1-p5", "Multiplication with sig figs", "calculation precision", 2, (rng) => {
        const a = clean(rng, 1.2, 9.9, 2);
        const b = clean(rng, 12, 98, 3);
        const prod = a * b;
        return numeric("c1-p5", "Multiplication with sig figs", "calculation precision", {
          prompt: `Tala weighs out nothing by guesswork: a scavenged glaze powder has a molar mass of ${b} g/mol and the recipe calls for ${a} mol of it. Report the answer with correct significant figures (numeric value only).`,
          givens: `m = n × M = ${a} mol × ${b} g/mol`,
          answer: roundSig(prod, 2),
          unit: "g",
          sigFigs: 2,
          tiers: [
            "Multiplication and division never look at decimal places — only at the total count of significant figures.",
            `${a} has 2 s.f., ${b} has 3 s.f. The product must be reported with 2 s.f. Set up m = n·M.`,
            `m = ${a} × ${b} = ${prod.toFixed(4)} g → rounded to 2 s.f. = ${roundSig(prod, 2)} g.`,
          ],
          steps: [`m = ${a} mol × ${b} g/mol = ${prod.toFixed(4)} g`, `Fewest sig figs = 2`, `→ ${roundSig(prod, 2)} g`],
          trap: "Do not round intermediate steps; round only the final answer, or you accumulate error.",
        });
      }),
      tpl("c1-p6", "pH and the log sig-fig rule", "logs & antilogs", 3, (rng) => {
        const mant = clean(rng, 1.1, 9.8, 2);
        const exp = -rng.int(2, 6);
        const conc = mant * Math.pow(10, exp);
        const pH = -Math.log10(conc);
        const decimals = 2; // mantissa has 2 sig figs
        return numeric("c1-p6", "pH and the log sig-fig rule", "logs & antilogs", {
          prompt: `River water sampled downstream of the Order's tannery has [H⁺] = ${mant} × 10^${exp} M. Report the pH with the correct number of DECIMAL places implied by the sig-fig rule for logarithms.`,
          givens: `pH = −log[H⁺] · [H⁺] = ${mant} × 10^${exp} M (${mant} has 2 significant figures)`,
          answer: Number(pH.toFixed(decimals)),
          relTol: 0.002,
          sigFigs: 4,
          tiers: [
            "A logarithm splits into a characteristic (from the exponent — exact) and a mantissa (from the coefficient — this carries the sig figs).",
            `Rule: the number of digits AFTER the decimal point in a log equals the number of sig figs in the original value. ${mant} has 2, so your pH needs 2 decimals.`,
            `pH = −log(${mant} × 10^${exp}) = ${pH.toFixed(6)} → to two decimals: ${pH.toFixed(2)}.`,
          ],
          steps: [`pH = −log(${mant}e${exp})`, `= ${pH.toFixed(6)}`, `2 s.f. in [H⁺] → 2 decimals → pH = ${pH.toFixed(2)}`],
          trap: "pH = 3.5 has ONE significant figure, not two. The characteristic (3) is not significant.",
        });
      }),
      tpl("c1-p7", "Accuracy vs precision", "measurement quality", 1, (rng) => {
        const trueV = 100;
        const sets = [
          { label: "99.8, 100.2, 100.1, 99.9 (mean 100.0)", acc: true, prec: true },
          { label: "87.1, 87.3, 87.0, 87.2 (mean 87.15)", acc: false, prec: true },
          { label: "96.4, 104.1, 99.8, 100.7 (mean 100.25)", acc: true, prec: false },
          { label: "88.0, 112.5, 79.3, 118.1 (mean 99.5)", acc: false, prec: false },
        ];
        const pick = rng.pick(sets);
        const answer = pick.acc && pick.prec ? 0 : !pick.acc && pick.prec ? 1 : pick.acc && !pick.prec ? 2 : 3;
        return choice("c1-p7", "Accuracy vs precision", "measurement quality", {
          prompt: `Four analysts each measure a 100.0 mL standard flask four times. Which description fits this data set: ${pick.label}?`,
          choices: [
            "Accurate AND precise",
            "Precise but NOT accurate (systematic error)",
            "Accurate on average but NOT precise (random error)",
            "Neither accurate nor precise",
          ],
          answer,
          tiers: [
            "Precision = how tightly the values cluster. Accuracy = how close the MEAN is to the true value 100.0.",
            "Compute the mean, compare to 100.0 (accuracy), then look at the spread (precision).",
            `Mean = ${pick.label.match(/mean ([\d.]+)/)?.[1]}. ${pick.prec ? "Values cluster tightly → precise." : "Values scatter widely → imprecise."} ${pick.acc ? "Mean is on target → accurate." : "Mean is off target → systematic error."}`,
          ],
          steps: ["Mean tells accuracy", "Spread tells precision", pick.acc && pick.prec ? "Both good" : pick.prec ? "Calibrate the instrument (systematic)" : "Improve technique (random)"],
          trap: "A precise-but-inaccurate balance can never be fixed by repeating the measurement — it needs recalibration.",
        });
      }),
      tpl("c1-p8", "Classify the change", "classification of matter", 1, (rng) => {
        const pool = [
          { d: "Charcoal burning to CO₂ in the furnace", c: "chemical change", why: "New substances with new properties form; bonds break and reform." },
          { d: "Ice melting in the aqueduct", c: "physical change", why: "H₂O stays H₂O — only the arrangement and energy change." },
          { d: "Salt dissolving in water", c: "physical change", why: "Ions separate but evaporate the water and NaCl returns unchanged." },
          { d: "Iron rusting to Fe₂O₃·xH₂O", c: "chemical change", why: "A new compound with different colour, density and strength forms." },
          { d: "Copper being drawn into wire", c: "physical change", why: "Shape changes; composition and identity do not." },
          { d: "Limestone (CaCO₃) decomposing to quicklime (CaO) + CO₂", c: "chemical change", why: "Thermal decomposition produces two new substances." },
        ];
        const pick = rng.pick(pool);
        const opts = rng.shuffled([
          pick.c,
          pick.c === "chemical change" ? "physical change" : "chemical change",
          "neither — it is a nuclear change",
          "cannot be classified without more data",
        ]);
        return choice("c1-p8", "Classify the change", "classification of matter", {
          prompt: `Classify this observation from the Stone Lab: "${pick.d}".`,
          choices: opts,
          answer: opts.indexOf(pick.c),
          tiers: [
            "Ask: does the substance become a DIFFERENT substance with different properties? If yes, bonds were rearranged.",
            "Melting, dissolving, crushing, distilling and magnetising are physical. Burning, rusting, fermenting, decomposing are chemical.",
            pick.why,
          ],
          steps: [pick.d, pick.why, `→ ${pick.c}`],
          trap: "Dissolving feels chemical because it 'disappears', but recovery by evaporation proves it is physical.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Kiln That Lied",
    mystery:
      "Chemistry in Action: Tala's glasshouse has been firing at 'the right number' for a month and every batch shatters. The Order sold her a gauge. Either the gauge is miscalibrated (systematic error) or the scale is wrong (units). Find which, and save the glass.",
    intro: [
      { s: "tala", t: "My gauge says 620. The Order's glass-melt chart says 620. And my glass shatters every single time. Explain that with your 'units', scholar.", e: "angry" },
      { s: "vex", t: "Because the chart is SACRED and your furnace is cursed. Pay the tithe and we will bless the kiln.", e: "smug" },
      { s: "kira", t: "Nope! Two suspects: a systematic offset, or a wrong unit. Both are measurable. Bram — cross-check the kiln with a fixed point we trust.", e: "hype" },
      { s: "bram", t: "Pure zinc melts at 419.5 °C. I put a lump in there and it did NOT melt. So the kiln is colder than 419.5 °C while the gauge claims 620.", e: "think" },
      { s: "kira", t: "620 °F is 326.7 °C. THAT is your answer — the Order's gauge reads Fahrenheit and the chart is Celsius. Solve it and the glasshouse lives.", e: "hype" },
    ],
    stages: [
      { kind: "dialogue", lines: [{ s: "narrator", t: "STAGE 1 — Convert the lying gauge reading into the scale the chart actually uses." }] },
      {
        kind: "problem",
        label: "Stage 1 · the Fahrenheit disguise",
        template: tpl("c1-b1", "Gauge conversion", "temperature conversion", 2, () =>
          numeric("c1-b1", "Gauge conversion", "temperature conversion", {
            prompt: "The gauge reads 620 °F but the glass-melt chart is in °C. Report the true kiln temperature in °C.",
            givens: "T(°C) = (T(°F) − 32)/1.8",
            answer: 326.7,
            unit: "°C",
            sigFigs: 3,
            relTol: 0.004,
            tiers: [
              "Subtract the offset before dividing by the degree-size ratio. 32 first, then 1.8.",
              "T(°C) = (620 − 32)/1.8.",
              "(620 − 32)/1.8 = 588/1.8 = 326.7 °C.",
            ],
            steps: ["T(°C) = (620 − 32)/1.8", "= 588/1.8", "= 326.7 °C"],
            trap: "Soda-lime glass needs ≈ 1000–1200 °C. At 326.7 °C nothing melts — the batch is merely warm sand.",
          }),
        ),
      },
      { kind: "dialogue", lines: [
        { s: "tala", t: "Three hundred and twenty-six. That is not glass-melting heat, that is bread-baking heat. The Order sold me a Fahrenheit gauge and a Celsius chart.", e: "shock" },
        { s: "vex", t: "A TRIVIAL confusion! The phlogiston within the sand still refuses to burn — that is the real failure!", e: "angry" },
      ] },
      {
        kind: "problem",
        label: "Stage 2 · is the furnace systematic or random?",
        template: tpl("c1-b2", "Error diagnosis", "accuracy vs precision", 2, () =>
          choice("c1-b2", "Error diagnosis", "accuracy vs precision", {
            prompt: "Recalibrated readings against a 1000.0 °C reference: 913.2, 913.5, 913.1, 913.4 °C. Diagnose the gauge's error.",
            choices: [
              "Random error — repeat measurements until it averages out",
              "Systematic error — a fixed offset of about −86.6 °C; recalibrate with a known fixed point",
              "No error — the readings are precise, therefore accurate",
              "The reference standard must be wrong",
            ],
            answer: 1,
            tiers: [
              "Cluster tightly but miss the target: which kind of error is that?",
              "Precision (spread = 0.4 °C) is high; accuracy (mean = 913.3 vs 1000.0) is low.",
              "Systematic error. Compute the offset: 913.3 − 1000.0 = −86.7 °C, then add +86.7 to every reading.",
            ],
            steps: ["mean = (913.2+913.5+913.1+913.4)/4 = 913.3 °C", "offset = 913.3 − 1000.0 = −86.7 °C", "Systematic → calibrate, do not repeat"],
            trap: "Repeating a biased measurement a thousand times gives you a very confident wrong number.",
          }),
        ),
      },
      {
        kind: "puzzle",
        label: "Stage 3 · recalibrate the scale with fixed points",
        puzzle: {
          kind: "sigfig",
          brief: "Rebuild the gauge scale from three fixed points and report each corrected reading to the right precision.",
          items: [
            { raw: "32.0 °F → °C", op: "round", sigFigs: 3, expected: "0.00", rule: "Fixed point 1: ice melts at 0.00 °C = 32.00 °F." },
            { raw: "212 °F → °C", op: "round", sigFigs: 3, expected: "100", rule: "Fixed point 2: water boils at 100 °C at 1 atm." },
            { raw: "913.3 + 86.7", op: "round", sigFigs: 4, expected: "1000.0", rule: "Adding the calibrated offset restores the true temperature; addition keeps the fewest decimal places." },
            { raw: "1000.0/1.8", op: "round", sigFigs: 4, expected: "555.6", rule: "Division keeps the fewest sig figs (5 from 1000.0 → report 555.6)." },
          ],
          trap: "Calibration is addition (decimal places rule); scaling is multiplication (sig fig rule). Mixing the two rules is how gauges drift.",
        },
      },
      {
        kind: "problem",
        label: "Stage 4 · does the corrected furnace reach glass-melting heat?",
        template: tpl("c1-b3", "Energy density check", "density & estimation", 3, () => {
          const mass = 2450;
          const vol = 1000;
          return numeric("c1-b3", "Energy density check", "density & estimation", {
            prompt: `To fire the corrected kiln, Tala must charge it with charcoal. Her hopper holds ${vol} cm³ of charcoal with a bulk density of ${(mass / vol).toFixed(3)} g/cm³. Report the mass of charcoal per firing in kg (3 s.f.).`,
            givens: `V = ${vol} cm³ · ρ = ${(mass / vol).toFixed(3)} g/cm³ · m = ρV · 1 kg = 1000 g`,
            answer: 2.45,
            unit: "kg",
            sigFigs: 3,
            tiers: [
              "Density × volume gives grams; then convert grams to kilograms. Two steps, two unit cancellations.",
              `m = ρV = ${(mass / vol).toFixed(3)} g/cm³ × ${vol} cm³ = ${mass} g, then ÷ 1000 for kg.`,
              `m = ${mass} g ÷ 1000 = 2.45 kg.`,
            ],
            steps: [`m = ρV = ${(mass / vol).toFixed(3)} × ${vol} = ${mass} g`, `= ${mass / 1000} kg`, `= 2.45 kg (3 s.f.)`],
            trap: "Fermi estimation first: a litre of charcoal is a couple of kilograms, not twenty. Order-of-magnitude sense catches unit slips.",
          });
        }),
      },
    ],
    outro: [
      { s: "tala", t: "One thousand degrees. Real glass. Real transparency. I am with you — and I will audit every number this kingdom writes.", e: "hype" },
      { s: "vex", t: "You have warmed a furnace. Phlogiston still rules the sky.", e: "angry" },
      { s: "kira", t: "10 BILLION PERCENT VERIFIED: the gauge was a Fahrenheit gauge, the error was systematic, and the fix was a fixed point. That is the scientific method — no blessings required.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Calibrated Furnace Thermometer & Assay Balance. The Stone Lab can now be trusted with numbers." },
    ],
    reward: "Calibrated Furnace Thermometer & Assay Balance",
  },
};

/* ──────────────────────────── CHAPTER 2 ─────────────────────────────────── */

const ch2: Chapter = {
  id: 2,
  arc: 1,
  title: "Atoms, Ions, and Molecules",
  subtitle: "Bend the cathode ray, bounce the alpha particle, weigh a single electron",
  crisis:
    "The Order of Phlogiston teaches that matter is 'magic dust' animated by a fire-spirit. Villagers burn their crops to release it. You must rebuild atomic theory from the experiments — cathode rays, oil drops, gold foil — and then master the language (nomenclature) that makes chemistry communicable.",
  invention: {
    name: "Vacuum Tube Bench & Elemental Nomenclature Codex",
    icon: "⚡",
    desc: "A hand-pumped glass vacuum tube with deflection plates and a magnet, plus the Kingdom's first systematic naming tables for ions, acids and hydrates.",
  },
  prerequisites: [1],
  elementBadges: ["He", "Ne", "Au", "Cl"],
  sections: [
    "2.1 The Atomic Theory (Dalton) and the law of conservation of mass, definite & multiple proportions",
    "2.2 The Structure of the Atom — cathode rays, Thomson's e/m, Millikan's oil drop, Rutherford's gold foil, Chadwick's neutron",
    "2.3 The Atomic Number, Mass Number and Isotopes (A/Z notation)",
    "2.4 The Periodic Table — metals, nonmetals, metalloids, groups and periods",
    "2.5 Molecules and Ions — diatomic molecules, mono/polyatomic ions, cations & anions",
    "2.6 Chemical Formulas — empirical vs molecular",
    "2.7 Naming Compounds — ionic (Stock system), molecular (Greek prefixes), acids, oxoacids/oxoanions, hydrates",
    "2.8 Introduction to Organic Compounds — alkanes and functional groups",
    "2.9 Calculating atomic mass; the mass spectrometer",
  ],
  equations: [
    { eq: "e/m = 1.76 × 10¹¹ C/kg", name: "Thomson's charge-to-mass ratio", note: "From a velocity selector (v = E/B) and the magnetic radius r = mv/qB." },
    { eq: "e = 1.602 × 10⁻¹⁹ C", name: "Millikan's elementary charge", note: "q = mg·d/V at balance; every droplet's q was an integer multiple of e." },
    { eq: "A = Z + N", name: "Mass number", note: "Z = protons = atomic number = element identity; N = neutrons = isotope." },
    { eq: "atomic mass = Σ(f_i × m_i)", name: "Weighted isotope average", note: "Fractions f_i sum to 1; the result is what the periodic table prints." },
    { eq: "q = n·e", name: "Ion charge", note: "Cation: lose electrons (metal). Anion: gain electrons (nonmetal)." },
  ],
  vocab: [
    { term: "Isotope", def: "Same Z, different N — identical chemistry, different mass." },
    { term: "Cathode ray", def: "A stream of electrons; deflects toward a positive plate, proving negative charge." },
    { term: "Cation / Anion", def: "Positively / negatively charged ion." },
    { term: "Polyatomic ion", def: "A charged group of covalently bonded atoms that behaves as one unit (SO₄²⁻, NH₄⁺)." },
    { term: "Empirical formula", def: "Simplest whole-number ratio of atoms (CH₂O for glucose)." },
    { term: "Molecular formula", def: "Actual atom count (C₆H₁₂O₆ for glucose)." },
    { term: "Stock system", def: "Roman-numeral oxidation state for metals with variable charge: iron(III) chloride = FeCl₃." },
    { term: "Hydrate", def: "A salt with water molecules locked in its lattice: CuSO₄·5H₂O, copper(II) sulfate pentahydrate." },
  ],
  traps: [
    "Phlogiston is backwards: metals GAIN mass when they burn because they combine with oxygen. Weigh it and the myth dies.",
    "Roman numerals are only needed for metals with variable charge. Never write 'sodium(I)' or 'zinc(II)' — Na⁺ and Zn²⁺ are fixed.",
    "-ate → -ic acid, -ite → -ous acid: sulfate → sulfurIC acid, sulfite → sulfurOUS acid.",
    "Greek prefixes (mono- … deca-) are for MOLECULAR (nonmetal–nonmetal) compounds only, never for ionic ones.",
    "Rutherford's backscatter proves a tiny, massive, positive nucleus — NOT that electrons orbit like planets (that model radiates energy and collapses).",
  ],
  coldOpen: [
    { s: "bram", t: "The Order says metal gains weight when it burns because phlogiston LOVES iron and clings to it. But if it loves iron, why does the ash weigh MORE than the metal?", e: "shock" },
    { s: "vex", t: "Because phlogiston has negative weight, obviously. Only the enlightened can perceive it.", e: "smug" },
    { s: "kira", t: "Negative weight! Bram, hand me that crucible and a balance. We are going to weigh a belief.", e: "hype" },
    { s: "bram", t: "WAIT — WHY do those electrons even stick together?! You keep drawing little balls with minus signs on them. Minuses REPEL. Why is there a minus cloud around a plus core at all?", e: "angry" },
    { s: "kira", t: "Because you can SEE them do it. Pump the air out of this tube, apply a voltage, and the beam bends toward the positive plate. That is not a drawing — that is an electron, and it has a measurable charge-to-mass ratio.", e: "hype" },
    { s: "narrator", t: "OBJECTIVE: reconstruct the atom from evidence — cathode ray, oil drop, gold foil — then learn to name what you find." },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "Three experiments, three discoveries. Thomson gives you e/m. Millikan gives you e. Divide one by the other and you get the mass of a single electron — without ever seeing it.", e: "think" },
      { s: "bram", t: "And the gold foil one? Why do I need to shoot rocks at gold?", e: "think" },
      { s: "kira", t: "Because it killed the plum pudding. If the positive charge were spread out, nothing would bounce back. Watch one in eight thousand α particles reverse course and tell me the atom is soft.", e: "hype" },
    ],
    sims: [
      { id: "crt", title: "Cathode Ray Tube", why: "Deflect the beam with E and B fields, null it (v = E/B) and read Thomson's e/m = 1.76 × 10¹¹ C/kg." },
      { id: "rutherford", title: "Gold Foil Scattering", why: "Compare the plum-pudding atom with the nuclear atom by firing α particles and counting backscatters." },
      { id: "millikan", title: "Millikan Oil Drop", why: "Hover a droplet with qE = mg in real SI units and discover that every charge is an integer multiple of 1.602 × 10⁻¹⁹ C." },
    ],
    objectives: [
      { id: SIM_GOALS.crt[1], text: "Null the cathode ray with a magnetic field so it travels straight — that is the velocity selector condition v = E/B.", sim: "crt" },
      { id: SIM_GOALS.crt[2], text: "Reverse the plate polarity and watch the beam bend the other way: the ray is negatively charged.", sim: "crt" },
      { id: SIM_GOALS.rutherford[2], text: "Catch at least one α particle scattering through more than 90° under the nuclear model.", sim: "rutherford" },
      { id: SIM_GOALS.millikan[0], text: "Hover an oil drop exactly (qE = mg) and record its charge.", sim: "millikan" },
      { id: SIM_GOALS.millikan[1], text: "Record two or more balanced charges and see that they are integer multiples of one another.", sim: "millikan" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "If we are rebuilding trade, we need names that mean the same thing in every village. FeCl₂ and FeCl₃ are NOT the same medicine — one is a supplement, one kills.", e: "grim" },
      { s: "kira", t: "Exactly! Nomenclature is a safety system. Stock numerals, Greek prefixes, -ate/-ite, hypo-/per-, hydrates. Name them all under pressure.", e: "hype" },
    ],
    puzzle: {
      kind: "naming",
      brief: "The Kingdom Nomenclature Gauntlet — write the correct IUPAC name (or formula) for each label before the caravan leaves.",
      items: [
        { formula: "FeCl₃", name: "iron(III) chloride", rule: "Variable-charge metal → Stock Roman numeral from the anion total: 3 Cl⁻ ⇒ Fe³⁺." },
        { formula: "FeCl₂", name: "iron(II) chloride", rule: "2 Cl⁻ ⇒ Fe²⁺. Different numeral, different toxicity." },
        { formula: "CuSO₄·5H₂O", name: "copper(II) sulfate pentahydrate", rule: "Hydrate: salt name + Greek prefix + 'hydrate'." },
        { formula: "N₂O₅", name: "dinitrogen pentoxide", rule: "Nonmetal–nonmetal → Greek prefixes on BOTH elements; second element ends in -ide." },
        { formula: "HClO₃", name: "chloric acid", rule: "-ate ion (chlorate ClO₃⁻) + H⁺ → -ic acid." },
        { formula: "HNO₂", name: "nitrous acid", rule: "-ite ion (nitrite NO₂⁻) + H⁺ → -ous acid." },
        { formula: "Na₂CO₃", name: "sodium carbonate", rule: "Fixed-charge Group 1 metal needs NO Roman numeral." },
        { formula: "KMnO₄", name: "potassium permanganate", rule: "per-…-ate = one more oxygen than the -ate ion (MnO₄⁻)." },
        { formula: "Ca₃(PO₄)₂", name: "calcium phosphate", rule: "Cross the charges: Ca²⁺ and PO₄³⁻ → Ca₃(PO₄)₂; polyatomic ion keeps its parentheses." },
        { formula: "SF₆", name: "sulfur hexafluoride", rule: "hexa- = 6; molecular compound, prefixes mandatory." },
      ],
      trap: "The two most common losses: adding a Roman numeral where the metal has a fixed charge (sodium(I)), and dropping a prefix on a molecular compound (sulfur fluoride for SF₆).",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "You cannot weigh an atom, child. You cannot see an electron. Your 'evidence' is invisible, therefore it is faith, therefore it is MINE.", e: "smug" },
      { s: "kira", t: "Invisible and unmeasurable are different words, Vex. We measured e/m before breakfast. Let us measure your phlogiston.", e: "hype" },
    ],
    problems: [
      tpl("c2-p1", "Isotope inventory", "atomic structure", 1, (rng) => {
        const pool = [
          { sym: "Cl", Z: 17, A: 37, q: -1 }, { sym: "Fe", Z: 26, A: 56, q: 3 },
          { sym: "U", Z: 92, A: 235, q: 0 }, { sym: "Na", Z: 11, A: 23, q: 1 },
          { sym: "S", Z: 16, A: 34, q: -2 }, { sym: "Cu", Z: 29, A: 65, q: 2 },
        ];
        const p = rng.pick(pool);
        const neutrons = p.A - p.Z;
        const electrons = p.Z - p.q;
        return numeric("c2-p1", "Isotope inventory", "atomic structure", {
          prompt: `A mass spectrometer isolates the ion ${p.A}^${p.q >= 0 ? p.q + "+" : Math.abs(p.q) + "−"}${p.sym} (Z = ${p.Z}). Report the number of NEUTRONS in its nucleus.`,
          givens: `A = ${p.A} · Z = ${p.Z} · charge = ${p.q >= 0 ? "+" + p.q : "−" + Math.abs(p.q)} · A = Z + N`,
          answer: neutrons,
          unit: "neutrons",
          sigFigs: 3,
          relTol: 0.001,
          tiers: [
            "Neutrons live in the nucleus with the protons. Electrons are irrelevant to this question — they only set the charge.",
            `N = A − Z = ${p.A} − ${p.Z}. (If it had asked for electrons: e⁻ = Z − charge = ${electrons}.)`,
            `N = ${p.A} − ${p.Z} = ${neutrons} neutrons.`,
          ],
          steps: [`A = Z + N`, `N = ${p.A} − ${p.Z} = ${neutrons}`, `electrons = Z − q = ${p.Z} − (${p.q}) = ${electrons}`],
          trap: "Charge changes the ELECTRON count only. Isotopes of the same element always have the same Z.",
        });
      }),
      tpl("c2-p2", "Weighted atomic mass", "mass spectrometry", 2, (rng) => {
        const m1 = rng.int(34, 36) + rng.float(0.96, 0.975);
        const m2 = m1 + 2;
        const f1 = rng.int(70, 80) / 100;
        const avg = m1 * f1 + m2 * (1 - f1);
        return numeric("c2-p2", "Weighted atomic mass", "mass spectrometry", {
          prompt: `A recovered mass spectrometer shows two peaks for an element: ${(f1 * 100).toFixed(1)} % at ${m1.toFixed(3)} u and ${(100 - f1 * 100).toFixed(1)} % at ${m2.toFixed(3)} u. Compute the average atomic mass in u.`,
          givens: `peak 1: ${m1.toFixed(3)} u at ${(f1 * 100).toFixed(1)} % · peak 2: ${m2.toFixed(3)} u at ${((1 - f1) * 100).toFixed(1)} %`,
          answer: avg,
          unit: "u",
          sigFigs: 4,
          relTol: 0.002,
          tiers: [
            "The periodic table prints a WEIGHTED AVERAGE, not a simple mean. Each isotope contributes in proportion to its natural abundance.",
            `atomic mass = f₁·m₁ + f₂·m₂ with f₂ = 1 − f₁. Convert the percentages to fractions first (divide by 100).`,
            `= ${m1.toFixed(3)}×${f1.toFixed(3)} + ${m2.toFixed(3)}×${(1 - f1).toFixed(3)} = ${avg.toFixed(4)} u (this pattern identifies chlorine).`,
          ],
          steps: [`f₁ = ${f1.toFixed(3)}, f₂ = ${(1 - f1).toFixed(3)}`, `m = ${m1.toFixed(3)}·${f1.toFixed(3)} + ${m2.toFixed(3)}·${(1 - f1).toFixed(3)}`, `= ${avg.toFixed(4)} u`],
          trap: "Averaging the two masses equally gives a value that matches no element. Weighting is the whole point.",
        });
      }),
      tpl("c2-p3", "Law of multiple proportions", "atomic theory evidence", 2, (rng) => {
        const pair = rng.pick([
          { a: "CO", b: "CO₂", ra: 16 / 12.01, rb: 32 / 12.01, small: "1 : 2" },
          { a: "NO", b: "NO₂", ra: 16 / 14.01, rb: 32 / 14.01, small: "1 : 2" },
          { a: "FeO", b: "Fe₂O₃", ra: 16 / 55.85, rb: 48 / 111.7, small: "2 : 3" },
          { a: "H₂O", b: "H₂O₂", ra: 16 / 2.016, rb: 32 / 2.016, small: "1 : 2" },
        ]);
        const ratio = pair.rb / pair.ra;
        return numeric("c2-p3", "Law of multiple proportions", "atomic theory evidence", {
          prompt: `Two compounds of the same elements: ${pair.a} and ${pair.b}. With a fixed mass of the first element, the masses of the second element combine in a small whole-number ratio. Compute that ratio (larger ÷ smaller) to 3 s.f.`,
          givens: `${pair.a}: ${pair.ra.toFixed(4)} g second element per g first · ${pair.b}: ${pair.rb.toFixed(4)} g per g first`,
          answer: ratio,
          sigFigs: 3,
          relTol: 0.02,
          tiers: [
            "Dalton's third law: fix one element, compare the other. The answer must come out a small whole number — that is the evidence for atoms.",
            `Divide the mass ratio of ${pair.b} by that of ${pair.a}: ${pair.rb.toFixed(4)} ÷ ${pair.ra.toFixed(4)}.`,
            `${pair.rb.toFixed(4)} ÷ ${pair.ra.toFixed(4)} = ${ratio.toFixed(3)} ≈ ${pair.small.split(" : ")[1]} (small whole number → atoms combine in fixed integer ratios).`,
          ],
          steps: [`ratio = ${pair.rb.toFixed(4)}/${pair.ra.toFixed(4)}`, `= ${ratio.toFixed(3)}`, `≈ ${pair.small} — a small whole-number ratio`],
          trap: "If you get 1.5 you must double both to get 3:2 — whole numbers, not necessarily the first ratio you compute.",
        });
      }),
      tpl("c2-p4", "Name it or die", "nomenclature", 2, (rng) => {
        const pool = [
          { f: "Cu(NO₃)₂", n: "copper(II) nitrate", wrong: ["copper nitrite", "copper(II) nitrite", "dicopper nitrate"] },
          { f: "P₂O₃", n: "diphosphorus trioxide", wrong: ["phosphorus oxide", "phosphite", "diphosphorus dioxide"] },
          { f: "H₂SO₃", n: "sulfurous acid", wrong: ["sulfuric acid", "hydrosulfuric acid", "sulfate acid"] },
          { f: "NaClO", n: "sodium hypochlorite", wrong: ["sodium chlorate", "sodium perchlorate", "sodium chloride oxide"] },
          { f: "Fe₂(SO₄)₃", n: "iron(III) sulfate", wrong: ["iron(II) sulfate", "iron sulfate", "diiron trisulfate"] },
          { f: "Mg(OH)₂", n: "magnesium hydroxide", wrong: ["magnesium(II) hydroxide", "manganese hydroxide", "magnesium oxide dihydride"] },
          { f: "N₂O", n: "dinitrogen monoxide", wrong: ["nitrogen oxide", "mononitrogen dioxide", "nitrite"] },
          { f: "Ca(HCO₃)₂", n: "calcium hydrogen carbonate", wrong: ["calcium carbonate", "calcium bicarbonate oxide", "calcium(II) bicarbonate"] },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.n, ...p.wrong]);
        return choice("c2-p4", "Name it or die", "nomenclature", {
          prompt: `A supply crate is stamped "${p.f}" but the label has rotted. Choose the correct IUPAC name so the apothecary does not poison anyone.`,
          choices: opts,
          answer: opts.indexOf(p.n),
          tiers: [
            "First decide: ionic or molecular? Ionic = cation name + anion name (Stock numeral only if the metal has variable charge). Molecular = Greek prefixes on both.",
            `Identify the anion in ${p.f}. Is it monatomic (-ide), oxoanion (-ate/-ite, per-/hypo-), or hydroxide? Then check whether the metal needs a Roman numeral by charge balance.`,
            `${p.f} is ${p.n}. The charge balance decides the numeral, and the oxygen count decides -ate vs -ite vs hypo-/per-.`,
          ],
          steps: [`formula ${p.f}`, "classify anion + balance charge", `→ ${p.n}`],
          trap: "-ite vs -ate is an oxygen-count difference that changes toxicity (nitrite vs nitrate). Hypo-/per- shifts it one more oxygen each way.",
        });
      }),
      tpl("c2-p5", "Empirical vs molecular formula", "formula determination", 2, (rng) => {
        const cases = [
          { emp: "CH₂O", empMass: mm([["C", 1], ["H", 2], ["O", 1]]), mult: 6, mol: "C₆H₁₂O₆", name: "glucose" },
          { emp: "CH", empMass: mm([["C", 1], ["H", 1]]), mult: 6, mol: "C₆H₆", name: "benzene" },
          { emp: "NO₂", empMass: mm([["N", 1], ["O", 2]]), mult: 2, mol: "N₂O₄", name: "dinitrogen tetroxide" },
          { emp: "CH₂", empMass: mm([["C", 1], ["H", 2]]), mult: 3, mol: "C₃H₆", name: "propene" },
        ];
        const c = rng.pick(cases);
        const molar = c.empMass * c.mult;
        return numeric("c2-p5", "Empirical vs molecular formula", "formula determination", {
          prompt: `Combustion analysis gives the empirical formula ${c.emp} for a scavenged solvent (${c.name}). Mass spectrometry reports a molar mass of ${molar.toFixed(2)} g/mol. How many empirical units are in one molecule? (Report the integer multiplier n.)`,
          givens: `empirical formula = ${c.emp} · empirical mass = ${c.empMass.toFixed(2)} g/mol · molar mass = ${molar.toFixed(2)} g/mol`,
          answer: c.mult,
          sigFigs: 2,
          relTol: 0.02,
          tiers: [
            "The molecular formula is always a whole-number multiple of the empirical formula. Find that multiple by dividing masses.",
            `n = molar mass ÷ empirical formula mass = ${molar.toFixed(2)} ÷ ${c.empMass.toFixed(2)}.`,
            `n = ${molar.toFixed(2)}/${c.empMass.toFixed(2)} = ${c.mult} → molecular formula = ${c.mol}.`,
          ],
          steps: [`empirical mass of ${c.emp} = ${c.empMass.toFixed(2)} g/mol`, `n = ${molar.toFixed(2)}/${c.empMass.toFixed(2)} = ${c.mult}`, `molecular formula = ${c.mol}`],
          trap: "Empirical formulas hide the size. Only the molar mass tells you whether you have formaldehyde (CH₂O) or glucose (C₆H₁₂O₆).",
        });
      }),
      tpl("c2-p6", "Counting atoms in a formula unit", "formula reading", 1, (rng) => {
        const pool = [
          { f: "(NH₄)₂SO₄", el: "H", n: 8, why: "2 × NH₄ gives 8 H; the subscript outside the parenthesis multiplies everything inside." },
          { f: "CuSO₄·5H₂O", el: "O", n: 9, why: "4 from sulfate + 5 from the water of hydration = 9." },
          { f: "Ca₃(PO₄)₂", el: "O", n: 8, why: "2 × PO₄ = 8 oxygens." },
          { f: "Al₂(SO₄)₃", el: "S", n: 3, why: "The 3 multiplies the whole sulfate group." },
          { f: "Fe(NO₃)₃", el: "N", n: 3, why: "Three nitrate groups, one N each." },
          { f: "Mg₃(PO₄)₂", el: "P", n: 2, why: "Two phosphate groups." },
        ];
        const p = rng.pick(pool);
        return numeric("c2-p6", "Counting atoms in a formula unit", "formula reading", {
          prompt: `How many ${p.el} atoms are present in ONE formula unit of ${p.f}?`,
          givens: `formula = ${p.f}`,
          answer: p.n,
          sigFigs: 2,
          relTol: 0.001,
          tiers: [
            "A subscript outside parentheses multiplies every atom inside. A hydrate dot adds whole water molecules.",
            `Break ${p.f} into its groups, count ${p.el} in one group, then multiply by the group subscript.`,
            p.why + ` Answer: ${p.n}.`,
          ],
          steps: [`formula ${p.f}`, p.why, `→ ${p.n} atoms of ${p.el}`],
          trap: "Forgetting the outer subscript (writing 4 O instead of 8 in Ca₃(PO₄)₂) is the single most common formula error.",
        });
      }),
      tpl("c2-p7", "Millikan arithmetic", "charge quantisation", 3, (rng) => {
        const n = rng.int(2, 6);
        const q = n * 1.602e-19;
        return numeric("c2-p7", "Millikan arithmetic", "charge quantisation", {
          prompt: `A balanced oil drop carries ${n} excess electrons. Report its charge in coulombs (scientific notation accepted, e.g. 3.20e-19).`,
          givens: `e = 1.602 × 10⁻¹⁹ C · q = n·e · n = ${n}`,
          answer: q,
          unit: "C",
          sigFigs: 4,
          relTol: 0.01,
          tiers: [
            "Charge is granular: q = n × e. Multiply, do not divide.",
            `q = ${n} × 1.602 × 10⁻¹⁹ C.`,
            `q = ${q.toExponential(3)} C. In calculator form: ${n * 1.602}e-19.`,
          ],
          steps: [`q = n·e`, `= ${n} × 1.602e-19`, `= ${q.toExponential(3)} C`],
          trap: "Millikan never found a fractional multiple of e — that IS the discovery. Any 'half electron' answer means a division error.",
        });
      }),
      tpl("c2-p8", "The gold-foil verdict", "atomic models", 1, (rng) => {
        void rng;
        return choice("c2-p8", "The gold-foil verdict", "atomic models", {
          prompt: "In the simulation you fired α particles at gold. Under the plum-pudding model essentially all passed straight through; under the nuclear model about 1 in 8000 reversed direction. Which conclusion is FORCED by the backscattering?",
          choices: [
            "Atoms are mostly empty space with a tiny, massive, positively charged nucleus",
            "Electrons orbit the nucleus in fixed circular paths like planets",
            "Gold atoms are larger than alpha particles",
            "The positive charge is spread evenly through the atom, as Thomson proposed",
          ],
          answer: 0,
          tiers: [
            "To reverse a fast, massive α particle you need an enormous repulsive force in a very small volume. Spread-out charge cannot deliver it.",
            "Coulomb force grows as 1/r². Only a concentrated positive charge gets close enough to produce a huge force; and most α missing it proves the atom is mostly empty.",
            "The nucleus must contain nearly all the mass AND all the positive charge in ~10⁻¹⁵ m, while the atom is ~10⁻¹⁰ m across — a ratio of 100 000:1.",
          ],
          steps: ["Most α pass through → atom is mostly empty", "Some deflect strongly → concentrated positive charge", "1 in 8000 reverses → tiny massive nucleus"],
          trap: "Rutherford's model does NOT include quantised planetary orbits — that is Bohr, and it fails for anything bigger than hydrogen.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — Weighing the Phlogiston",
    mystery:
      "Chemical Mystery: Vex publicly 'proves' phlogiston by burning magnesium — the brilliant white flame must be the fire-spirit escaping. The ash weighs MORE than the metal. Explain the mass gain with oxygen stoichiometry, then identify the 'sacred salt' he sells as a cure (it is a chloride) by precipitating it as AgCl.",
    intro: [
      { s: "vex", t: "Behold! Magnesium burns with the light of a captured star — that is phlogiston leaving the metal. Kneel and pay.", e: "smug" },
      { s: "bram", t: "Hold on. I weighed the ribbon before: a certain mass. I weighed the white ash after. It is HEAVIER. If something left, why did it get heavier?", e: "shock" },
      { s: "kira", t: "Because something ARRIVED. Oxygen from the air, bonding into MgO. The flame is energy leaving, not mass. Now we weigh the belief out of existence.", e: "hype" },
      { s: "tala", t: "And his 'sacred healing salt'? I suspect common chloride. Prove it with silver — nothing hides from AgCl.", e: "think" },
    ],
    stages: [
      { kind: "dialogue", lines: [{ s: "narrator", t: "STAGE 1 — Quantify the mass gain when magnesium burns in air: 2 Mg + O₂ → 2 MgO." }] },
      {
        kind: "problem",
        label: "Stage 1 · where did the extra mass come from?",
        template: tpl("c2-b1", "Magnesium combustion mass gain", "conservation of mass", 2, () => {
          const mgMass = 2.43;
          const mmMg = MM.Mg, mmMgO = mm([["Mg", 1], ["O", 1]]);
          const product = (mgMass / mmMg) * mmMgO;
          return numeric("c2-b1", "Magnesium combustion mass gain", "conservation of mass", {
            prompt: `Bram burns ${mgMass.toFixed(2)} g of magnesium ribbon in air (2 Mg + O₂ → 2 MgO) and collects all the white ash. Predict the mass of MgO produced, in grams.`,
            givens: `M(Mg) = ${mmMg.toFixed(2)} g/mol · M(MgO) = ${mmMgO.toFixed(2)} g/mol · 2 Mg + O₂ → 2 MgO`,
            answer: product,
            unit: "g",
            sigFigs: 3,
            tiers: [
              "Conservation of mass: the ash weighs more because oxygen from the air is now part of it. Nothing magical escaped.",
              `Convert grams of Mg to moles, use the 2:2 (1:1) mole ratio, convert moles of MgO back to grams.`,
              `n(Mg) = ${mgMass.toFixed(2)}/${mmMg.toFixed(2)} = 0.100 mol → n(MgO) = 0.100 mol → m = 0.100 × ${mmMgO.toFixed(2)} = ${product.toFixed(2)} g.`,
            ],
            steps: [`n(Mg) = ${mgMass.toFixed(2)}/${mmMg.toFixed(2)} = 0.100 mol`, `1:1 ratio → n(MgO) = 0.100 mol`, `m(MgO) = 0.100 × ${mmMgO.toFixed(2)} = ${product.toFixed(2)} g`, `mass gain = ${(product - mgMass).toFixed(2)} g = oxygen consumed`],
            trap: "Lavoisier's sealed-flask experiment settled this in 1774: total mass is unchanged. Phlogiston has negative weight only if you never weigh the air.",
          });
        }),
      },
      { kind: "dialogue", lines: [
        { s: "vex", t: "A numerical trick! My sacred salt still cures — and your 'oxygen' cannot explain its power.", e: "angry" },
        { s: "tala", t: "Then let us identify it. Silver nitrate plus chloride gives a white curd that darkens in sunlight and does not dissolve in acid. Nothing else in his cabinet does that.", e: "smug" },
      ] },
      {
        kind: "puzzle",
        label: "Stage 2 · the precipitation test",
        puzzle: {
          kind: "balance",
          brief: "Write the balanced molecular equation for the confirmatory chloride test, then strip it to the net ionic equation.",
          species: ["AgNO₃", "NaCl", "AgCl", "NaNO₃"],
          split: 2,
          solution: [1, 1, 1, 1],
          trap: "It balances 1:1:1:1 — the trap is skipping the net ionic step. Na⁺ and NO₃⁻ are spectators: Ag⁺(aq) + Cl⁻(aq) → AgCl(s).",
        },
      },
      {
        kind: "problem",
        label: "Stage 3 · gravimetric proof",
        template: tpl("c2-b2", "Gravimetric chloride identification", "gravimetric analysis", 3, () => {
          const agcl = 2.452;
          const mmAgCl = mm([["Ag", 1], ["Cl", 1]]);
          const mmNaCl = mm([["Na", 1], ["Cl", 1]]);
          const nacl = (agcl / mmAgCl) * mmNaCl;
          return numeric("c2-b2", "Gravimetric chloride identification", "gravimetric analysis", {
            prompt: `Dissolving ${nacl > 0 ? "a 1.000 g sample of Vex's 'sacred salt'" : "the sample"} in water and adding excess AgNO₃ yields ${agcl.toFixed(3)} g of AgCl after filtering and drying. Assuming the salt is pure NaCl, what mass of NaCl does that AgCl correspond to, in grams?`,
            givens: `AgCl collected = ${agcl.toFixed(3)} g · M(AgCl) = ${mmAgCl.toFixed(2)} g/mol · M(NaCl) = ${mmNaCl.toFixed(2)} g/mol · Ag⁺ + Cl⁻ → AgCl(s) (1:1)`,
            answer: nacl,
            unit: "g",
            sigFigs: 3,
            tiers: [
              "Every mole of AgCl contains exactly one mole of Cl⁻, which came from one mole of NaCl. Follow the chloride, not the silver.",
              `n(AgCl) = mass/M = ${agcl.toFixed(3)}/${mmAgCl.toFixed(2)}. Then n(NaCl) = n(AgCl), and m(NaCl) = n × ${mmNaCl.toFixed(2)}.`,
              `n(AgCl) = ${(agcl / mmAgCl).toFixed(5)} mol → m(NaCl) = ${(agcl / mmAgCl).toFixed(5)} × ${mmNaCl.toFixed(2)} = ${nacl.toFixed(3)} g. (Consistent with the ~1 g sample → the salt IS sodium chloride.)`,
            ],
            steps: [`n(AgCl) = ${agcl.toFixed(3)}/${mmAgCl.toFixed(2)} = ${(agcl / mmAgCl).toFixed(5)} mol`, `n(Cl⁻) = n(NaCl) = ${(agcl / mmAgCl).toFixed(5)} mol`, `m(NaCl) = ${(agcl / mmAgCl).toFixed(5)} × ${mmNaCl.toFixed(2)} = ${nacl.toFixed(3)} g`],
            trap: "Gravimetry demands drying to constant mass — wet AgCl reads heavy and inflates the chloride.",
          });
        }),
      },
    ],
    outro: [
      { s: "bram", t: "It's SALT. He's been selling us table salt for eleven winters and calling it sacred.", e: "shock" },
      { s: "vex", t: "The people WANT wonder! You give them numbers. Numbers do not warm a village in winter.", e: "angry" },
      { s: "kira", t: "Numbers give them a vacuum tube, a balance and a naming system that stops them poisoning each other. That is wonder with a warranty.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — Vacuum Tube Bench & Elemental Nomenclature Codex. Element badges: He, Ne, Au, Cl." },
    ],
    reward: "Vacuum Tube Bench & Elemental Nomenclature Codex",
  },
};

/* ──────────────────────────── CHAPTER 3 ─────────────────────────────────── */

const ch3: Chapter = {
  id: 3,
  arc: 1,
  title: "Mass Relationships in Chemical Reactions",
  subtitle: "Feed the village: moles, limiting reactants and honest yields",
  crisis:
    "Spring planting is three weeks away and the fields are dead. Ammonia must be made from the nitrogen in the air and hydrogen from charcoal gas — but the village has a FIXED pile of each reagent. Guess wrong and the crop dies; guess right and you have invented the concept of the limiting reactant.",
  invention: {
    name: "The Mole Bridge & Crop-Scale Stoichiometry Ledger",
    icon: "⚖️",
    desc: "A ledger that converts mass ↔ moles ↔ particles on every trade route, plus a calibrated hopper system that stops anyone over- or under-charging a reactor.",
  },
  prerequisites: [1, 2],
  elementBadges: ["N", "Mg", "S"],
  sections: [
    "3.1 Atomic masses and the mole (Avogadro's number)",
    "3.2 Molar mass and the mass spectrometer",
    "3.3 Percent composition of compounds",
    "3.4 Determining empirical and molecular formulas from combustion data",
    "3.5 Writing and balancing chemical equations",
    "3.6 Stoichiometry: moles and mass relationships in the laboratory",
    "3.7 Limiting reactants and theoretical / actual / percent yield",
    "3.8 Atom economy and green chemistry",
  ],
  equations: [
    { eq: "n = m / M", name: "Moles from mass", note: "M in g/mol. The bridge between the balance and the equation." },
    { eq: "N = n × Nₐ", name: "Particle count", note: "Nₐ = 6.022 × 10²³ mol⁻¹." },
    { eq: "% element = (n·M_element / M_compound) × 100", name: "Percent composition", note: "Must sum to 100 % within rounding." },
    { eq: "% yield = (actual / theoretical) × 100", name: "Percent yield", note: "Always ≤ 100 %; above 100 % means the product is wet or impure." },
    { eq: "atom economy = (M_desired / Σ M_all products) × 100", name: "Atom economy", note: "A high-yield reaction can still waste most of its atoms." },
  ],
  vocab: [
    { term: "Mole", def: "The amount containing exactly 6.022 × 10²³ elementary entities." },
    { term: "Molar mass M", def: "Mass of one mole in g/mol; numerically equal to the atomic/molecular mass in u." },
    { term: "Limiting reactant", def: "The reagent that is consumed first and therefore caps the product." },
    { term: "Theoretical yield", def: "Maximum product calculated from the limiting reactant." },
    { term: "Actual yield", def: "What you actually isolated — always less, from side reactions, equilibria and handling loss." },
    { term: "Coefficient", def: "The integer in front of a formula; the mole ratio used in every calculation." },
  ],
  traps: [
    "NEVER convert grams of A directly to grams of B. The path is always g A → mol A → mol B → g B.",
    "Compare n/coefficient for EACH reactant to find the limiter — the smaller n is not automatically limiting.",
    "Subscripts are never changed to balance an equation; only coefficients.",
    "Percent yield over 100 % signals a wet or contaminated product, not a miracle.",
    "Combustion analysis gives C from CO₂ and H from H₂O; oxygen is found by DIFFERENCE from the original sample mass.",
  ],
  coldOpen: [
    { s: "tala", t: "Three weeks to planting. The nitrogen trap gives us air-nitrogen, the charcoal gasifier gives hydrogen, and we have exactly one pile of each. How much ammonia can we make?", e: "grim" },
    { s: "bram", t: "Easy — the bigger pile makes more product.", e: "calm" },
    { s: "kira", t: "NO! And that mistake starves villages. The equation is N₂ + 3H₂ → 2NH₃. Hydrogen is consumed three times faster per mole of nitrogen, so the bigger pile can still run out FIRST.", e: "shock" },
    { s: "bram", t: "WAIT. So the recipe decides who runs out, not the size of the sack?", e: "shock" },
    { s: "kira", t: "That is the limiting reactant, and it is the reason you weigh reagents instead of shovelling them. Let me show you the molecules doing it.", e: "hype" },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "In the vessel you can SEE the reaction stop. Slide the hydrogen down and watch the nitrogen bounce around unused — that leftover is the excess reagent, and it costs money.", e: "think" },
      { s: "tala", t: "And the yield? I never get the theoretical amount. Am I bad at chemistry?", e: "think" },
      { s: "kira", t: "Nobody does. Losses are physical: filtration, transfer, side reactions. Report the percent yield honestly and you are doing better science than the Order.", e: "hype" },
    ],
    sims: [
      { id: "vessel", title: "Stoichiometry Vessel", why: "Live limiting-reactant particle chamber with extent of reaction ξ, excess reagent, theoretical yield and percent yield." },
    ],
    objectives: [
      { id: SIM_GOALS.vessel[0], text: "For at least two different recipes, correctly name the limiting reactant from the mole ratios (not from the bigger pile).", sim: "vessel" },
      { id: SIM_GOALS.vessel[1], text: "Compute the leftover excess reagent in moles to within 4 %.", sim: "vessel" },
      { id: SIM_GOALS.vessel[2], text: "Set an actual isolated mass and report the percent yield correctly.", sim: "vessel" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "Before you scale up to the whole valley, balance the ammonia recipe AND prove you can charge the reactor by mass, not by feel.", e: "smug" },
      { s: "kira", t: "Two puzzles: coefficients first, then a real mass-to-mass conversion with a limiting reagent. Balance or starve.", e: "hype" },
    ],
    puzzle: {
      kind: "stoich",
      brief: "Charge the ammonia reactor: you have fixed masses of N₂ and H₂. Find the limiting reactant and the theoretical mass of NH₃.",
      equation: "N₂ + 3 H₂ → 2 NH₃",
      coefficients: [1, 3, 2],
      species: [
        { formula: "N₂", molarMass: 28.02 },
        { formula: "H₂", molarMass: 2.016 },
        { formula: "NH₃", molarMass: 17.03 },
      ],
      available: [56.04, 9.072],
      askedProduct: 2,
      trap: "n(N₂) = 56.04/28.02 = 2.000 mol; n(H₂) = 9.072/2.016 = 4.500 mol. ξ from N₂ = 2.000, ξ from H₂ = 4.500/3 = 1.500 → H₂ is limiting, so NH₃ = 2 × 1.500 = 3.000 mol = 51.09 g. The bigger mole pile of H₂ still loses.",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "You speak of 'moles'. A mole is a burrowing animal. This is why the Old World fell — it invented invisible currencies.", e: "smug" },
      { s: "kira", t: "A mole is a COUNT, like a dozen. Six point zero two two times ten to the twenty-third of them. And it is the only reason you can weigh out a reaction instead of guessing.", e: "hype" },
    ],
    problems: [
      tpl("c3-p1", "Molar mass of a fertilizer salt", "molar mass", 1, (rng) => {
        const pool = [
          { f: "(NH₄)₂SO₄", parts: [["N", 2], ["H", 8], ["S", 1], ["O", 4]] as [string, number][], n: "ammonium sulfate" },
          { f: "Ca(NO₃)₂", parts: [["Ca", 1], ["N", 2], ["O", 6]] as [string, number][], n: "calcium nitrate" },
          { f: "K₃PO₄", parts: [["K", 3], ["P", 1], ["O", 4]] as [string, number][], n: "potassium phosphate" },
          { f: "Mg(HCO₃)₂", parts: [["Mg", 1], ["H", 2], ["C", 2], ["O", 6]] as [string, number][], n: "magnesium bicarbonate" },
        ];
        const p = rng.pick(pool);
        const M = mm(p.parts);
        return numeric("c3-p1", "Molar mass of a fertilizer salt", "molar mass", {
          prompt: `Compute the molar mass of ${p.f} (${p.n}) in g/mol to two decimal places.`,
          givens: p.parts.map(([el, n]) => `${el} = ${MM[el].toFixed(2)} × ${n}`).join(" · "),
          answer: M,
          unit: "g/mol",
          sigFigs: 5,
          relTol: 0.002,
          tiers: [
            "Sum (subscript × atomic mass) for every element. Subscripts outside parentheses multiply the whole group.",
            `Break ${p.f} into ${p.parts.map(([el, n]) => `${n}×${el}`).join(", ")}, then multiply each count by its atomic mass and add.`,
            p.parts.map(([el, n]) => `${n}×${MM[el].toFixed(2)} = ${(n * MM[el]).toFixed(2)}`).join("; ") + ` → total ${M.toFixed(2)} g/mol.`,
          ],
          steps: [...p.parts.map(([el, n]) => `${n} × ${MM[el].toFixed(2)} = ${(n * MM[el]).toFixed(2)}`), `M(${p.f}) = ${M.toFixed(2)} g/mol`],
          trap: "Atomic masses are weighted isotope averages — never round them to whole numbers mid-calculation.",
        });
      }),
      tpl("c3-p2", "Mass ↔ moles ↔ particles", "mole conversions", 2, (rng) => {
        const pool = [
          { f: "H₂O", parts: [["H", 2], ["O", 1]] as [string, number][] },
          { f: "CO₂", parts: [["C", 1], ["O", 2]] as [string, number][] },
          { f: "NaCl", parts: [["Na", 1], ["Cl", 1]] as [string, number][] },
          { f: "NH₃", parts: [["N", 1], ["H", 3]] as [string, number][] },
        ];
        const p = rng.pick(pool);
        const M = mm(p.parts);
        const mass = clean(rng, 20, 240, 3);
        const n = mass / M;
        const N = n * 6.022e23;
        return numeric("c3-p2", "Mass ↔ moles ↔ particles", "mole conversions", {
          prompt: `A sample of ${p.f} weighs ${mass} g. How many FORMULA UNITS (molecules) does it contain? Report as a decimal coefficient × 10²³, e.g. enter 8.03 to mean 8.03 × 10²³.`,
          givens: `M(${p.f}) = ${M.toFixed(2)} g/mol · Nₐ = 6.022 × 10²³ mol⁻¹ · m = ${mass} g`,
          answer: N / 1e23,
          unit: "×10²³ units",
          sigFigs: 3,
          relTol: 0.015,
          tiers: [
            "Two bridges: grams → moles (divide by molar mass), moles → particles (multiply by Avogadro's number).",
            `n = ${mass}/${M.toFixed(2)} mol, then N = n × 6.022 × 10²³.`,
            `n = ${(mass / M).toFixed(4)} mol → N = ${(mass / M).toFixed(4)} × 6.022e23 = ${N.toExponential(3)} = ${(N / 1e23).toFixed(2)} × 10²³ units.`,
          ],
          steps: [`n = ${mass} g / ${M.toFixed(2)} g/mol = ${(mass / M).toFixed(4)} mol`, `N = n × Nₐ = ${(N / 1e23).toFixed(3)} × 10²³`],
          trap: "Multiplying by Avogadro's number FIRST (before converting to moles) inflates the answer by a factor of ~M.",
        });
      }),
      tpl("c3-p3", "Percent composition", "composition", 2, (rng) => {
        const pool = [
          { f: "Fe₂O₃", parts: [["Fe", 2], ["O", 3]] as [string, number][], el: "Fe" },
          { f: "(NH₄)₂SO₄", parts: [["N", 2], ["H", 8], ["S", 1], ["O", 4]] as [string, number][], el: "N" },
          { f: "CaCO₃", parts: [["Ca", 1], ["C", 1], ["O", 3]] as [string, number][], el: "Ca" },
          { f: "KCl", parts: [["K", 1], ["Cl", 1]] as [string, number][], el: "Cl" },
        ];
        const p = rng.pick(pool);
        const M = mm(p.parts);
        const count = p.parts.find(([el]) => el === p.el)?.[1] ?? 1;
        const pct = (count * MM[p.el] * 100) / M;
        return numeric("c3-p3", "Percent composition", "composition", {
          prompt: `What is the mass percent of ${p.el} in ${p.f}? Report as a percentage (e.g. 43.7 for 43.7 %).`,
          givens: `M(${p.f}) = ${M.toFixed(2)} g/mol · ${count} × ${p.el} at ${MM[p.el].toFixed(2)} g/mol`,
          answer: pct,
          unit: "%",
          sigFigs: 3,
          tiers: [
            "Mass percent = (total mass of that element in ONE mole) ÷ (molar mass of compound) × 100.",
            `%${p.el} = (${count} × ${MM[p.el].toFixed(2)}) / ${M.toFixed(2)} × 100.`,
            `= (${(count * MM[p.el]).toFixed(2)} / ${M.toFixed(2)}) × 100 = ${pct.toFixed(2)} %.`,
          ],
          steps: [`mass of ${p.el} in 1 mol = ${count} × ${MM[p.el].toFixed(2)} = ${(count * MM[p.el]).toFixed(2)} g`, `% = ${(count * MM[p.el]).toFixed(2)}/${M.toFixed(2)} × 100 = ${pct.toFixed(2)} %`],
          trap: "Ore grade questions use exactly this: %Fe in Fe₂O₃ is 69.9 %, which is why haematite is the premium iron ore.",
        });
      }),
      tpl("c3-p4", "Balancing the burner", "balancing equations", 2, (rng) => {
        const pool = [
          { eq: "C₃H₈ + O₂ → CO₂ + H₂O", ask: "O₂", coef: 5, full: "C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O" },
          { eq: "C₂H₆ + O₂ → CO₂ + H₂O", ask: "O₂", coef: 3.5, full: "2 C₂H₆ + 7 O₂ → 4 CO₂ + 6 H₂O (O₂ coefficient 7 when doubled)" },
          { eq: "Fe₂O₃ + CO → Fe + CO₂", ask: "CO", coef: 3, full: "Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂" },
          { eq: "Al + O₂ → Al₂O₃", ask: "O₂", coef: 3, full: "4 Al + 3 O₂ → 2 Al₂O₃" },
          { eq: "NH₃ + O₂ → NO + H₂O", ask: "O₂", coef: 5, full: "4 NH₃ + 5 O₂ → 4 NO + 6 H₂O" },
        ];
        const p = rng.pick(pool);
        return numeric("c3-p4", "Balancing the burner", "balancing equations", {
          prompt: `Balance ${p.eq} using the SMALLEST WHOLE-NUMBER coefficients, then report the coefficient of ${p.ask}.`,
          givens: `unbalanced: ${p.eq} · balanced reference: ${p.full}`,
          answer: p.eq.includes("C₂H₆") ? 7 : p.coef,
          sigFigs: 2,
          relTol: 0.001,
          tiers: [
            "Balance elements that appear in only one species on each side FIRST; leave free elements (O₂) until last, then clear fractions by doubling.",
            `Count each element on both sides of ${p.eq}. Fix C (or the metal), then H, then solve for O₂ last.`,
            p.full + ` → coefficient of ${p.ask} = ${p.eq.includes("C₂H₆") ? 7 : p.coef}.`,
          ],
          steps: [p.eq, p.full, `coefficient of ${p.ask} = ${p.eq.includes("C₂H₆") ? 7 : p.coef}`],
          trap: "Never change a subscript to balance — that changes the substance. Only coefficients move.",
        });
      }),
      tpl("c3-p5", "Mass-to-mass stoichiometry", "stoichiometry", 2, (rng) => {
        const massMg = clean(rng, 12, 96, 3);
        const MMg = MM.Mg;
        const MMgO = mm([["Mg", 1], ["O", 1]]);
        const product = (massMg / MMg) * MMgO;
        return numeric("c3-p5", "Mass-to-mass stoichiometry", "stoichiometry", {
          prompt: `Bram burns ${massMg} g of magnesium ribbon in excess oxygen (2 Mg + O₂ → 2 MgO). Predict the mass of magnesium oxide produced, in grams.`,
          givens: `M(Mg) = ${MMg.toFixed(2)} g/mol · M(MgO) = ${MMgO.toFixed(2)} g/mol · 2 Mg + O₂ → 2 MgO (Mg:MgO = 1:1)`,
          answer: product,
          unit: "g",
          sigFigs: 3,
          tiers: [
            "The only legal path is grams → moles → moles → grams. The mole ratio comes from the coefficients, never from the masses.",
            `n(Mg) = ${massMg}/${MMg.toFixed(2)}. The ratio Mg:MgO is 2:2 = 1:1, so n(MgO) = n(Mg). Then m = n × ${MMgO.toFixed(2)}.`,
            `n(Mg) = ${(massMg / MMg).toFixed(4)} mol → m(MgO) = ${(massMg / MMg).toFixed(4)} × ${MMgO.toFixed(2)} = ${product.toFixed(3)} g.`,
          ],
          steps: [`n(Mg) = ${massMg}/${MMg.toFixed(2)} = ${(massMg / MMg).toFixed(4)} mol`, `1:1 → n(MgO) = ${(massMg / MMg).toFixed(4)} mol`, `m = ${(massMg / MMg).toFixed(4)} × ${MMgO.toFixed(2)} = ${product.toFixed(3)} g`],
          trap: "The product weighs MORE than the metal because oxygen joined it. Mass is conserved overall, not per substance.",
        });
      }),
      tpl("c3-p6", "Limiting reactant & theoretical yield", "limiting reactant", 3, (rng) => {
        const massN2 = clean(rng, 28, 84, 3);
        const massH2 = clean(rng, 4, 18, 3);
        const MN2 = mm([["N", 2]]);
        const MH2 = mm([["H", 2]]);
        const MNH3 = mm([["N", 1], ["H", 3]]);
        const nN2 = massN2 / MN2;
        const nH2 = massH2 / MH2;
        const xiN2 = nN2 / 1;
        const xiH2 = nH2 / 3;
        const xi = Math.min(xiN2, xiH2);
        const yieldNH3 = xi * 2 * MNH3;
        const limiter = xiN2 <= xiH2 ? "N₂" : "H₂";
        return numeric("c3-p6", "Limiting reactant & theoretical yield", "limiting reactant", {
          prompt: `The reactor is charged with ${massN2} g N₂ and ${massH2} g H₂ for N₂ + 3 H₂ → 2 NH₃. Compute the theoretical yield of NH₃ in grams.`,
          givens: `M(N₂) = ${MN2.toFixed(2)} · M(H₂) = ${MH2.toFixed(3)} · M(NH₃) = ${MNH3.toFixed(2)} g/mol · N₂ + 3H₂ → 2NH₃`,
          answer: yieldNH3,
          unit: "g",
          sigFigs: 3,
          tiers: [
            "Convert BOTH masses to moles, then divide each by its own coefficient. The smaller quotient identifies the limiting reactant — and only that one may be used to compute product.",
            `n(N₂) = ${massN2}/${MN2.toFixed(2)} = ${nN2.toFixed(4)} mol (÷1 → ${xiN2.toFixed(4)}) · n(H₂) = ${massH2}/${MH2.toFixed(3)} = ${nH2.toFixed(4)} mol (÷3 → ${xiH2.toFixed(4)}). Limiter = ${limiter}.`,
            `ξ = ${xi.toFixed(4)} mol reaction → n(NH₃) = 2ξ = ${(2 * xi).toFixed(4)} mol → m = ${(2 * xi).toFixed(4)} × ${MNH3.toFixed(2)} = ${yieldNH3.toFixed(3)} g.`,
          ],
          steps: [
            `n(N₂) = ${massN2}/${MN2.toFixed(2)} = ${nN2.toFixed(4)} mol`,
            `n(H₂) = ${massH2}/${MH2.toFixed(3)} = ${nH2.toFixed(4)} mol`,
            `ξ(N₂) = ${xiN2.toFixed(4)} · ξ(H₂) = ${xiH2.toFixed(4)} → limiting = ${limiter}`,
            `n(NH₃) = 2 × ${xi.toFixed(4)} = ${(2 * xi).toFixed(4)} mol`,
            `m(NH₃) = ${(2 * xi).toFixed(4)} × ${MNH3.toFixed(2)} = ${yieldNH3.toFixed(3)} g`,
          ],
          trap: "The reactant with the smaller MASS or smaller MOLE count is not automatically limiting — divide by the coefficient first.",
        });
      }),
      tpl("c3-p7", "Percent yield audit", "yield", 2, (rng) => {
        const theo = clean(rng, 40, 220, 3);
        const pct = rng.int(58, 94);
        const actual = roundSig((theo * pct) / 100, 3);
        return numeric("c3-p7", "Percent yield audit", "yield", {
          prompt: `Tala's run has a theoretical yield of ${theo} g but she isolates ${actual} g of dry product after filtration. Report the percent yield.`,
          givens: `theoretical = ${theo} g · actual = ${actual} g · % yield = (actual/theoretical) × 100`,
          answer: (actual / theo) * 100,
          unit: "%",
          sigFigs: 3,
          tiers: [
            "Actual over theoretical, times one hundred. Anything above 100 % means your product is wet or contaminated.",
            `% yield = (${actual}/${theo}) × 100.`,
            `% yield = ${(actual / theo).toFixed(5)} × 100 = ${((actual / theo) * 100).toFixed(2)} %.`,
          ],
          steps: [`ratio = ${actual}/${theo} = ${(actual / theo).toFixed(5)}`, `% yield = ${((actual / theo) * 100).toFixed(2)} %`],
          trap: "Losses are physical and unavoidable (transfer, filtration, solubility). A 65 % yield is normal, not a failure.",
        });
      }),
      tpl("c3-p8", "Combustion analysis", "empirical formula", 3, (rng) => {
        const cases = [
          { name: "ethanol", co2: 1.913, h2o: 1.174, sample: 1.000, emp: "C₂H₆O" },
          { name: "phenol", co2: 4.209, h2o: 0.861, sample: 1.500, emp: "C₆H₆O" },
          { name: "acetic acid", co2: 1.466, h2o: 0.600, sample: 1.000, emp: "CH₂O" },
        ];
        const c = rng.pick(cases);
        const opts = rng.shuffled([c.emp, "CH₂O₂", "C₃H₈O", "C₂H₄O₂"]);
        return choice("c3-p8", "Combustion analysis", "empirical formula", {
          prompt: `Combustion of ${c.sample.toFixed(3)} g of an unknown liquid (${c.name}) gives ${c.co2.toFixed(3)} g CO₂ and ${c.h2o.toFixed(3)} g H₂O. Which empirical formula fits?`,
          choices: [...new Set(opts)],
          answer: [...new Set(opts)].indexOf(c.emp),
          tiers: [
            "ALL the carbon in CO₂ came from the sample, and ALL the hydrogen in H₂O came from the sample. Oxygen is found by DIFFERENCE.",
            `n(C) = ${c.co2.toFixed(3)}/44.01 · n(H) = 2 × ${c.h2o.toFixed(3)}/18.02 · m(O) = ${c.sample.toFixed(3)} − m(C) − m(H) → n(O) = m(O)/16.00. Then divide all by the smallest.`,
            `n(C) = ${(c.co2 / 44.01).toFixed(4)} mol, n(H) = ${((2 * c.h2o) / 18.02).toFixed(4)} mol, m(O) = ${(c.sample - (c.co2 / 44.01) * 12.01 - ((2 * c.h2o) / 18.02) * 1.008).toFixed(4)} g → n(O) = ${((c.sample - (c.co2 / 44.01) * 12.01 - ((2 * c.h2o) / 18.02) * 1.008) / 16.0).toFixed(4)} mol. Dividing by the smallest gives ${c.emp}.`,
          ],
          steps: [
            `n(C) = ${c.co2.toFixed(3)}/44.01 = ${(c.co2 / 44.01).toFixed(4)} mol`,
            `n(H) = 2 × ${c.h2o.toFixed(3)}/18.02 = ${((2 * c.h2o) / 18.02).toFixed(4)} mol`,
            `m(O) = ${c.sample.toFixed(3)} − mass C − mass H`,
            `divide by smallest n → ${c.emp}`,
          ],
          trap: "The oxygen in CO₂ and H₂O mostly came from the combustion AIR — you may only assign oxygen to the sample by mass difference.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The Ammonia Ransom",
    mystery:
      "Chemistry in Action (Haber-Bosch preview): Vex has seized the village's only nitrogen-fixation yard and demands half the harvest for 'blessed fertilizer'. You must out-produce him from a fixed pile of reagents, prove which reagent is limiting, and report an honest yield — in public, with a balance.",
    intro: [
      { s: "vex", t: "My yard makes fertilizer by blessing. Yours makes it by... counting. Let us see whose pile feeds the valley.", e: "smug" },
      { s: "tala", t: "He has more nitrogen than us. The village already believes he will win.", e: "grim" },
      { s: "kira", t: "He has more N₂ and less H₂, and the recipe eats hydrogen three times faster. Bram, weigh everything. We are going to win with arithmetic in front of the whole valley.", e: "hype" },
      { s: "bram", t: "I like this plan. It has shovels AND numbers.", e: "calm" },
    ],
    stages: [
      { kind: "dialogue", lines: [{ s: "narrator", t: "STAGE 1 — Balance the recipe and prove you know the mole ratio before charging the reactor." }] },
      {
        kind: "puzzle",
        label: "Stage 1 · balance the ammonia synthesis",
        puzzle: {
          kind: "balance",
          brief: "Balance N₂ + H₂ → NH₃ with the smallest whole-number coefficients.",
          species: ["N₂", "H₂", "NH₃"],
          split: 2,
          solution: [1, 3, 2],
          trap: "Hydrogen is diatomic on BOTH sides — the trap is writing H instead of H₂ and getting 1:6:2.",
        },
      },
      {
        kind: "problem",
        label: "Stage 2 · who runs out first?",
        template: tpl("c3-b1", "The ransom pile", "limiting reactant", 3, () => {
          const massN2 = 140.1;
          const massH2 = 24.19;
          const nN2 = massN2 / 28.02;
          const nH2 = massH2 / 2.016;
          const xi = Math.min(nN2, nH2 / 3);
          const yieldNH3 = xi * 2 * 17.03;
          return numeric("c3-b1", "The ransom pile", "limiting reactant", {
            prompt: `Your yard holds ${massN2.toFixed(1)} g N₂ and ${massH2.toFixed(2)} g H₂. Compute the theoretical yield of NH₃ in grams for N₂ + 3H₂ → 2NH₃.`,
            givens: `M(N₂) = 28.02 · M(H₂) = 2.016 · M(NH₃) = 17.03 g/mol`,
            answer: yieldNH3,
            unit: "g",
            sigFigs: 3,
            tiers: [
              "Vex's pile of nitrogen is five times larger than yours, yet hydrogen is the scarce reagent here. Divide each mole amount by its coefficient.",
              `n(N₂) = ${massN2.toFixed(1)}/28.02 = ${nN2.toFixed(3)} mol → ξ = ${nN2.toFixed(3)}. n(H₂) = ${massH2.toFixed(2)}/2.016 = ${nH2.toFixed(3)} mol → ξ = ${(nH2 / 3).toFixed(3)}.`,
              `ξ = ${xi.toFixed(3)} mol (H₂ limits) → n(NH₃) = ${(2 * xi).toFixed(3)} mol → m = ${(2 * xi).toFixed(3)} × 17.03 = ${yieldNH3.toFixed(2)} g.`,
            ],
            steps: [
              `n(N₂) = ${nN2.toFixed(3)} mol · ξ(N₂) = ${nN2.toFixed(3)}`,
              `n(H₂) = ${nH2.toFixed(3)} mol · ξ(H₂) = ${(nH2 / 3).toFixed(3)} ← smaller, so H₂ limits`,
              `n(NH₃) = 2ξ = ${(2 * xi).toFixed(3)} mol`,
              `m(NH₃) = ${(2 * xi).toFixed(3)} × 17.03 = ${yieldNH3.toFixed(2)} g`,
            ],
            trap: "12.0 mol of H₂ looks like a lot next to 5 mol of N₂ — but the 3:1 recipe burns it three times faster.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 3 · excess reagent left on the table",
        template: tpl("c3-b2", "Unreacted nitrogen", "excess reagent", 2, () => {
          const nN2 = 140.1 / 28.02;
          const xi = (24.19 / 2.016) / 3;
          const leftN2 = (nN2 - xi) * 28.02;
          return numeric("c3-b2", "Unreacted nitrogen", "excess reagent", {
            prompt: `After the reaction in Stage 2 runs to completion, how many grams of N₂ remain unreacted?`,
            givens: `n(N₂)₀ = ${nN2.toFixed(3)} mol · ξ = ${xi.toFixed(3)} mol · N₂ consumed = ξ × 1`,
            answer: leftN2,
            unit: "g",
            sigFigs: 3,
            tiers: [
              "Excess = what you started with minus what the reaction actually consumed at the extent ξ.",
              `consumed N₂ = ξ = ${xi.toFixed(3)} mol → left = (${nN2.toFixed(3)} − ${xi.toFixed(3)}) mol × 28.02 g/mol.`,
              `left = ${(nN2 - xi).toFixed(3)} × 28.02 = ${leftN2.toFixed(2)} g of nitrogen still in the yard — recover and recycle it.`,
            ],
            steps: [`consumed = ξ × 1 = ${xi.toFixed(3)} mol`, `remaining = ${nN2.toFixed(3)} − ${xi.toFixed(3)} = ${(nN2 - xi).toFixed(3)} mol`, `m = ${(nN2 - xi).toFixed(3)} × 28.02 = ${leftN2.toFixed(2)} g`],
            trap: "Recycling the excess is why industrial plants report both yield and conversion.",
          });
        }),
      },
      {
        kind: "problem",
        label: "Stage 4 · the honest yield, in public",
        template: tpl("c3-b3", "Public yield audit", "percent yield", 2, () => {
          const theo = 136.2;
          const actual = 108.0;
          return numeric("c3-b3", "Public yield audit", "percent yield", {
            prompt: `The reactor delivers ${actual.toFixed(1)} g of dry NH₃-derived ammonium salt against a theoretical ${theo.toFixed(1)} g. Report the percent yield, and state whether Vex's claim of a '120 % blessed yield' is physically possible.`,
            givens: `actual = ${actual.toFixed(1)} g · theoretical = ${theo.toFixed(1)} g`,
            answer: (actual / theo) * 100,
            unit: "%",
            sigFigs: 3,
            tiers: [
              "Percent yield cannot exceed 100 % for a pure, dry product — matter is conserved and side reactions only lose material.",
              `% yield = (${actual.toFixed(1)}/${theo.toFixed(1)}) × 100.`,
              `% yield = ${((actual / theo) * 100).toFixed(2)} %. A claimed 120 % means the product is wet, contaminated, or the balance is uncalibrated.`,
            ],
            steps: [`ratio = ${(actual / theo).toFixed(5)}`, `% yield = ${((actual / theo) * 100).toFixed(2)} %`],
            trap: "Over-100 % yields are the fingerprint of an un-dried product — Chapter 1's systematic error, wearing a disguise.",
          });
        }),
      },
    ],
    outro: [
      { s: "vex", t: "You... counted your way to more food than my blessing. This proves nothing about the sky!", e: "angry" },
      { s: "bram", t: "It proves the valley eats. Which is more than your yard ever did.", e: "calm" },
      { s: "kira", t: "10 BILLION PERCENT VERIFIED. Limiting reactant, excess recovery, honest yield — the Haber tower can be scaled from this ledger.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — The Mole Bridge & Crop-Scale Stoichiometry Ledger. Element badges: N, Mg, S." },
    ],
    reward: "The Mole Bridge & Crop-Scale Stoichiometry Ledger",
  },
};

/* ──────────────────────────── CHAPTER 4 ─────────────────────────────────── */

const ch4: Chapter = {
  id: 4,
  arc: 1,
  title: "Reactions in Aqueous Solutions",
  subtitle: "Purify the river, catch the saboteur, and assay the sea",
  crisis:
    "The river downstream of the Order's tannery has turned the village sick. Vex blames a curse. The real suspects are lead, chloride and acid. You need precipitation, net ionic equations, molarity, dilutions, redox and titration — the complete analytical toolkit — to find the poison and prove it in public.",
  invention: {
    name: "The Kingdom Assay Kit & Clean Aqueduct",
    icon: "🧫",
    desc: "Burettes, indicators, silver nitrate ampoules, a sand-char-bone filtration stack and a sealed aqueduct delivering tested water to every hearth.",
  },
  prerequisites: [1, 2, 3],
  elementBadges: ["Ag", "Pb", "K", "Mn"],
  sections: [
    "4.1 General properties of aqueous solutions: electrolytes (strong, weak, none), hydration of ions",
    "4.2 Precipitation reactions and solubility rules; molecular, ionic and NET ionic equations",
    "4.3 Acid–base reactions: Brønsted definitions, neutralisation, salts",
    "4.4 Oxidation–reduction reactions: oxidation numbers, half-reactions, activity series",
    "4.5 Concentration of solutions: molarity, dilution (M₁V₁ = M₂V₂)",
    "4.6 Gravimetric analysis",
    "4.7 Acid–base titrations",
    "4.8 Redox titrations",
  ],
  equations: [
    { eq: "M = mol solute / L solution", name: "Molarity", note: "Litres of SOLUTION, not solvent." },
    { eq: "M₁V₁ = M₂V₂", name: "Dilution", note: "Moles of solute are unchanged by adding solvent." },
    { eq: "M_aV_a·n_H⁺ = M_bV_b·n_OH⁻", name: "Neutralisation at equivalence", note: "Account for polyprotic acids: H₂SO₄ donates 2 H⁺." },
    { eq: "O.N. rules", name: "Oxidation numbers", note: "Element 0 · monatomic ion = charge · O = −2 (−1 in peroxides, +2 in OF₂) · H = +1 (−1 in metal hydrides) · F = −1 · sum = charge of species." },
    { eq: "Q_sp vs K_sp", name: "Precipitation criterion", note: "Q > K_sp → precipitate forms; Q = K_sp → saturated; Q < K_sp → no solid." },
  ],
  vocab: [
    { term: "Strong electrolyte", def: "Ionises/dissociates completely: soluble salts, strong acids (HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄), strong bases (Group 1 hydroxides, Ba(OH)₂)." },
    { term: "Weak electrolyte", def: "Partially ionised: weak acids (CH₃COOH, HF, HNO₂) and weak bases (NH₃)." },
    { term: "Spectator ion", def: "Appears unchanged on both sides; deleted to write the net ionic equation." },
    { term: "Oxidation", def: "Loss of electrons (increase in oxidation number)." },
    { term: "Reduction", def: "Gain of electrons (decrease in oxidation number)." },
    { term: "Displacement reaction", def: "A more active metal reduces the ion of a less active metal (activity series)." },
  ],
  traps: [
    "Net ionic equations must be balanced for BOTH mass and charge, and carry state symbols.",
    "H₂SO₄ is diprotic: one mole neutralises two moles of NaOH.",
    "Weak acids and weak bases are written as MOLECULES in ionic equations — never split CH₃COOH into ions.",
    "Insoluble solids, gases and liquids (H₂O) are also written whole, not as ions.",
    "Dilution changes concentration but never the number of moles of solute.",
    "In redox balancing, electrons lost must equal electrons gained before the half-reactions are added.",
  ],
  coldOpen: [
    { s: "tala", t: "Nine children in my village are sick and the river tastes of metal. Vex says a curse walks upstream and sells blessed water at four loaves a cup.", e: "grim" },
    { s: "vex", t: "The river is angry because the scholars dug in the university basement. Pay, or drink and be sick.", e: "smug" },
    { s: "bram", t: "Curses do not taste like a rusty nail. Something is IN that water.", e: "angry" },
    { s: "kira", t: "Bram, that is the most scientific sentence you have ever said. Ions have signatures. Chloride meets silver and makes a white curd. Lead meets iodide and makes gold. We are going to fingerprint this river.", e: "hype" },
    { s: "bram", t: "WAIT — WHY does mixing two clear waters make a solid appear out of nowhere?!", e: "shock" },
    { s: "kira", t: "Because most ions are happy dissolved, and a few pairs are happier locked in a crystal lattice than caged by water. Zoom in and you will see the choice happen.", e: "think" },
  ],
  discovery: {
    intro: [
      { s: "kira", t: "Two labs: the precipitation micro-view (watch hydration shells, spectators, and a lattice nucleate) and the titrator (find an unknown concentration one drop at a time).", e: "think" },
      { s: "tala", t: "I can see the curd form. What I cannot see is the endpoint. How do I know when to stop dripping?", e: "think" },
      { s: "kira", t: "The curve cliffs. One half-drop takes the pH from 4 to 10 — that vertical jump IS the equivalence point, and the indicator is just a dye that changes colour inside it.", e: "hype" },
    ],
    sims: [
      { id: "precip", title: "Aqueous Micro View", why: "Hydration shells, spectator ions and the nucleation of a precipitate lattice, with live molecular → ionic → net ionic translation." },
      { id: "titration", title: "Titration Simulator", why: "Burette, flask, indicator colour and the pH curve drawn drop by drop; strong–strong, weak–strong and strong–weak runs." },
    ],
    objectives: [
      { id: SIM_GOALS.precip[0], text: "Watch ion–dipole hydration peel ions off a crystal surface and explain why some solids dissolve at all.", sim: "precip" },
      { id: SIM_GOALS.precip[2], text: "Select the correct net ionic equation (spectators removed) for three different mixes.", sim: "precip" },
      { id: SIM_GOALS.titration[0], text: "Stop a strong-acid/strong-base titration within 0.12 mL of the equivalence point by watching the curve.", sim: "titration" },
      { id: SIM_GOALS.titration[2], text: "Read V_eq off the curve and compute the unknown analyte molarity to within 2 %.", sim: "titration" },
    ],
  },
  crafting: {
    intro: [
      { s: "tala", t: "Enough theory. I have a flask of unknown acid from the tannery and a burette of 0.100 M NaOH. Find its concentration before the light goes.", e: "smug" },
      { s: "kira", t: "Drip slowly near the endpoint, and remember: the indicator's job is to change colour INSIDE the vertical jump, not at pH 7.", e: "think" },
    ],
    puzzle: {
      kind: "titrate",
      brief: "Assay the tannery acid: titrate 25.00 mL of unknown HCl against 0.100 M NaOH with phenolphthalein and report the acid molarity.",
      analyte: { formula: "HCl", name: "hydrochloric acid", molarity: 0.0844, volumeMl: 25.0, protons: 1 },
      titrant: { formula: "NaOH", name: "sodium hydroxide", molarity: 0.1, protons: 1 },
      indicator: { name: "phenolphthalein", range: "8.3–10.0", colorAcid: "colourless", colorBase: "pink" },
      trap: "Equivalence volume = 0.0844 × 25.00 / 0.100 = 21.10 mL. Overshooting by 0.5 mL reads as 2.4 % too concentrated; the last few drops must be half-drops.",
    },
  },
  arena: {
    intro: [
      { s: "vex", t: "You cannot SEE the poison in that water, scholar. What you cannot see, you cannot prove, and what you cannot prove does not exist.", e: "smug" },
      { s: "kira", t: "Correct — and irrelevant. We do not need to see lead. We need a reaction that only lead performs, and a balance that reads to 0.1 mg. That is called an assay.", e: "hype" },
    ],
    problems: [
      tpl("c4-p1", "Preparing a standard solution", "molarity", 1, (rng) => {
        const pool = [
          { f: "NaCl", parts: [["Na", 1], ["Cl", 1]] as [string, number][] },
          { f: "K₂Cr₂O₇", parts: [["K", 2], ["Cr", 2], ["O", 7]] as [string, number][] },
          { f: "NaOH", parts: [["Na", 1], ["O", 1], ["H", 1]] as [string, number][] },
        ];
        const p = rng.pick(pool);
        const M = mm(p.parts);
        const mol = clean(rng, 0.05, 0.6, 3);
        const volMl = rng.pick([100, 250, 500, 1000]);
        const molarity = mol / (volMl / 1000);
        const mass = mol * M;
        return numeric("c4-p1", "Preparing a standard solution", "molarity", {
          prompt: `Dissolve ${mass.toFixed(3)} g of ${p.f} and dilute to exactly ${volMl} mL in a volumetric flask. Report the molarity of the resulting solution.`,
          givens: `M(${p.f}) = ${M.toFixed(2)} g/mol · mass = ${mass.toFixed(3)} g · V = ${volMl} mL = ${(volMl / 1000).toFixed(3)} L`,
          answer: molarity,
          unit: "M",
          sigFigs: 3,
          tiers: [
            "Molarity is moles of solute per LITRE OF SOLUTION — the final volume in the flask, not the water you added.",
            `n = ${mass.toFixed(3)}/${M.toFixed(2)} mol, then M = n ÷ ${(volMl / 1000).toFixed(3)} L.`,
            `n = ${(mass / M).toFixed(5)} mol → M = ${(mass / M).toFixed(5)}/${(volMl / 1000).toFixed(3)} = ${molarity.toFixed(4)} M.`,
          ],
          steps: [`n = ${mass.toFixed(3)}/${M.toFixed(2)} = ${(mass / M).toFixed(5)} mol`, `M = n/V = ${(mass / M).toFixed(5)}/${(volMl / 1000).toFixed(3)} = ${molarity.toFixed(4)} mol/L`],
          trap: "Adding 500 mL of WATER to a solute gives more than 500 mL of solution. Always 'dilute TO the mark'.",
        });
      }),
      tpl("c4-p2", "Diluting a stock acid", "dilution", 2, (rng) => {
        const m1 = rng.pick([6, 12, 18]);
        const m2 = rng.pick([0.5, 1, 2, 3]);
        const v2 = rng.pick([250, 500, 1000]);
        const v1 = (m2 * v2) / m1;
        return numeric("c4-p2", "Diluting a stock acid", "dilution", {
          prompt: `From a ${m1.toFixed(1)} M stock of H₂SO₄, what volume in mL must you dilute to prepare exactly ${v2} mL of ${m2.toFixed(2)} M acid?`,
          givens: `M₁V₁ = M₂V₂ · M₁ = ${m1.toFixed(1)} M · M₂ = ${m2.toFixed(2)} M · V₂ = ${v2} mL`,
          answer: v1,
          unit: "mL",
          sigFigs: 3,
          tiers: [
            "Dilution never changes the moles of solute — that is the entire physical content of M₁V₁ = M₂V₂.",
            `V₁ = M₂V₂/M₁ = (${m2.toFixed(2)} × ${v2}) / ${m1.toFixed(1)}.`,
            `V₁ = ${(m2 * v2).toFixed(1)}/${m1.toFixed(1)} = ${v1.toFixed(2)} mL, then add water up to the ${v2} mL mark (always add acid to water).`,
          ],
          steps: [`M₁V₁ = M₂V₂`, `V₁ = (${m2.toFixed(2)} M × ${v2} mL)/${m1.toFixed(1)} M = ${v1.toFixed(2)} mL`],
          trap: "ALWAYS add acid to water, never water to acid — the heat of dilution can boil and spit concentrated acid.",
        });
      }),
      tpl("c4-p3", "Net ionic equation", "net ionic equations", 2, (rng) => {
        const pool = [
          {
            molecular: "Pb(NO₃)₂(aq) + 2 KI(aq) → PbI₂(s) + 2 KNO₃(aq)",
            net: "Pb²⁺(aq) + 2 I⁻(aq) → PbI₂(s)",
            why: "K⁺ and NO₃⁻ are spectators — both remain dissolved on either side.",
            wrong: ["Pb(NO₃)₂(aq) + 2 KI(aq) → PbI₂(s) + 2 KNO₃(aq)", "Pb²⁺(aq) + I⁻(aq) → PbI₂(s)", "2 NO₃⁻(aq) + 2 K⁺(aq) → 2 KNO₃(aq)"],
          },
          {
            molecular: "HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)",
            net: "H⁺(aq) + OH⁻(aq) → H₂O(l)",
            why: "Every strong acid–strong base neutralisation reduces to this same net equation.",
            wrong: ["HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)", "Na⁺(aq) + Cl⁻(aq) → NaCl(s)", "H⁺(aq) + NaOH(aq) → Na⁺(aq) + H₂O(l)"],
          },
          {
            molecular: "BaCl₂(aq) + Na₂SO₄(aq) → BaSO₄(s) + 2 NaCl(aq)",
            net: "Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)",
            why: "Sodium and chloride stay in solution; barium sulfate is one of the most insoluble salts known.",
            wrong: ["BaCl₂(aq) + Na₂SO₄(aq) → BaSO₄(s) + 2 NaCl(aq)", "Ba²⁺(aq) + 2 Cl⁻(aq) → BaCl₂(s)", "2 Na⁺(aq) + SO₄²⁻(aq) → Na₂SO₄(s)"],
          },
          {
            molecular: "2 CH₃COOH(aq) + CaCO₃(s) → Ca²⁺(aq) + 2 CH₃COO⁻(aq) + H₂O(l) + CO₂(g)",
            net: "2 CH₃COOH(aq) + CaCO₃(s) → Ca²⁺(aq) + 2 CH₃COO⁻(aq) + H₂O(l) + CO₂(g)",
            why: "Weak acid AND insoluble solid are both written as whole species — nothing may be split into ions.",
            wrong: ["2 H⁺(aq) + CO₃²⁻(aq) → H₂O(l) + CO₂(g)", "2 CH₃COOH(aq) + CO₃²⁻(aq) → 2 CH₃COO⁻(aq) + H₂O(l) + CO₂(g)", "Ca²⁺(aq) + CO₃²⁻(aq) → CaCO₃(s)"],
          },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([p.net, ...p.wrong]);
        return choice("c4-p3", "Net ionic equation", "net ionic equations", {
          prompt: `Write the NET ionic equation for: ${p.molecular}`,
          choices: opts,
          answer: opts.indexOf(p.net),
          tiers: [
            "Three steps: split every STRONG electrolyte into ions, cancel spectators, then re-check that both mass AND charge balance.",
            "Only soluble salts, strong acids and strong bases split. Weak acids (CH₃COOH), weak bases (NH₃), solids, liquids and gases stay whole.",
            p.why + ` Correct net equation: ${p.net}`,
          ],
          steps: [p.molecular, "split strong electrolytes into ions", "cancel spectators", p.net],
          trap: "Unbalanced charge is the giveaway: if the net equation has net charge on one side only, you cancelled the wrong ions.",
        });
      }),
      tpl("c4-p4", "Gravimetric precipitation", "gravimetric analysis", 3, (rng) => {
        const vAg = clean(rng, 20, 60, 3);
        const mAg = rng.pick([0.1, 0.15, 0.2]);
        const vCl = clean(rng, 20, 60, 3);
        const mCl = rng.pick([0.1, 0.15, 0.25]);
        const nAg = (vAg * mAg) / 1000;
        const nCl = (vCl * mCl) / 1000;
        const limiting = Math.min(nAg, nCl);
        const mmAgCl = mm([["Ag", 1], ["Cl", 1]]);
        const mass = limiting * mmAgCl;
        return numeric("c4-p4", "Gravimetric precipitation", "gravimetric analysis", {
          prompt: `Mix ${vAg.toFixed(1)} mL of ${mAg.toFixed(2)} M AgNO₃ with ${vCl.toFixed(1)} mL of ${mCl.toFixed(2)} M NaCl. Filter, wash and dry the AgCl to constant mass. Predict the mass of AgCl collected, in grams.`,
          givens: `Ag⁺ + Cl⁻ → AgCl(s) · M(AgCl) = ${mmAgCl.toFixed(2)} g/mol · n(Ag⁺) = ${nAg.toFixed(5)} mol · n(Cl⁻) = ${nCl.toFixed(5)} mol`,
          answer: mass,
          unit: "g",
          sigFigs: 3,
          tiers: [
            "This is a limiting-reactant problem in solution: moles = M × V (in L), then the smaller mole amount caps the solid.",
            `n(Ag⁺) = ${mAg.toFixed(2)} × ${(vAg / 1000).toFixed(4)} = ${nAg.toFixed(5)} mol; n(Cl⁻) = ${mCl.toFixed(2)} × ${(vCl / 1000).toFixed(4)} = ${nCl.toFixed(5)} mol. The 1:1 ratio means the smaller value wins.`,
            `limiting = ${limiting.toFixed(5)} mol → m(AgCl) = ${limiting.toFixed(5)} × ${mmAgCl.toFixed(2)} = ${mass.toFixed(4)} g.`,
          ],
          steps: [
            `n(Ag⁺) = ${mAg.toFixed(2)} M × ${(vAg / 1000).toFixed(4)} L = ${nAg.toFixed(5)} mol`,
            `n(Cl⁻) = ${mCl.toFixed(2)} M × ${(vCl / 1000).toFixed(4)} L = ${nCl.toFixed(5)} mol`,
            `1:1 ratio → limiting = ${limiting.toFixed(5)} mol`,
            `m(AgCl) = ${limiting.toFixed(5)} × ${mmAgCl.toFixed(2)} = ${mass.toFixed(4)} g`,
          ],
          trap: "Volumes ADD when mixed (total volume changes concentration) but the MOLES of each ion are what the precipitate depends on.",
        });
      }),
      tpl("c4-p5", "Acid–base titration", "titration", 2, (rng) => {
        const diprotic = rng.chance(0.4);
        const acid = diprotic ? "H₂SO₄" : "HCl";
        const nH = diprotic ? 2 : 1;
        const vAcid = rng.pick([10.0, 20.0, 25.0]);
        const mBase = rng.pick([0.1, 0.15, 0.2]);
        const vBase = clean(rng, 12, 42, 3);
        const mAcid = (mBase * vBase) / (nH * vAcid);
        return numeric("c4-p5", "Acid–base titration", "titration", {
          prompt: `A ${vAcid.toFixed(2)} mL sample of ${acid} from the tannery requires ${vBase} mL of ${mBase.toFixed(3)} M NaOH to reach the phenolphthalein endpoint. Report the molarity of the ${acid}.`,
          givens: `${acid} + ${nH === 2 ? 2 : ""}NaOH → salt + ${nH === 2 ? 2 : ""}H₂O · n(H⁺) per acid molecule = ${nH}`,
          answer: mAcid,
          unit: "M",
          sigFigs: 3,
          tiers: [
            "At equivalence, moles of H⁺ donated = moles of OH⁻ added. Count the PROTONS, not just the molecules.",
            `n(OH⁻) = ${mBase.toFixed(3)} × ${(vBase / 1000).toFixed(4)} mol. Then n(acid) = n(OH⁻)/${nH}, and M(acid) = n(acid)/${(vAcid / 1000).toFixed(4)} L.`,
            `n(OH⁻) = ${(mBase * vBase / 1000).toFixed(6)} mol → n(acid) = ${(mBase * vBase / 1000 / nH).toFixed(6)} mol → M = ${mAcid.toFixed(4)} M.`,
          ],
          steps: [
            `n(OH⁻) = ${mBase.toFixed(3)} mol/L × ${(vBase / 1000).toFixed(4)} L = ${(mBase * vBase / 1000).toFixed(6)} mol`,
            `n(${acid}) = n(OH⁻)/${nH} = ${(mBase * vBase / 1000 / nH).toFixed(6)} mol`,
            `M = ${(mBase * vBase / 1000 / nH).toFixed(6)}/${(vAcid / 1000).toFixed(4)} = ${mAcid.toFixed(4)} M`,
          ],
          trap: diprotic ? "H₂SO₄ is diprotic — forgetting the factor 2 halves your answer." : "Monoprotic here, but the same trap appears with H₂SO₄ and H₃PO₄.",
        });
      }),
      tpl("c4-p6", "Redox titration with permanganate", "redox stoichiometry", 3, (rng) => {
        const mFe = clean(rng, 0.05, 0.3, 3);
        const vFe = rng.pick([20.0, 25.0, 50.0]);
        const mMn = rng.pick([0.02, 0.025, 0.05]);
        const nFe = mFe * (vFe / 1000);
        const nMn = nFe / 5;
        const vMn = (nMn / mMn) * 1000;
        return numeric("c4-p6", "Redox titration with permanganate", "redox stoichiometry", {
          prompt: `A ${vFe.toFixed(2)} mL sample of ${mFe.toFixed(3)} M Fe²⁺ is titrated with ${mMn.toFixed(3)} M KMnO₄ in acid (MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O). What volume of permanganate in mL reaches the endpoint?`,
          givens: `balanced redox: MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O · ratio MnO₄⁻:Fe²⁺ = 1:5`,
          answer: vMn,
          unit: "mL",
          sigFigs: 3,
          tiers: [
            "Balance electrons first: Fe²⁺ → Fe³⁺ loses 1 e⁻; MnO₄⁻ → Mn²⁺ gains 5 e⁻. So five iron ions per permanganate.",
            `n(Fe²⁺) = ${mFe.toFixed(3)} × ${(vFe / 1000).toFixed(4)} mol → n(MnO₄⁻) = n(Fe²⁺)/5 → V = n/${mMn.toFixed(3)} (in L, then × 1000).`,
            `n(Fe²⁺) = ${nFe.toFixed(6)} mol → n(MnO₄⁻) = ${nMn.toFixed(6)} mol → V = ${(nMn / mMn).toFixed(6)} L = ${vMn.toFixed(3)} mL.`,
          ],
          steps: [
            `n(Fe²⁺) = ${mFe.toFixed(3)} × ${(vFe / 1000).toFixed(4)} = ${nFe.toFixed(6)} mol`,
            `n(MnO₄⁻) = ${nFe.toFixed(6)}/5 = ${nMn.toFixed(6)} mol`,
            `V = ${nMn.toFixed(6)}/${mMn.toFixed(3)} = ${(nMn / mMn).toFixed(6)} L = ${vMn.toFixed(3)} mL`,
          ],
          trap: "KMnO₄ is its own indicator — the endpoint is the first persistent faint pink. Overshoot and you are measuring your own excess.",
        });
      }),
      tpl("c4-p7", "Oxidation numbers", "oxidation numbers", 2, (rng) => {
        const pool = [
          { sp: "Cr in K₂Cr₂O₇", v: 6, why: "2(+1) + 2x + 7(−2) = 0 → 2x = 12 → x = +6." },
          { sp: "S in H₂SO₄", v: 6, why: "2(+1) + x + 4(−2) = 0 → x = +6." },
          { sp: "Mn in MnO₄⁻", v: 7, why: "x + 4(−2) = −1 → x = +7." },
          { sp: "N in NH₄⁺", v: -3, why: "x + 4(+1) = +1 → x = −3." },
          { sp: "O in H₂O₂", v: -1, why: "Peroxide exception: 2(+1) + 2x = 0 → x = −1, not −2." },
          { sp: "P in PO₄³⁻", v: 5, why: "x + 4(−2) = −3 → x = +5." },
          { sp: "Fe in Fe₃O₄", v: 2.67, why: "Mixed oxide: one Fe²⁺ and two Fe³⁺ → average +8/3 ≈ +2.67." },
          { sp: "S in S₂O₃²⁻ (thiosulfate)", v: 2, why: "2x + 3(−2) = −2 → 2x = +4 → average x = +2." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([...new Set([String(p.v), String(p.v + 2), String(p.v - 2), String(-p.v)])]);
        return choice("c4-p7", "Oxidation numbers", "oxidation numbers", {
          prompt: `Assign the oxidation number of ${p.sp}.`,
          choices: opts,
          answer: opts.indexOf(String(p.v)),
          tiers: [
            "Set up one equation: the sum of oxidation numbers equals the charge of the species. Oxygen is −2 (except peroxides), hydrogen +1 (except hydrides).",
            p.why.split("→")[0] + "→ write the sum equation and solve for the unknown.",
            p.why,
          ],
          steps: [p.sp, p.why, `oxidation number = ${p.v > 0 ? "+" : ""}${p.v}`],
          trap: "Peroxides (−1 for O) and superoxides (−½) are the exceptions that break every careless calculation.",
        });
      }),
      tpl("c4-p8", "Activity series verdict", "redox spontaneity", 2, (rng) => {
        const pool = [
          { r: "Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)", ok: true, why: "Zn is above Cu in the activity series, so Zn reduces Cu²⁺ spontaneously (E°cell = +1.10 V)." },
          { r: "Cu(s) + Zn²⁺(aq) → no reaction", ok: true, why: "Copper sits BELOW zinc; it cannot reduce Zn²⁺ (E°cell would be −1.10 V)." },
          { r: "Fe(s) + 2 HCl(aq) → FeCl₂(aq) + H₂(g)", ok: true, why: "Iron is above hydrogen, so it displaces H₂ from acid." },
          { r: "Ag(s) + HCl(aq) → no reaction", ok: true, why: "Silver is below hydrogen; it does not dissolve in non-oxidising acids." },
          { r: "2 Al(s) + 3 Cu²⁺(aq) → 2 Al³⁺(aq) + 3 Cu(s)", ok: true, why: "Aluminium is far above copper (E°cell ≈ +2.00 V) — thermite-grade driving force." },
        ];
        const p = rng.pick(pool);
        const opts = rng.shuffled([
          "It proceeds spontaneously — the solid metal is higher in the activity series than the ion it displaces",
          "It proceeds only if heated — the activity series applies at high temperature",
          "It cannot proceed — electrons would have to flow from a less active to a more active metal",
          "It proceeds only with a catalyst",
        ]);
        return choice("c4-p8", "Activity series verdict", "redox spontaneity", {
          prompt: `Predict and justify: ${p.r.split("→")[0].trim()} — does the forward reaction occur spontaneously in water?`,
          choices: p.r.startsWith("Cu(s)") || p.r.startsWith("Ag(s)") ? opts.map((o, i) => (i === 2 ? "It cannot proceed — copper/silver is BELOW the ion it would have to reduce (negative E°cell)" : o)) : opts,
          answer: p.r.startsWith("Cu(s)") || p.r.startsWith("Ag(s)")
            ? opts.map((o, i) => (i === 2 ? "It cannot proceed — copper/silver is BELOW the ion it would have to reduce (negative E°cell)" : o)).indexOf("It cannot proceed — copper/silver is BELOW the ion it would have to reduce (negative E°cell)")
            : opts.indexOf("It proceeds spontaneously — the solid metal is higher in the activity series than the ion it displaces"),
          tiers: [
            "The activity series ranks metals by willingness to lose electrons. A metal reduces the ion of any metal BELOW it.",
            `Locate both metals in: Li > K > Ba > Ca > Na > Mg > Al > Mn > Zn > Cr > Fe > Cd > Co > Ni > Sn > Pb > (H₂) > Cu > Ag > Pt > Au.`,
            p.why,
          ],
          steps: [p.r, p.why, `→ ${p.ok ? "verdict follows the series order" : "no reaction"}`],
          trap: "This is why a steel (Fe) pipe connected to copper corrodes: iron is the anode of an accidental galvanic cell.",
        });
      }),
    ],
  },
  boss: {
    title: "BOSS BREAKTHROUGH — The River That Tasted of Metal",
    mystery:
      "Chemical Mystery: children are sick, the river tastes metallic, and Vex sells 'blessed water'. Identify the contaminant by selective precipitation, quantify it gravimetrically, then expose the source — the Order's own tannery waste, which they have been dumping upstream of the village and drinking downstream of their own yard.",
    intro: [
      { s: "tala", t: "Here is a litre from midstream. It is clear, it smells faintly sweet, and it has made nine children vomit.", e: "grim" },
      { s: "kira", t: "Clear and sweet means a dissolved ion, not mud. Let us run the cation tree: chloride test, sulfate test, then iodide and chromate for lead.", e: "think" },
      { s: "vex", t: "You will find nothing, because the poison is a CURSE and curses do not precipitate.", e: "smug" },
      { s: "bram", t: "Watch me. I have a bottle of silver nitrate and a very bad attitude.", e: "angry" },
    ],
    stages: [
      { kind: "dialogue", lines: [{ s: "narrator", t: "STAGE 1 — Selective precipitation. Which reagent proves lead(II) in a sample that also contains sodium and nitrate?" }] },
      {
        kind: "problem",
        label: "Stage 1 · the selective test",
        template: tpl("c4-b1", "Selective precipitation", "solubility rules", 2, () =>
          choice("c4-b1", "Selective precipitation", "solubility rules", {
            prompt: "The sample contains Na⁺, NO₃⁻ and a suspected toxic metal cation. Adding dilute KI produces a bright YELLOW precipitate; adding Na₂SO₄ also gives a white precipitate; adding NaCl gives a white precipitate that dissolves on warming and re-forms on cooling. Identify the cation and the yellow solid.",
            choices: [
              "Pb²⁺ — the yellow solid is PbI₂ (lead(II) iodide), and PbCl₂'s reversible solubility in hot water is the classic confirmation",
              "Ag⁺ — the yellow solid is AgI, and AgCl is also white",
              "Na⁺ — sodium iodide is yellow in solution",
              "Ca²⁺ — calcium iodide is the yellow precipitate",
            ],
            answer: 0,
            tiers: [
              "Use the solubility rules: nearly all Na⁺ salts are soluble, so sodium is not the precipitating cation. Which of the remaining cations forms a distinctly YELLOW iodide?",
              "AgI is yellow but AgCl does NOT dissolve appreciably in hot water. PbCl₂ does (needle crystals on cooling). That reversibility is diagnostic for lead.",
              "Pb²⁺ + 2 I⁻ → PbI₂(s) (golden yellow, K_sp ≈ 7 × 10⁻⁹). Pb²⁺ + 2 Cl⁻ → PbCl₂(s) (white, more soluble hot). The cation is lead(II).",
            ],
            steps: ["Na⁺ salts are all soluble → Na⁺ excluded", "yellow iodide → PbI₂ or AgI", "PbCl₂ dissolves hot, recrystallises cold → Pb²⁺ confirmed"],
            trap: "Both lead and silver precipitate with chloride; the hot-water reversibility and the K_sp ordering (PbCl₂ ≫ AgCl) separate them.",
          }),
        ),
      },
      {
        kind: "problem",
        label: "Stage 2 · quantify the lead gravimetrically",
        template: tpl("c4-b2", "Gravimetric lead assay", "gravimetric analysis", 3, () => {
          const sampleL = 0.5;
          const pbi2 = 0.1153;
          const mmPbI2 = mm([["Pb", 1], ["I", 2]]);
          const nPb = pbi2 / mmPbI2;
          const concM = nPb / sampleL;
          return numeric("c4-b2", "Gravimetric lead assay", "gravimetric analysis", {
            prompt: `A ${sampleL.toFixed(2)} L river sample is treated with excess KI. The dried PbI₂ precipitate weighs ${pbi2.toFixed(4)} g. Report the lead concentration in mol/L.`,
            givens: `M(PbI₂) = ${mmPbI2.toFixed(2)} g/mol · Pb²⁺ + 2I⁻ → PbI₂(s) (1:1 in Pb) · sample volume = ${sampleL.toFixed(2)} L`,
            answer: concM,
            unit: "M",
            sigFigs: 3,
            tiers: [
              "One PbI₂ contains exactly one Pb²⁺. Follow the lead: mass → moles of PbI₂ → moles of Pb²⁺ → molarity.",
              `n(PbI₂) = ${pbi2.toFixed(4)}/${mmPbI2.toFixed(2)} mol → [Pb²⁺] = n/${sampleL.toFixed(2)} L.`,
              `n = ${(pbi2 / mmPbI2).toFixed(6)} mol → [Pb²⁺] = ${(pbi2 / mmPbI2).toFixed(6)}/${sampleL.toFixed(2)} = ${concM.toExponential(3)} M.`,
            ],
            steps: [
              `n(PbI₂) = ${pbi2.toFixed(4)}/${mmPbI2.toFixed(2)} = ${(pbi2 / mmPbI2).toFixed(6)} mol`,
              `[Pb²⁺] = ${(pbi2 / mmPbI2).toFixed(6)}/${sampleL.toFixed(2)} = ${concM.toExponential(3)} M`,
              `≈ ${(concM * mm([["Pb", 1]]) * 1e6).toFixed(1)} µg/mL — far above safe limits`,
            ],
            trap: "Gravimetry requires EXCESS precipitating agent and drying to constant mass, or the number is fiction.",
          });
        }),
      },
      { kind: "dialogue", lines: [
        { s: "tala", t: "Lead. In the drinking water of nine children. And the tannery outfall is forty paces upstream of the well.", e: "angry" },
        { s: "vex", t: "The tannery is OURS, yes — but the lead came from the scholars' digging! Prove otherwise.", e: "angry" },
        { s: "kira", t: "Gladly. Lead does not travel uphill, and your outfall has a chloride signature. One titration settles it.", e: "hype" },
      ] },
      {
        kind: "puzzle",
        label: "Stage 3 · titrate the tannery outfall",
        puzzle: {
          kind: "titrate",
          brief: "The tannery outfall is acidic waste. Titrate 25.00 mL of it against 0.100 M NaOH and report its acid molarity — then match it to the river sample taken downstream.",
          analyte: { formula: "HCl", name: "tannery waste acid", molarity: 0.0612, volumeMl: 25.0, protons: 1 },
          titrant: { formula: "NaOH", name: "sodium hydroxide", molarity: 0.1, protons: 1 },
          indicator: { name: "phenolphthalein", range: "8.3–10.0", colorAcid: "colourless", colorBase: "pink" },
          trap: "V_eq = 0.0612 × 25.00/0.100 = 15.30 mL. Match this molarity to the downstream sample and the source is proven by chemistry, not by accusation.",
        },
      },
      {
        kind: "problem",
        label: "Stage 4 · the breathalyzer confirmation (redox)",
        template: tpl("c4-b3", "Dichromate breath test", "redox", 3, () => {
          const nEthanol = 0.0025;
          const mDich = 0.05;
          const nDich = (nEthanol * 2) / 3;
          const vDich = (nDich / mDich) * 1000;
          return numeric("c4-b3", "Dichromate breath test", "redox", {
            prompt: `To confirm which worker dumped the waste, Kira runs a dichromate breath test. Ethanol is oxidised by Cr₂O₇²⁻ in acid: 3 C₂H₅OH + 2 Cr₂O₇²⁻ + 16 H⁺ → 3 CH₃COOH + 4 Cr³⁺ + 11 H₂O. If the sample contains ${nEthanol.toFixed(4)} mol ethanol, what volume (mL) of ${mDich.toFixed(2)} M K₂Cr₂O₇ is required?`,
            givens: `ratio ethanol : dichromate = 3 : 2 · [Cr₂O₇²⁻] = ${mDich.toFixed(2)} M`,
            answer: vDich,
            unit: "mL",
            sigFigs: 3,
            tiers: [
              "Read the mole ratio straight off the balanced equation: 3 ethanol per 2 dichromate. Then convert moles to volume with the molarity.",
              `n(Cr₂O₇²⁻) = ${nEthanol.toFixed(4)} × 2/3 mol → V = n/${mDich.toFixed(2)} M, in litres, then × 1000.`,
              `n = ${nDich.toFixed(6)} mol → V = ${(nDich / mDich).toFixed(5)} L = ${vDich.toFixed(3)} mL. The orange → green colour change is Cr(VI) → Cr(III).`,
            ],
            steps: [
              `ratio 3:2 → n(Cr₂O₇²⁻) = ${nEthanol.toFixed(4)} × 2/3 = ${nDich.toFixed(6)} mol`,
              `V = ${nDich.toFixed(6)}/${mDich.toFixed(2)} = ${(nDich / mDich).toFixed(5)} L`,
              `= ${vDich.toFixed(3)} mL`,
            ],
            trap: "Chromium changes from +6 (orange) to +3 (green) — a 3-electron change per Cr, 6 per dichromate ion. Lose that factor of 2 and every volume doubles.",
          });
        }),
      },
    ],
    outro: [
      { s: "tala", t: "Same acid molarity, upstream and downstream of YOUR outfall. Signed, weighed and titrated. The village will hear this from me.", e: "smug" },
      { s: "vex", t: "A titration cannot depose an empire!", e: "angry" },
      { s: "kira", t: "No — but a village that knows what a net ionic equation is can. Arc One is complete: units, atoms, moles and aqueous analysis. We have a measuring civilization now.", e: "hype" },
      { s: "narrator", t: "INVENTION UNLOCKED — The Kingdom Assay Kit & Clean Aqueduct. ARC I COMPLETE. Element badges: Ag, Pb, K, Mn. Arc II awaits: pressure and the breath of engines." },
    ],
    reward: "The Kingdom Assay Kit & Clean Aqueduct",
  },
};

export const ARC1_CHAPTERS: Chapter[] = [ch1, ch2, ch3, ch4];
