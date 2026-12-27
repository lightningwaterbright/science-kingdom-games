import type { SpriteKey } from "./types";

/* ═══════════════════════════════════════════════════════════════════════════
   PIXEL ART — every monster is drawn from a character grid, so it scales to
   any screen without a single image file. Rows are padded to equal length at
   render time, which keeps the data terse and impossible to crash.
   ═══════════════════════════════════════════════════════════════════════════ */

interface SpriteDef {
  palette: Record<string, string>;
  rows: string[];
}

export const SPRITES: Record<SpriteKey, SpriteDef> = {
  slime: {
    palette: { o: "#1d3a24", b: "#b8ea86", h: "#8ed25f", d: "#0d1a12", s: "#f4ffe0" },
    rows: [
      "................",
      "................",
      "......oooo......",
      "....oobbbboo....",
      "...obbbbbbbbo...",
      "..obbbbbbbbbbo..",
      ".obbhhbbbbhhbbo.",
      ".obbddbbbbddbbo.",
      ".obbddbbbbddbbo.",
      "obbbbbbbbbbbbbbo",
      "obbbssbbbbssbbbo",
      "obbbbbbbbbbbbbbo",
      ".obbbbbbbbbbbbo.",
      "..oobbbbbbbboo..",
      "....oooooooo....",
      "................",
    ],
  },
  vex: {
    palette: { o: "#1b0f22", r: "#7a3ea8", R: "#4d2369", f: "#ffb03a", F: "#ff6a1f", e: "#ffe9a3", d: "#0b0710" },
    rows: [
      ".......ff.......",
      "......fFFf......",
      ".....fFFFFf.....",
      "....ffFFFFff....",
      "...rrfFFFFfrr...",
      "..rrrrffffrrrr..",
      ".rrrrrrrrrrrrrr.",
      ".rrReeeeeeeRrrr.",
      ".rrReeeeeeeRrrr.",
      ".rrrrrrrrrrrrr..",
      ".rrrrrddddrrrrr.",
      "..rrrrrrrrrrrr..",
      "...rrrrrrrrrr...",
      "....rrrrrrrr....",
      "...ooRRRRRRoo...",
      "..oo........oo..",
    ],
  },
  golem: {
    palette: { o: "#2a1a10", m: "#9c6b3f", M: "#6f4726", h: "#d0a06b", e: "#5ff2c8", d: "#140d08" },
    rows: [
      "................",
      "....oooooooo....",
      "...ommmmmmmmo...",
      "..ommmmmmmmmmo..",
      "..omddmmmmddmo..",
      "..omdeemmeedmo..",
      "..ommmmmmmmmmo..",
      "..ommMmmmmMmmo..",
      ".oommmmmmmmmmoo.",
      "omhmMMMMMMMMmhmo",
      "omhmMMMMMMMMmhmo",
      "omhmMMMMMMMMmhmo",
      ".oommmmmmmmmmoo.",
      "...ommoooommo...",
      "...ommoooommo...",
      "..oommooo mmoo..",
    ],
  },
  tetra: {
    palette: { o: "#101a2e", b: "#4fd4ff", B: "#1f7fb8", p: "#b98bff", e: "#0b1020", w: "#eafcff" },
    rows: [
      ".......oo.......",
      "......obbo......",
      "....oobbbboo....",
      "...obbbbbbbbo...",
      "..obbpbbbbpbbbo.",
      "..obbbppppbbbbo.",
      ".obbbbbwwbbbbbo.",
      ".obbwwbbbbwwbbo.",
      ".obbbbbbbbbbbbo.",
      "..obbbbbbbbbbo..",
      "..obbppppppbbo..",
      "...obbbbbbbbo...",
      "....oobbbboo....",
      "..oo..obbo..oo..",
      ".obb..obbo..bbo.",
      "..oo...oo....oo.",
    ],
  },
  lattice: {
    palette: { o: "#0e2233", c: "#7fe9ff", C: "#2b8fb5", w: "#ffffff", e: "#0a1622" },
    rows: [
      "...o........o...",
      "..oco......oco..",
      ".occcoooooccco..",
      ".occcccccccccco.",
      "..occooooooocc..",
      "..ococcwwccgco..",
      "..occoooooooc o.",
      ".occccccccccco..",
      ".occooooooocco..",
      ".ococcwwccgcco..",
      ".occooooooocco..",
      "..occcccccccco..",
      "..oco......oco..",
      "...o........o...",
      "................",
      "................",
    ],
  },
  ohm: {
    palette: { o: "#221a06", y: "#ffe066", Y: "#ffb703", w: "#fffbe6", b: "#7be0ff", e: "#1a1405" },
    rows: [
      ".......oo.......",
      "......oyyo......",
      ".....oywwyo.....",
      ".....oywwyo.....",
      "....oyywwyyo....",
      "....oyywwyyo....",
      "...oyyywwyyyo...",
      "...oyybbbbbyo...",
      "..oyybbbbbbbyo..",
      "..oybbbeebbbbyo.",
      "..oybbbeebbbbyo.",
      "..oyybbbbbbbyyo.",
      "...oyyyyyyyyyo..",
      "....oooyyooo....",
      "......oooo......",
      "................",
    ],
  },
  serpent: {
    palette: { o: "#120a1e", v: "#9a6bff", V: "#5a2fa8", e: "#eaff6b", d: "#0a0612" },
    rows: [
      "................",
      "..ooo...........",
      ".ovevo..........",
      ".oveeevo........",
      ".oveeeevo.......",
      "..ovvvvvo.......",
      "...ovvvvvo......",
      "....ovvvvvo.....",
      "....ovvvvvvo....",
      "...ovvvvovvvo...",
      "..ovvvvo.ovvo...",
      "..ovvo....ovo...",
      ".ovvo......oo...",
      ".oo.............",
      "................",
      "................",
    ],
  },
  polymer: {
    palette: { o: "#1a0f22", p: "#ff8fd1", P: "#c8438f", w: "#ffe6f6", e: "#120a18" },
    rows: [
      "................",
      "..oooo....oooo..",
      ".oppppo..oppppo.",
      "opwppppoopwppppo",
      "oppepppppppepppo",
      "opppppppppppppo.",
      ".opppppppppppo..",
      "..opppppppppo...",
      "..opPppppppPo...",
      ".opppppppppppo..",
      "oppopppppppoppo.",
      "op.opppppppo..po",
      ".o..opppppo....o",
      ".....ooooo......",
      "................",
      "................",
    ],
  },
  choir: {
    palette: { o: "#141022", g: "#c7d4ff", G: "#7f8fc9", e: "#1a1630", w: "#ffffff" },
    rows: [
      "................",
      "...oooo..oooo...",
      "..ogggggoggggo..",
      ".oggggggggggggo.",
      ".oggeeggeeggggo.",
      ".oggeeggeeggggo.",
      ".oggggggggggggo.",
      ".ogggwwwwwwgggo.",
      ".ooggggggggggoo.",
      "..ogggggggggo...",
      "..oogggggggoo...",
      "...oogggggoo....",
      "....oogggoo.....",
      ".....oogoo......",
      "......ooo.......",
      "................",
    ],
  },
  hydra: {
    palette: { o: "#1a1207", r: "#c0642a", R: "#7d3a12", e: "#b6ff5a", w: "#ffe6c2", d: "#0f0a05" },
    rows: [
      "..oo......oo....",
      ".orreo...orreo..",
      "orreero.orreerro",
      "orreeeoorreeeero",
      "orreeeoorreeeero",
      ".orrRRoorrRRo...",
      "..orroooorro....",
      "...orrrrrro.....",
      "..orrrrrrrro....",
      ".orrwwrrrrwwrro.",
      ".orrrrrrrrrrrro.",
      "orrRRrrrrrrRRrro",
      "orrrrrrrrrrrrrro",
      ".oorrrrrrrrrroo.",
      "...oooorrroooo..",
      "................",
    ],
  },
  aris: {
    palette: { o: "#0a0f1a", c: "#7fe4ff", C: "#1f6f8f", w: "#ffffff", p: "#b98bff", e: "#7fe4ff", d: "#04070c" },
    rows: [
      "......oooooooooo........",
      "....ooccccccccccoo......",
      "...occccccccccccco......",
      "..occcoooooooooccco.....",
      ".occco........occco.....",
      ".occco..oooo..occco.....",
      "occco..occccoo.occco....",
      "occco.ocweeweco.occco...",
      "occco.ocweeweco.occco...",
      "occco.occccccco.occco...",
      "occco..occcco..occco....",
      ".occco..oooo..occco.....",
      ".occcoooooooocccco......",
      "..occccccccccccco.......",
      "...ooocccccccoo.........",
      "......oooooooo..........",
      ".........oop............",
      "........opppo...........",
      ".......oppppppo.........",
      "......oppppppppo........",
      ".....oppoppopppo........",
      ".....opo..op..opo.......",
      "......o....o...o........",
      "........................",
    ],
  },
  kira: {
    palette: { o: "#0b1a1c", h: "#2fd6c8", H: "#148b85", s: "#f3c9a0", S: "#d39b6f", e: "#0c1416", g: "#ffd166", w: "#eafcff" },
    rows: [
      "................",
      "....oooooooo....",
      "...ohhhhhhhho...",
      "..ohhhhhhhhhho..",
      ".ohhHhhhhhhHhho.",
      ".ohhgggggggghho.",
      ".ohhgooooooghho.",
      ".ohsssssssssso..",
      ".ohsesseesseso..",
      ".ohsssssssssso..",
      ".ohsswwwwwwsso..",
      "..ossssssssso...",
      "...oSssssssSo...",
      "....oooooooo....",
      "................",
      "................",
    ],
  },
  bram: {
    palette: { o: "#1a120c", c: "#8a5a2b", C: "#5d3a18", s: "#e0b083", S: "#c08a5c", b: "#c9c2b6", e: "#12100c" },
    rows: [
      "................",
      "...oooooooooo...",
      "..occcccccccco..",
      "..oCCCCCCCCCCo..",
      "..ossssssssssо..",
      "..osseeseeseso..",
      "..osssssssssso..",
      "..osbbbbbbbbso..",
      "..osbbbbbbbbso..",
      "..ossbbbbbbso...",
      "...ossssssso....",
      "....oSssssSo....",
      ".....oooooo.....",
      "................",
      "................",
      "................",
    ],
  },
  tala: {
    palette: { o: "#1c1410", w: "#d8cfc0", W: "#a89c8a", s: "#e8bd92", S: "#c99a6d", e: "#141008", r: "#c0563f" },
    rows: [
      "................",
      "....oooooooo....",
      "...owwwwwwwwo...",
      "..owwwwwwwwwwo..",
      "..owwwwrwwwwwo..",
      "..osssssssssso..",
      "..osesseeseeso..",
      "..osssssssssso..",
      "..ossSSssSSsso..",
      "..osssssssssso..",
      "...osswwwwsso...",
      "....oSssssSo....",
      ".....oooooo.....",
      "................",
      "................",
      "................",
    ],
  },
  arisCore: {
    palette: { o: "#1a0410", r: "#ff3f6e", R: "#a3123f", w: "#fff1f5", y: "#ffd166", d: "#0d0207" },
    rows: [
      "........oooooooo........",
      "......ooRRRRRRRRoo......",
      "....ooRRRRRRRRRRRRoo....",
      "...oRRRRRRRRRRRRRRRRo...",
      "..oRRRRRooooooooRRRRRo..",
      ".oRRRRoo........ooRRRRo.",
      ".oRRRo....yyyy....oRRRo.",
      "oRRRo...oyyyyyyo...oRRRo",
      "oRRRo..oyywwwwyyo..oRRRo",
      "oRRRo..oyywwwwyyo..oRRRo",
      "oRRRo...oyyyyyyo...oRRRo",
      ".oRRRo....yyyy....oRRRo.",
      ".oRRRRoo........ooRRRRo.",
      "..oRRRRRooooooooRRRRRo..",
      "...oRRRRRRRRRRRRRRRRo...",
      "....ooRRRRRRRRRRRRoo....",
      "......ooRRRRRRRRoo......",
      "........oooooooo........",
      ".........oRRRRo.........",
      "..........oRRo..........",
      "...........oo...........",
      "........................",
      "........................",
      "........................",
    ],
  },
};

interface PixelSpriteProps {
  sprite: SpriteKey;
  scale?: number;
  className?: string;
  /** multiply every colour's brightness — used for hit flashes */
  flash?: boolean;
}

export function PixelSprite({ sprite, scale = 8, className, flash }: PixelSpriteProps) {
  const def = SPRITES[sprite];
  const width = Math.max(...def.rows.map((r) => r.length));
  const rows = def.rows.map((r) => r.padEnd(width, "."));
  const rects: { x: number; y: number; fill: string }[] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < width; x++) {
      const ch = row[x];
      if (!ch || ch === ".") continue;
      const fill = def.palette[ch];
      if (!fill) continue;
      rects.push({ x, y, fill });
    }
  });
  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${rows.length}`}
      width={width * scale}
      height={rows.length * scale}
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{
        imageRendering: "pixelated",
        filter: flash ? "brightness(2.2) saturate(0.4)" : undefined,
        transition: "filter 90ms linear",
      }}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={1.02} height={1.02} fill={r.fill} />
      ))}
    </svg>
  );
}
