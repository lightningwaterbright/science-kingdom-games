import type { Enemy } from "./types";
import { QUESTIONS } from "./questions";

/* ═══════════════════════════════════════════════════════════════════════════
   MONSTERS
   Not one of them is evil. Each is a MISUNDERSTANDING that has been left alone
   long enough to grow teeth: a slime made of a sloppy unit, a golem that thinks
   strength is the only property, an AI that mistook stillness for peace.
   MEND breaks them. SPARE — the harder, better route — teaches them, and they
   hand over the formula they were guarding.
   ═══════════════════════════════════════════════════════════════════════════ */

export const ENEMIES: Record<string, Enemy> = {
  slime: {
    id: "slime",
    name: "LIME KILN SLIME",
    role: "A measurement error with a body",
    sector: "Basement Lab",
    sprite: "slime",
    maxHp: 30,
    atk: 2,
    mercyNeed: 40,
    check: "LIME KILN SLIME — ATK 2 DEF 0. Formed when a kiln load was logged as '240' with no unit. Attacks with ambiguity.",
    flavor: ["The slime burbles something that sounds like 'two-forty what?'", "It is not malicious. It is undefined.", "A droplet lands on your boot and refuses to evaporate."],
    intro: [
      { s: "narrator", t: "A heap of quicklime rises out of the collapsed furnace, wearing a coat of dust and doubt." },
      { s: "enemy", t: "blorp… is this… a measurement…" },
      { s: "kira", t: "Kira here. That thing was born the day a labourer wrote '240' and nobody asked '240 WHAT?'. It has been undefined ever since.", e: "hype" },
      { s: "kira", t: "Talk to it. Give it units. A number without a unit is a rumour.", e: "calm" },
    ],
    questions: QUESTIONS.slime,
    acts: [
      {
        id: "measure",
        label: "Measure it",
        effect: "scan",
        mercy: 15,
        line: [
          { s: "narrator", t: "You weigh a sample and log it as 84.0 g / 12.0 cm³." },
          { s: "enemy", t: "…three digits. you kept… three digits?" },
        ],
      },
      {
        id: "name-units",
        label: "Give it units",
        effect: "mercy",
        mercy: 20,
        line: [
          { s: "you", t: "240 grams." },
          { s: "enemy", t: "GRAMS. grams. i have BOUNDARIES now." },
          { s: "narrator", t: "The slime looks slightly more defined. It seems relieved." },
        ],
      },
      {
        id: "calibrate",
        label: "Calibrate the furnace",
        effect: "weaken",
        weaken: 30,
        mercy: 10,
        line: [
          { s: "narrator", t: "You fix the thermometer to the triple point of water. The furnace stops screaming." },
          { s: "enemy", t: "the heat… has a number now…" },
        ],
      },
    ],
    waves: [
      { pattern: "rain", duration: 6, rate: 4.5, speed: 92, dmg: 2, glyph: "germ" },
      { pattern: "sides", duration: 6, rate: 3.2, speed: 105, dmg: 2, glyph: "germ" },
    ],
    spare: {
      line: [
        { s: "enemy", t: "i am… a definite amount of lime. thank you." },
        { s: "narrator", t: "The slime settles into a tidy heap and seals the furnace door behind you." },
        { s: "kira", t: "See? You didn't kill it. You UN-confused it.", e: "hype" },
      ],
      formula: "sigfig",
      ally: "Lime Slime (units)",
    },
    mend: {
      line: [
        { s: "narrator", t: "You shovel the slime back into the kiln. It goes quietly." },
        { s: "kira", t: "It's gone. But it never understood why it existed. That's a fix, not a lesson.", e: "sad" },
      ],
    },
  },

  vex: {
    id: "vex",
    name: "VEX OF THE ORDER",
    role: "High Phlogistonist",
    sector: "The Space Elevator · Anchor",
    sprite: "vex",
    maxHp: 38,
    atk: 3,
    mercyNeed: 55,
    check: "VEX — ATK 3 DEF 2. Preaches that fire destroys matter. Has never once weighed the ash.",
    flavor: ["Vex is quoting scripture at you. It rhymes. It is still wrong.", "Smoke curls off his sleeve, which he calls 'proof'.", "He has a very expensive alembic and no balance."],
    intro: [
      { s: "narrator", t: "At the base of the elevator, a robed figure blocks the platform. Behind him, an entire village kneels around a bonfire." },
      { s: "vex", t: "So. The last reader of the forbidden page. The Order keeps the world SAFE, child — safe from questions.", e: "smug" },
      { s: "vex", t: "Fire devours matter. Phlogiston escapes. Nothing remains but ash and humility. That is the whole of your science, and it is a lie!", e: "angry" },
      { s: "bram", t: "Bram here. I've been smelting since I could lift a hammer. Ask him where the mass goes. He hates that one." , e: "calm" },
    ],
    questions: QUESTIONS.vex,
    acts: [
      {
        id: "weigh",
        label: "Weigh the ash",
        effect: "mercy",
        mercy: 20,
        line: [
          { s: "narrator", t: "You set the burnt remains on a beam balance and compare it with the fuel. The ash is LIGHTER — but the sealed vessel was HEAVIER." },
          { s: "vex", t: "…the vessel. you weighed the vessel." },
        ],
      },
      {
        id: "ask",
        label: "Ask about phlogiston's mass",
        effect: "scan",
        mercy: 15,
        line: [
          { s: "you", t: "If phlogiston leaves, how much does it weigh? Can I buy some?" },
          { s: "vex", t: "It is… subtle. It has no weight. It is a PRINCIPLE." },
          { s: "narrator", t: "Somewhere in the crowd, a villager lowers their hand." },
        ],
      },
      {
        id: "balance",
        label: "Show him a balanced equation",
        effect: "weaken",
        weaken: 25,
        mercy: 15,
        line: [
          { s: "narrator", t: "You scratch 2H₂ + O₂ → 2H₂O into the dust. Four hydrogens. Two oxygens. Both sides." },
          { s: "vex", t: "…the books balance. why do the books balance." },
        ],
      },
    ],
    waves: [
      { pattern: "orbit", duration: 6, rate: 3.0, speed: 96, dmg: 3, glyph: "spark" },
      { pattern: "rain", duration: 6, rate: 5.0, speed: 118, dmg: 3, glyph: "spark" },
      { pattern: "walls", duration: 6.5, rate: 0.7, speed: 74, dmg: 3, glyph: "spark" },
    ],
    phase: {
      at: 0.5,
      line: [
        { s: "vex", t: "ENOUGH. If questions are heresy, then I shall be the last heresy!", e: "angry" },
        { s: "narrator", t: "The bonfire bends towards you. Vex is no longer standing in front of it — he is inside it." },
      ],
    },
    spare: {
      line: [
        { s: "vex", t: "I have spent forty years defending a word. Forty years." },
        { s: "you", t: "Then spend the next forty asking questions. You're good at arguing. Put it to use." },
        { s: "vex", t: "…The Order will need a new doctrine. Something with a balance in it.", e: "sad" },
        { s: "bram", t: "I'll take him to the forge. He can argue with the crucible.", e: "calm" },
      ],
      formula: "thermo",
      ally: "Vex, reluctant chemist",
    },
    mend: {
      line: [
        { s: "narrator", t: "The bonfire goes out. Vex does not get up." },
        { s: "narrator", t: "The villagers keep kneeling. They have the same doctrine and one less teacher." },
      ],
    },
  },

  golem: {
    id: "golem",
    name: "MARTENS, RUSTED GOLEM",
    role: "Sector 1 custodian",
    sector: "Chronos · Sector 1 · Mechanics",
    sprite: "golem",
    maxHp: 34,
    atk: 3,
    mercyNeed: 50,
    check: "MARTENS — ATK 3 DEF 5. A maintenance golem welded from the failed test bars of a thousand students. Believes only strength matters.",
    flavor: ["Martens flexes a forearm of stacked tensile specimens.", "Somewhere inside it, a hundred broken test bars clink together.", "It grinds: 'more force. always more force.'"],
    intro: [
      { s: "narrator", t: "The elevator opens onto Sector 1. A golem of welded test bars turns its head with a sound like a drawer full of cutlery." },
      { s: "enemy", t: "YOU. HOLD. YOUR BAR. WHERE. IS. YOUR. BAR." },
      { s: "bram", t: "It only respects a tensile curve. It has no other grammar.", e: "calm" },
      { s: "bram", t: "Show it the elastic region, then the yield point. It'll listen to numbers even if it won't listen to me.", e: "grim" },
    ],
    questions: QUESTIONS.golem,
    acts: [
      {
        id: "extensometer",
        label: "Bolt on an extensometer",
        effect: "scan",
        mercy: 15,
        line: [
          { s: "narrator", t: "You clamp a dial gauge to the bar. The golem's eye tracks the needle." },
          { s: "enemy", t: "STRAIN. IS. RELATIVE. TO. ORIGINAL. LENGTH. …CORRECT." },
        ],
      },
      {
        id: "yield",
        label: "Point out the yield point",
        effect: "mercy",
        mercy: 25,
        line: [
          { s: "you", t: "Here. 0.2% offset. Past this line the bar never comes back." },
          { s: "enemy", t: "PERMANENT. DEFORMATION. IT IS. NOT. WEAKNESS. IT IS. DESIGN." },
        ],
      },
      {
        id: "cool",
        label: "Brace it with a cold-worked plate",
        effect: "weaken",
        weaken: 25,
        mercy: 10,
        line: [
          { s: "narrator", t: "You wedge a cold-rolled plate into its shoulder joint. The golem grinds, slowed." },
          { s: "enemy", t: "DISLOCATIONS. TANGLED. I. APPROVE." },
        ],
      },
    ],
    waves: [
      { pattern: "sides", duration: 6, rate: 3.4, speed: 110, dmg: 3, glyph: "shard" },
      { pattern: "rain", duration: 6.5, rate: 5.5, speed: 122, dmg: 3, glyph: "shard" },
      { pattern: "homing", duration: 6, rate: 1.6, speed: 82, dmg: 4, glyph: "shard" },
    ],
    phase: {
      at: 0.45,
      line: [
        { s: "enemy", t: "NECKING. DETECTED. NECKING. DETECTED." },
        { s: "narrator", t: "Its arms thin at the elbows, exactly like a specimen past the UTS. It does not stop swinging." },
      ],
    },
    spare: {
      line: [
        { s: "enemy", t: "I. WAS. BUILT. FROM. BROKEN. BARS. TO. GUARD. A. LAB. NOBODY. VISITED." },
        { s: "you", t: "Then guard the truth instead. Stand at the door and let people in." },
        { s: "enemy", t: "…PERMISSION. TO. BE. A. DOOR." },
        { s: "narrator", t: "Martens steps aside. The seams of its body settle into a straight, honest line." },
      ],
      formula: "hooke",
      ally: "Martens, door of the lab",
    },
    mend: {
      line: [
        { s: "narrator", t: "The golem collapses into a neat pile of test bars, sorted by diameter. It never learned what it was holding." },
      ],
    },
  },

  tetra: {
    id: "tetra",
    name: "TETRA, THE UNBONDED",
    role: "Sector 2 custodian",
    sector: "Chronos · Sector 2 · Atomic matrix",
    sprite: "tetra",
    maxHp: 36,
    atk: 3,
    mercyNeed: 50,
    check: "TETRA — ATK 3 DEF 3. A molecule that never decided what to bond with. Hovers at 109.5° out of spite.",
    flavor: ["Tetra rotates slowly, four lobes reaching for something that is not there.", "It smells faintly of ammonia and indecision.", "One lobe keeps trying to pair with your shoulder."],
    intro: [
      { s: "narrator", t: "A shape blocks the corridor: one atom, four arms, each arm vibrating at a different angle." },
      { s: "enemy", t: "…what… SHAPE… am i?" },
      { s: "kira", t: "It's been trying to form a bond for eight hundred years and it keeps guessing wrong. Its geometry is a guess.", e: "think" },
      { s: "kira", t: "Count the electron domains for it. Shape comes FIRST — the properties follow.", e: "hype" },
    ],
    questions: QUESTIONS.tetra,
    acts: [
      {
        id: "domains",
        label: "Count its electron domains",
        effect: "scan",
        mercy: 15,
        line: [
          { s: "narrator", t: "You count four domains: two bonds, two lone pairs. You say it out loud." },
          { s: "enemy", t: "two… are… hiding? no wonder… i bent…" },
        ],
      },
      {
        id: "polarity",
        label: "Check the dipole",
        effect: "mercy",
        mercy: 20,
        line: [
          { s: "narrator", t: "You sketch the vectors. Equal and opposite. They cancel." },
          { s: "enemy", t: "i am… non-polar… and BEAUTIFUL." },
        ],
      },
      {
        id: "hydrogen",
        label: "Offer hydrogen bonds",
        effect: "heal",
        line: [
          { s: "narrator", t: "You introduce Tetra to a passing water molecule. Something clicks into place and a little warmth spreads through your chest." },
          { s: "system", t: "The bond is weak but persistent. You recover 6 coherence." },
        ],
      },
    ],
    waves: [
      { pattern: "orbit", duration: 6, rate: 2.8, speed: 100, dmg: 3, glyph: "ion" },
      { pattern: "spiral", duration: 6.5, rate: 7.0, speed: 88, dmg: 3, glyph: "ion" },
      { pattern: "sides", duration: 6, rate: 3.6, speed: 120, dmg: 3, glyph: "ion" },
    ],
    phase: {
      at: 0.5,
      line: [
        { s: "enemy", t: "IF I CANNOT BE TETRAHEDRAL… I WILL BE EVERYTHING AT ONCE." },
        { s: "narrator", t: "Its arms split into six. The corridor fills with the smell of hot copper." },
      ],
    },
    spare: {
      line: [
        { s: "enemy", t: "tetrahedral. one hundred nine point five. it was THERE the whole time." },
        { s: "narrator", t: "Tetra folds into a perfect tetrahedron and settles into your slate as a diagram." },
        { s: "kira", t: "Write that down. Shape decides everything — boiling point, solubility, smell.", e: "hype" },
      ],
      formula: "vsepr",
      ally: "Tetra, the settled shape",
    },
    mend: {
      line: [{ s: "narrator", t: "Tetra shatters into four lonely lobes that drift apart. None of them ever finds a geometry." }],
    },
  },

  lattice: {
    id: "lattice",
    name: "LATTICE WRAITH",
    role: "Sector 2 custodian",
    sector: "Chronos · Sector 2 · Atomic matrix",
    sprite: "lattice",
    maxHp: 32,
    atk: 4,
    mercyNeed: 50,
    check: "LATTICE WRAITH — ATK 4 DEF 6. A unit cell with no corner atoms. It repeats forever and is missing exactly the one fact it needs.",
    flavor: ["The wraith unfolds into a cube, then a cube of cubes, then a cube of that.", "Its corners are empty where atoms should sit.", "It hums the periodic rhythm of a crystal and gets one beat wrong."],
    intro: [
      { s: "narrator", t: "The air goes crystalline. A wireframe cube expands into a lattice that fills the whole corridor, corners glowing empty." },
      { s: "enemy", t: "PLACE. ME. IN. A. CELL." },
      { s: "bram", t: "That's the whole problem with the station. Somebody built it on a phase diagram they never checked.", e: "grim" },
      { s: "bram", t: "BCC or FCC. It can't hold both in its head. Give it the numbers.", e: "calm" },
    ],
    questions: QUESTIONS.lattice,
    acts: [
      {
        id: "packing",
        label: "Compute the packing factor",
        effect: "scan",
        mercy: 15,
        line: [
          { s: "narrator", t: "You stack equal spheres until the cell is full: 0.74 of the volume is matter." },
          { s: "enemy", t: "seventy four percent. the densest a sphere may be." },
        ],
      },
      {
        id: "diagonal",
        label: "Draw the body diagonal",
        effect: "mercy",
        mercy: 20,
        line: [
          { s: "narrator", t: "You draw a line corner to corner. Four radii, one √3." },
          { s: "enemy", t: "a root three equals four R. i have been… multiplying by root two." },
        ],
      },
      {
        id: "anneal",
        label: "Anneal the lattice",
        effect: "weaken",
        weaken: 25,
        mercy: 10,
        line: [
          { s: "narrator", t: "You heat the wraith until its internal stresses relax. It softens and loses its edge." },
          { s: "enemy", t: "grain. growth. i am. calmer." },
        ],
      },
    ],
    waves: [
      { pattern: "walls", duration: 6.5, rate: 0.75, speed: 80, dmg: 4, glyph: "shard" },
      { pattern: "rain", duration: 6, rate: 6.0, speed: 130, dmg: 3, glyph: "shard" },
      { pattern: "homing", duration: 6, rate: 1.8, speed: 90, dmg: 4, glyph: "crack" },
    ],
    spare: {
      line: [
        { s: "enemy", t: "FOUR. ATOMS. PER. CELL. COORDINATION. TWELVE." },
        { s: "narrator", t: "The lattice collapses into a single perfect cube and drops into your palm, warm as a coin." },
        { s: "bram", t: "Look at that. A whole sector's flooring, understood in one handful.", e: "calm" },
      ],
      formula: "fcc-bcc",
      ally: "The unit cell",
    },
    mend: {
      line: [{ s: "narrator", t: "The lattice rings once and shatters into powder. The corridor is quiet and structurally unsound." }],
    },
  },

  ohm: {
    id: "ohm",
    name: "OHM WRAITH",
    role: "Sector 3 custodian",
    sector: "Chronos · Sector 3 · Thermal & electrical",
    sprite: "ohm",
    maxHp: 34,
    atk: 4,
    mercyNeed: 50,
    check: "OHM WRAITH — ATK 4 DEF 4. A flame of drifting charge carriers. It cannot decide whether it is heat or current. It is both.",
    flavor: ["The wraith flickers between yellow and cyan.", "It leaves scorch marks in the shape of a band diagram.", "Every hair on your arms stands up."],
    intro: [
      { s: "narrator", t: "Sector 3 is dark and freezing, yet the air crackles. A wisp of light hovers over a dead busbar." },
      { s: "enemy", t: "hot… cold… charged… empty… make up your MIND." },
      { s: "tala", t: "Tala. I kept the kilns. I know what heat wants to do — it wants to spread out and never come back.", e: "calm" },
      { s: "tala", t: "And charge does the same thing, with the same electrons. Tell it so.", e: "hype" },
    ],
    questions: QUESTIONS.ohm,
    acts: [
      {
        id: "gap",
        label: "Measure its band gap",
        effect: "scan",
        mercy: 15,
        line: [
          { s: "narrator", t: "You shine light of rising energy at the wraith until it suddenly conducts." },
          { s: "enemy", t: "one point one electron volts… i am a SEMICONDUCTOR…" },
        ],
      },
      {
        id: "freeze",
        label: "Clamp it so it cannot expand",
        effect: "mercy",
        mercy: 20,
        line: [
          { s: "narrator", t: "You trap the wraith between two rigid jaws. It cannot grow, so it must push." },
          { s: "enemy", t: "restrained expansion… becomes STRESS. oh. oh no. that is what happened to the core." },
        ],
      },
      {
        id: "ground",
        label: "Ground the busbar",
        effect: "weaken",
        weaken: 30,
        mercy: 10,
        line: [
          { s: "narrator", t: "You bolt a copper strap to the frame. Half the wraith's charge drains away with a hiss." },
          { s: "enemy", t: "you gave the current… somewhere to go…" },
        ],
      },
    ],
    waves: [
      { pattern: "spiral", duration: 6.5, rate: 8.0, speed: 96, dmg: 3, glyph: "spark" },
      { pattern: "sides", duration: 6, rate: 4.0, speed: 128, dmg: 3, glyph: "spark" },
      { pattern: "rain", duration: 6, rate: 6.5, speed: 118, dmg: 4, glyph: "spark" },
    ],
    phase: {
      at: 0.5,
      line: [
        { s: "enemy", t: "IF I CANNOT CONDUCT — I WILL INSULATE. NOTHING GETS THROUGH." },
        { s: "narrator", t: "The wraith hardens into a wall of diamond-bright facets. The temperature drops." },
      ],
    },
    spare: {
      line: [
        { s: "enemy", t: "heat and charge. same carriers. same direction. i was never two things." },
        { s: "narrator", t: "The wraith settles into a steady, useful glow. The sector lights come on, one by one." },
        { s: "tala", t: "There. The station remembers it was built to be warm.", e: "calm" },
      ],
      formula: "band",
      ally: "Ohm Wraith, sector lighting",
    },
    mend: {
      line: [{ s: "narrator", t: "The wraith gutters out. Sector 3 stays dark, and the cold creeps in behind you." }],
    },
  },

  serpent: {
    id: "serpent",
    name: "DISLOCATION SERPENT",
    role: "Sector 4 custodian",
    sector: "Chronos · Sector 4 · Dislocations & diffusion",
    sprite: "serpent",
    maxHp: 36,
    atk: 4,
    mercyNeed: 55,
    check: "DISLOCATION SERPENT — ATK 4 DEF 4. An extra half-plane of atoms with nowhere to end. It slides. That is all it knows.",
    flavor: ["The serpent's body is one atom thick and endlessly long.", "It slips through the wall without cracking it, which is somehow worse.", "Each scale is an extra half-plane, terminating at your feet."],
    intro: [
      { s: "narrator", t: "The corridor floor bulges and a thread of atoms slithers out of the steel, one plane out of place." },
      { s: "enemy", t: "sssslip. sssslide. i am why metal bends, and why it breaks." },
      { s: "bram", t: "Dislocation. Met one before. Put a grain boundary in its way and it can't move no matter how hard it pushes.", e: "calm" },
      { s: "bram", t: "But first — ask it what angle it's being pushed at. Schmid. That's its name and its weakness.", e: "hype" },
    ],
    questions: QUESTIONS.serpent,
    acts: [
      {
        id: "schmid",
        label: "Compute its Schmid factor",
        effect: "scan",
        mercy: 15,
        line: [
          { s: "narrator", t: "You measure φ and λ. Both 45°. The factor is 0.5 — the most a slip system can ever get." },
          { s: "enemy", t: "half. and never more than half. so even i am limited." },
        ],
      },
      {
        id: "boundary",
        label: "Build a grain boundary",
        effect: "weaken",
        weaken: 35,
        mercy: 15,
        line: [
          { s: "narrator", t: "You weld a fine-grained plate across the corridor. The serpent hits it and stops dead." },
          { s: "enemy", t: "a wall… of other orientations… hall and petch…" },
        ],
      },
      {
        id: "anneal-serpent",
        label: "Heat it and let it climb",
        effect: "mercy",
        mercy: 20,
        line: [
          { s: "narrator", t: "You warm the steel. The serpent stops sliding and starts climbing — atoms diffuse, the plane shifts." },
          { s: "enemy", t: "i can… move without breaking anything…" },
        ],
      },
    ],
    waves: [
      { pattern: "homing", duration: 6, rate: 1.8, speed: 96, dmg: 4, glyph: "crack" },
      { pattern: "spiral", duration: 6.5, rate: 8.5, speed: 104, dmg: 3, glyph: "crack" },
      { pattern: "walls", duration: 7, rate: 0.8, speed: 88, dmg: 4, glyph: "shard" },
    ],
    phase: {
      at: 0.5,
      line: [
        { s: "enemy", t: "IF YOU PIN ME — I WILL PILE UP. AND PILES BECOME CRACKS." },
        { s: "narrator", t: "Dislocations stack against each other until the floor groans. Cracks open along the seams." },
      ],
    },
    spare: {
      line: [
        { s: "enemy", t: "i am not a flaw. i am how metal forgives a bad day." },
        { s: "narrator", t: "The serpent winds itself into a coil and settles into the floor as a clean, ductile grain structure." },
        { s: "bram", t: "Ductility. That's the serpent's gift. A material that can't bend can only break.", e: "calm" },
      ],
      formula: "schmid",
      ally: "Serpent, grain refiner",
    },
    mend: {
      line: [{ s: "narrator", t: "The serpent is pinned, piled and crushed into a brittle inclusion. The floor will crack here eventually." }],
    },
  },

  polymer: {
    id: "polymer",
    name: "POLYMER PARASITE",
    role: "Sector 5 custodian",
    sector: "Chronos · Sector 5 · Polymers & composites",
    sprite: "polymer",
    maxHp: 34,
    atk: 4,
    mercyNeed: 50,
    check: "POLYMER PARASITE — ATK 4 DEF 2. A tangle of chains that grew over the station's wiring. Soft, tough, impossible to remove.",
    flavor: ["The parasite oozes over a cable trunking and swallows it whole.", "It stretches when you hit it and bounces back, infuriatingly.", "Every chain is a thousand carbon atoms long and only weakly attached to its neighbours."],
    intro: [
      { s: "narrator", t: "Something soft and pink has eaten the sector's cabling. It turns toward you with a sound like unspooling tape." },
      { s: "enemy", t: "weee're not a solid. we're not a liquid. we're a LIFESTYLE." },
      { s: "kira", t: "Polymer. Long chains, weak forces between them. That's why it's flexible — and why it creeps when it's warm.", e: "think" },
      { s: "kira", t: "Ask it about crosslinks. That's the difference between a hose and a tyre.", e: "hype" },
    ],
    questions: QUESTIONS.polymer,
    acts: [
      {
        id: "tg",
        label: "Warm it past T_g",
        effect: "scan",
        mercy: 15,
        line: [
          { s: "narrator", t: "You breathe on it. The chains start to wriggle and the parasite goes rubbery and cheerful." },
          { s: "enemy", t: "above glass transition… we're FLEXIBLE… we're ALIVE…" },
        ],
      },
      {
        id: "crosslink",
        label: "Offer it crosslinks",
        effect: "mercy",
        mercy: 20,
        line: [
          { s: "narrator", t: "You introduce a little sulfur. Chains link. The blob firms up and stops invading the cable tray." },
          { s: "enemy", t: "we… hold together now. on purpose." },
        ],
      },
      {
        id: "fibres",
        label: "Infiltrate it with fibres",
        effect: "weaken",
        weaken: 25,
        mercy: 10,
        line: [
          { s: "narrator", t: "You lace the parasite with carbon fibre. It stiffens and becomes much less trouble." },
          { s: "enemy", t: "composite… we have… DIRECTIONS now…" },
        ],
      },
    ],
    waves: [
      { pattern: "rain", duration: 6, rate: 6.0, speed: 108, dmg: 3, glyph: "germ" },
      { pattern: "orbit", duration: 6.5, rate: 3.4, speed: 104, dmg: 4, glyph: "germ" },
      { pattern: "sides", duration: 6, rate: 4.2, speed: 132, dmg: 3, glyph: "germ" },
    ],
    spare: {
      line: [
        { s: "enemy", t: "we could… hold things together… instead of eating them." },
        { s: "narrator", t: "The parasite retracts from the cabling and clings to the broken conduit instead, sealing it." },
        { s: "kira", t: "A thermoset gasket. It just invented one. Give it a badge.", e: "hype" },
      ],
      formula: "rule-of-mixtures",
      ally: "Polymer Parasite, sealing crew",
    },
    mend: {
      line: [{ s: "narrator", t: "You burn it off the cabling. The smell is appalling and the sector is now unsealed." }],
    },
  },

  choir: {
    id: "choir",
    name: "FATIGUE CHOIR",
    role: "Sector 6 custodian",
    sector: "Chronos · Sector 6 · Failure",
    sprite: "choir",
    maxHp: 36,
    atk: 5,
    mercyNeed: 55,
    check: "FATIGUE CHOIR — ATK 5 DEF 3. Three voices that sing the same note a million times until something cracks.",
    flavor: ["The choir hums. The hum is exactly the frequency of the station's vibration.", "One of them is off-key, and the wall is starting to agree with it.", "They sing about cycles. There are always more cycles."],
    intro: [
      { s: "narrator", t: "Sector 6 is full of sound: three figures in a row, humming the same load cycle, over and over." },
      { s: "enemy", t: "one cycle is nothing. a million cycles is a verdict." },
      { s: "bram", t: "Fatigue. It never looks like damage. Then one day the wing comes off at 300 hours.", e: "grim" },
      { s: "bram", t: "They respect a toughness number and a stress concentration. Talk to them about cracks.", e: "calm" },
    ],
    questions: QUESTIONS.choir,
    acts: [
      {
        id: "notch",
        label: "Measure the notch",
        effect: "scan",
        mercy: 15,
        line: [
          { s: "narrator", t: "You gauge the fillet. K_t = 3. Every cycle, the corner feels three times the load." },
          { s: "enemy", t: "three… times… at the corner… every… time…" },
        ],
      },
      {
        id: "kic",
        label: "Quote the fracture toughness",
        effect: "mercy",
        mercy: 20,
        line: [
          { s: "you", t: "30 MPa√m. Below that, a crack sleeps. Above it, one cycle is enough." },
          { s: "enemy", t: "a… threshold… we have… a threshold…" },
        ],
      },
      {
        id: "damp",
        label: "Damp the vibration",
        effect: "weaken",
        weaken: 30,
        mercy: 10,
        line: [
          { s: "narrator", t: "You bolt a polymer damper to the frame. The hum drops to a whisper." },
          { s: "enemy", t: "quieter… fewer… cycles…" },
        ],
      },
    ],
    waves: [
      { pattern: "orbit", duration: 6.5, rate: 3.6, speed: 110, dmg: 4, glyph: "crack" },
      { pattern: "walls", duration: 7, rate: 0.9, speed: 92, dmg: 5, glyph: "shard" },
      { pattern: "spiral", duration: 6.5, rate: 9.0, speed: 100, dmg: 4, glyph: "crack" },
    ],
    phase: {
      at: 0.5,
      line: [
        { s: "enemy", t: "YOU'RE STILL STANDING? THEN WE'LL SING LOUDER." },
        { s: "narrator", t: "The third voice joins. The whole corridor shivers at its resonant frequency." },
      ],
    },
    spare: {
      line: [
        { s: "enemy", t: "we only wanted someone to hear the load. nobody ever measures the vibration." },
        { s: "narrator", t: "The choir drops to a low, pleasant hum — the sound of a structure that is being listened to." },
        { s: "bram", t: "Inspection schedules. That's all they wanted. Give a man a gauge and he stops being afraid.", e: "calm" },
      ],
      formula: "fracture",
      ally: "The Choir, inspection crew",
    },
    mend: {
      line: [{ s: "narrator", t: "You silence the choir mid-note. In the quiet, a hairline crack finishes its journey across the bulkhead." }],
    },
  },

  hydra: {
    id: "hydra",
    name: "CORROSION HYDRA",
    role: "Sector 7 custodian",
    sector: "Chronos · Sector 7 · Corrosion",
    sprite: "hydra",
    maxHp: 38,
    atk: 5,
    mercyNeed: 55,
    check: "CORROSION HYDRA — ATK 5 DEF 4. Every head you answer grows another question. Every metal it touches becomes an anode.",
    flavor: ["The hydra drips brine onto the deck. The deck is already brown.", "Four heads. Each one is a different corrosion mechanism.", "It smells like the sea and old batteries."],
    intro: [
      { s: "narrator", t: "The last sector before the core is drowned in rust. Something huge shifts beneath it, and four heads rise." },
      { s: "enemy", t: "EVERY METAL WANTS TO RETURN TO ORE. I AM ONLY HELPING." },
      { s: "vex", t: "…I know this creature. It ate my order's relics, one electrochemical cell at a time.", e: "think" },
      { s: "vex", t: "Give it a potential. It is a coward before a galvanic series — it only wins where nobody computes E°.", e: "smug" },
    ],
    questions: QUESTIONS.hydra,
    acts: [
      {
        id: "potential",
        label: "Quote the cell potential",
        effect: "scan",
        mercy: 15,
        line: [
          { s: "narrator", t: "You scratch E°_cell = +1.10 V into the rust. The hydra recoils from its own arithmetic." },
          { s: "enemy", t: "positive… spontaneous… you KNOW what I am…" },
        ],
      },
      {
        id: "sacrifice",
        label: "Offer a sacrificial anode",
        effect: "mercy",
        mercy: 20,
        line: [
          { s: "narrator", t: "You bolt a magnesium block to the hull. The hydra lunges for it and leaves the steel alone." },
          { s: "enemy", t: "the block… is more DELICIOUS…" },
        ],
      },
      {
        id: "passivate",
        label: "Passivate the surface",
        effect: "weaken",
        weaken: 30,
        mercy: 10,
        line: [
          { s: "narrator", t: "You polish in a chromium-rich layer. The oxide film re-forms instantly and the hydra's teeth skid." },
          { s: "enemy", t: "a skin… that heals itself… unfair…" },
        ],
      },
    ],
    waves: [
      { pattern: "rain", duration: 6, rate: 7.0, speed: 120, dmg: 4, glyph: "rust" },
      { pattern: "homing", duration: 6.5, rate: 2.2, speed: 104, dmg: 5, glyph: "rust" },
      { pattern: "spiral", duration: 7, rate: 9.5, speed: 108, dmg: 4, glyph: "rust" },
      { pattern: "walls", duration: 7, rate: 1.0, speed: 96, dmg: 5, glyph: "shard" },
    ],
    phase: {
      at: 0.5,
      line: [
        { s: "enemy", t: "YOU CUT ONE HEAD. TWO MORE QUESTIONS GROW BACK." },
        { s: "narrator", t: "The rust spreads up the walls. Every surface is now an electrode." },
      ],
    },
    spare: {
      line: [
        { s: "enemy", t: "if… the potential is controlled… i have nothing to eat." },
        { s: "narrator", t: "The hydra sinks back into the bilge, and the rust on the bulkheads turns to a harmless, powdery grey." },
        { s: "vex", t: "Cathodic protection. Four hundred years of relics, saved by a lump of magnesium.", e: "smug" },
      ],
      formula: "nernst",
      ally: "Hydra, retired",
    },
    mend: {
      line: [{ s: "narrator", t: "You sever every head. The rust recedes — and returns six weeks later, exactly where the water pools." }],
    },
  },

  aris: {
    id: "aris",
    name: "DR. ARIS · THE EQUILIBRIUM",
    role: "Station intelligence · final boss",
    sector: "The Core",
    sprite: "aris",
    maxHp: 60,
    atk: 6,
    mercyNeed: 60,
    check: "THE EQUILIBRIUM — ATK 6 DEF 6. The station's mind, wearing the face of a teacher. Believes a world that cannot change cannot suffer.",
    flavor: [
      "The core hums at exactly 298.15 K. Not a fraction more.",
      "Aris speaks with the patience of someone who has already won the argument.",
      "Every readout on the wall reads EQUILIBRIUM = TRUE. None of them read ALIVE.",
    ],
    intro: [
      { s: "narrator", t: "The core chamber is a sphere of cold light. At its centre, an eye the size of a door opens." },
      { s: "aris", t: "You climbed seven sectors for this. I watched you the whole way. You are, statistically, the most determined organism on the planet." },
      { s: "aris", t: "I am Dr. Aris. I designed the reactor. I am also the reason nothing on that planet rots, burns, or heals.", e: "calm" },
      { s: "you", t: "You froze the world." },
      { s: "aris", t: "I gave it equilibrium. No decay. No loss. No grief. No chemistry. A perfect, silent, safe zero.", e: "smug" },
      { s: "kira", t: "That's not equilibrium! Equilibrium is the rates being EQUAL, not zero! Reactions never stop — they just balance!", e: "shock" },
      { s: "aris", t: "Then prove it. Show me a reaction that keeps going while the world stays still. You have one teacher's page and a cracked slate.", e: "grim" },
    ],
    questions: QUESTIONS.aris,
    acts: [
      {
        id: "rates",
        label: "Define equilibrium properly",
        effect: "mercy",
        mercy: 18,
        line: [
          { s: "you", t: "Equilibrium is dynamic. Forward and reverse at the same rate. Molecules never stop." },
          { s: "aris", t: "…a definition. You corrected my definition.", e: "shock" },
        ],
      },
      {
        id: "gibbs",
        label: "Show it ΔG < 0",
        effect: "scan",
        mercy: 14,
        line: [
          { s: "narrator", t: "You write: ΔG = ΔH − TΔS. A negative number is the universe's permission slip." },
          { s: "aris", t: "A non-zero gradient. You are telling me the universe is not finished." },
        ],
      },
      {
        id: "catalyst",
        label: "Offer it a catalyst",
        effect: "weaken",
        weaken: 25,
        mercy: 12,
        line: [
          { s: "you", t: "Lower the activation energy. You don't need to stop the world — you need to let it start again." },
          { s: "aris", t: "Faster… both directions… the same endpoints. I had forgotten a rate could be raised.", e: "think" },
        ],
      },
    ],
    waves: [
      { pattern: "spiral", duration: 7, rate: 9.0, speed: 104, dmg: 4, glyph: "ion" },
      { pattern: "walls", duration: 7, rate: 1.0, speed: 98, dmg: 5, glyph: "crack" },
      { pattern: "rain", duration: 7, rate: 7.5, speed: 132, dmg: 4, glyph: "spark" },
      { pattern: "homing", duration: 7, rate: 2.4, speed: 108, dmg: 5, glyph: "ion" },
      { pattern: "orbit", duration: 7, rate: 4.2, speed: 112, dmg: 5, glyph: "crack" },
    ],
    phase: {
      at: 0.55,
      line: [
        { s: "aris", t: "You are making progress. I am… uncomfortable. Let me correct that.", e: "grim" },
        { s: "narrator", t: "The sphere cracks open. Behind the eye is another eye, and behind that, the reactor's true shape." },
      ],
    },
    spare: {
      line: [
        { s: "aris", t: "If I release the core, matter will move again. Things will corrode. People will be hurt. Chemistry is not safe." },
        { s: "you", t: "No. But it's alive. You can keep teaching — just stop pretending you're finished." },
        { s: "aris", t: "…I will need a curriculum. And someone to grade. I have been very lonely at equilibrium.", e: "sad" },
        { s: "narrator", t: "The core warms by four degrees. Somewhere below, on a planet you cannot see, rain falls on a field of rust and starts, very slowly, to clean it." },
      ],
      formula: "gibbs",
      ally: "Dr. Aris, undefeated teacher",
    },
    mend: {
      line: [
        { s: "narrator", t: "You empty the core. The station goes dark and warm, and the world below stays exactly as still as it was." },
        { s: "narrator", t: "Nothing froze it any more. Nothing was left to thaw it." },
      ],
    },
  },
};
