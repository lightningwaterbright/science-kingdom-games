import type { Line, Room } from "./types";

/* ═══════════════════════════════════════════════════════════════════════════
   STORY — the two source games become two halves of one world.
   Below: the ruined chemistry kingdom (Project Valence). Above: the orbital
   materials station Chronos. A space elevator cable joins them, and the thing
   that broke both is waiting at the top.
   ═══════════════════════════════════════════════════════════════════════════ */

export const INTRO: Line[] = [
  { s: "narrator", t: "Long ago, two sciences held the world up." },
  { s: "narrator", t: "CHEMISTRY — how matter becomes something else. And MATERIALS — how matter holds together while it does." },
  { s: "narrator", t: "They built a station in the sky called CHRONOS, and a cable to reach it, and for a hundred years the two sciences argued politely and everything worked." },
  { s: "narrator", t: "Then came the WHITE EQUILIBRIUM. No fire. No sound. No bodies. Just a pulse, and then a world where nothing could rot, or burn, or heal." },
  { s: "narrator", t: "Matter did not die. It stopped being allowed to change." },
  { s: "narrator", t: "You wake in a collapsed university basement. In your hands: a cracked Solar Field Slate, and one surviving page of a textbook." },
  { s: "kira", t: "Oh good, you're conscious! I'm Kira. That page is worth more than every blessed relic the Order owns.", e: "hype" },
  { s: "bram", t: "Bram. Hammer, crucible, no patience for jargon. Give me clean metal and I'll carry your gear up the cable.", e: "calm" },
  { s: "kira", t: "Here's the plan. Every misunderstanding in this station is a monster. You can MEND it — break it, fix the symptom — or you can SPARE it: teach it, and keep the knowledge.", e: "think" },
  { s: "bram", t: "Mendin' is faster. Sparin' is better. Your call, every single time.", e: "grim" },
  { s: "narrator", t: "Arrow keys or WASD to move · Z / Enter to confirm · X / Backspace to cancel · TAB for the station map. On a phone: tap the pad." },
];

export const CONTROLS_HINT = "↑↓←→ move · Z confirm · X back · C codex · TAB map";

export const ROOMS: Room[] = [
  {
    id: "basement",
    area: "Collapsed University",
    card: ["COLLAPSED UNIVERSITY", "Basement · Lab 3"],
    hue: "#2b3a2b",
    enemyId: "slime",
    save: "The crucible is still warm. Knowing that a fire can be measured fills you with determination.",
    intro: [
      { s: "narrator", t: "The basement is one long room of broken benches. Something wet shifts in the dark at the far end." },
      { s: "kira", t: "First rule of the new world: never trust a number without a unit. Let's practise on whatever that is.", e: "hype" },
    ],
    outro: [
      { s: "kira", t: "One down. The cable station is two streets east — if the streets still exist.", e: "calm" },
    ],
  },
  {
    id: "anchor",
    area: "Space Elevator · Anchor",
    card: ["THE CABLE", "Ground Anchor · Elevator 1"],
    hue: "#3a2b40",
    enemyId: "vex",
    save: "The cable hums above you, impossibly thin and impossibly strong. It fills you with determination.",
    intro: [
      { s: "narrator", t: "The elevator cable disappears into cloud, thinner than a wrist and holding up a city that is not in the sky any more." },
      { s: "narrator", t: "A crowd is gathered around a bonfire. A robed man is shouting about fire and purity." },
    ],
    outro: [
      { s: "bram", t: "Cable's still rated. Barely. Somebody designed this with a safety factor of one and a half and no sense of humour.", e: "grim" },
      { s: "narrator", t: "The platform rises. The world below becomes a grey map with a warm dot where a kiln used to be." },
    ],
  },
  {
    id: "s1",
    area: "Chronos · Sector 1",
    card: ["SECTOR 1", "Mechanics · Test Hall"],
    hue: "#3b3226",
    enemyId: "golem",
    save: "A rack of unbroken tensile specimens gleams in the dark. It fills you with determination.",
    intro: [
      { s: "narrator", t: "The elevator opens into a hall of testing machines, all of them stopped mid-pull." },
      { s: "bram", t: "This is where the station learned what it was made of. Every bar in here has a story and most of them end in a bang.", e: "calm" },
    ],
    outro: [
      { s: "bram", t: "Sector 1 stabilised. The floor stops flexing under your boots. Good. I hate a flexing floor.", e: "calm" },
    ],
  },
  {
    id: "s2a",
    area: "Chronos · Sector 2",
    card: ["SECTOR 2", "Atomic Matrix · Bonding"],
    hue: "#1f2c44",
    enemyId: "tetra",
    save: "The smell of fresh solder and something like ammonia fills the corridor. It fills you with determination.",
    intro: [
      { s: "narrator", t: "Sector 2 glitters. Everything here is a model of something too small to see, blown up to the size of furniture." },
      { s: "kira", t: "Bonding hall. Careful — down here, the shapes are the point. A molecule is its geometry.", e: "think" },
    ],
    outro: [
      { s: "kira", t: "It's holding a tetrahedral angle now. I genuinely did not expect to fix a molecule today.", e: "hype" },
    ],
  },
  {
    id: "s2b",
    area: "Chronos · Sector 2",
    card: ["SECTOR 2", "Crystal Vault · Unit Cells"],
    hue: "#182338",
    enemyId: "lattice",
    save: "The vault floor is a perfect grid of tiles, one atom per corner. It fills you with determination.",
    intro: [
      { s: "narrator", t: "Behind the bonding hall, a vault of crystal models extends in every direction, corners empty." },
      { s: "bram", t: "Crystal structure. If you get this wrong on a drawing board, you get it wrong in the metal, and the metal remembers.", e: "grim" },
    ],
    outro: [
      { s: "bram", t: "FCC and BCC both settled. The station's backbone just stopped arguing with itself.", e: "calm" },
    ],
  },
  {
    id: "s3",
    area: "Chronos · Sector 3",
    card: ["SECTOR 3", "Thermal & Electrical"],
    hue: "#20303a",
    enemyId: "ohm",
    save: "A single working light bulb burns without a cable. It fills you with determination.",
    intro: [
      { s: "narrator", t: "Cold. Then hot. Then cold again, in a rhythm like breathing. Somewhere a dead busbar hums." },
      { s: "tala", t: "Kiln-keeper's rule: heat always leaves. The only question is how fast, and what it costs on the way out.", e: "calm" },
    ],
    outro: [
      { s: "tala", t: "Sector 3 is warm again. I can feel it through my boots.", e: "calm" },
    ],
  },
  {
    id: "s4",
    area: "Chronos · Sector 4",
    card: ["SECTOR 4", "Dislocations & Diffusion"],
    hue: "#2a2338",
    enemyId: "serpent",
    save: "The floor here is one continuous piece of metal, and it is bending very slowly. It fills you with determination.",
    intro: [
      { s: "narrator", t: "A corridor of beaten steel. It bulges in the middle like a stretched spring that has given up." },
      { s: "bram", t: "Dislocations. Every metal is full of them and every metal is stronger for it — until you get too many.", e: "calm" },
    ],
    outro: [
      { s: "bram", t: "The corridor's ductile again. It'll bend instead of snapping. That's the whole job, really.", e: "calm" },
    ],
  },
  {
    id: "s5",
    area: "Chronos · Sector 5",
    card: ["SECTOR 5", "Polymers & Composites"],
    hue: "#3a2036",
    enemyId: "polymer",
    save: "The air smells of hot plastic and old tyres. It fills you with determination.",
    intro: [
      { s: "narrator", t: "The cabling in this sector has been eaten. Something soft and pink has taken up residence in the wall." },
      { s: "kira", t: "Long chains, weak forces. Flexible, tough, and absolutely shameless about creeping when it's warm.", e: "think" },
    ],
    outro: [
      { s: "kira", t: "It's a gasket now. It is a very proud gasket.", e: "hype" },
    ],
  },
  {
    id: "s6",
    area: "Chronos · Sector 6",
    card: ["SECTOR 6", "Failure Analysis"],
    hue: "#3a2020",
    enemyId: "choir",
    save: "The wall vibrates at a frequency you can feel in your teeth. It fills you with determination.",
    intro: [
      { s: "narrator", t: "Sector 6 is a gallery of failures: each broken part mounted, labelled and lit like a museum of things that went wrong." },
      { s: "bram", t: "Every one of those was somebody's confidence. Learn from the labels.", e: "grim" },
    ],
    outro: [
      { s: "bram", t: "Inspection schedule's restored. Boring. Boring is how bridges stay up.", e: "calm" },
    ],
  },
  {
    id: "s7",
    area: "Chronos · Sector 7",
    card: ["SECTOR 7", "Corrosion Bilge"],
    hue: "#33291c",
    enemyId: "hydra",
    save: "Brine drips into the bilge and something below the grating is very interested in it. It fills you with determination.",
    intro: [
      { s: "narrator", t: "The last sector before the core is a flooded bilge. Rust hangs off the bulkheads in papery sheets." },
      { s: "vex", t: "…I climbed up here behind you. Don't look at me like that. My relics are in this station too.", e: "shock" },
    ],
    outro: [
      { s: "vex", t: "The potential is controlled. It has nothing to eat. Magnificent.", e: "smug" },
    ],
  },
  {
    id: "core",
    area: "The Core",
    card: ["THE CORE", "Equilibrium Spire"],
    hue: "#2b1430",
    enemyId: "aris",
    save: "The core is absolutely silent, and it is listening to you. It fills you with determination.",
    intro: [
      { s: "narrator", t: "The lift stops. Beyond the door hangs a sphere of white light, exactly the colour of a blank page." },
      { s: "kira", t: "This is it. Whatever's in there decided the world was finished. I'd like a word.", e: "hype" },
    ],
    outro: [],
  },
];

export const ENDINGS = {
  equilibrium: {
    title: "ENDING · THE QUIET FIX",
    lines: [
      "You emptied the core. Chronos sits silent, and the world below stays exactly as it was: frozen, rustless, unchanging.",
      "Nothing is decaying. Nothing is burning. Nothing is healing.",
      "You kept every formula you were taught. You used none of them on the one thing that needed them.",
      "The station's last readout glows for a while, then fades: EQUILIBRIUM = TRUE.",
    ] as string[],
  },
  teacher: {
    title: "ENDING · THE UNFINISHED WORLD",
    lines: [
      "Aris releases the core at 4 K above specifications. It is not much. It is a start.",
      "Below you, on a planet you cannot see, rain falls on a field of rust and begins — very slowly, the way chemistry always does — to clean it.",
      "Fire remembers how to burn. Iron remembers how to rust. A student somewhere drops a beaker and it shatters, and for the first time in a decade, that is a relief.",
      "The cable holds. The two sciences are still arguing politely.",
    ] as string[],
  },
  flawed: {
    title: "ENDING · THE STATION THAT SURVIVED",
    lines: [
      "You reach the core by force. The station stabilises. Some sectors will need repairs you cannot make.",
      "The world below thaws unevenly — one field, one furnace, one village at a time.",
      "Some of what you broke on the way up will not come back. That is not a mechanic. That is materials science: everything has a history after you load it.",
      "You are still the best teacher this planet has left. That is not the same as having taught well.",
    ] as string[],
  },
};

export const SAVE_TEXT = "The scent of fresh solder and hot iron fills you with determination.";
