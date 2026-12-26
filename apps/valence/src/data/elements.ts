/**
 * Full periodic table dataset (118 elements) in a compact pipe-delimited form,
 * decoded once at module load into typed records.
 *
 * Fields: symbol|name|Z|mass|group|period|category|EN(Pauling)|radius(pm)|IE1(kJ/mol)|config|oxidation|shells
 * "—" means not tabulated / no meaningful value (noble-gas EN, synthetic masses etc.).
 */
const RAW = `H|Hydrogen|1|1.008|1|1|nonmetal|2.20|37|1312|1s1|+1,-1|1
He|Helium|2|4.003|18|1|noble|—|32|2372|1s2|0|2
Li|Lithium|3|6.94|1|2|alkali|0.98|152|520|[He]2s1|+1|2,1
Be|Beryllium|4|9.012|2|2|alkaline|1.57|112|899|[He]2s2|+2|2,2
B|Boron|5|10.81|13|2|metalloid|2.04|85|801|[He]2s2 2p1|+3|2,3
C|Carbon|6|12.011|14|2|nonmetal|2.55|77|1086|[He]2s2 2p2|+4,-4|2,4
N|Nitrogen|7|14.007|15|2|nonmetal|3.04|75|1402|[He]2s2 2p3|-3,+3,+5|2,5
O|Oxygen|8|15.999|16|2|nonmetal|3.44|73|1314|[He]2s2 2p4|-2,-1|2,6
F|Fluorine|9|18.998|17|2|halogen|3.98|71|1681|[He]2s2 2p5|-1|2,7
Ne|Neon|10|20.180|18|2|noble|—|69|2081|[He]2s2 2p6|0|2,8
Na|Sodium|11|22.990|1|3|alkali|0.93|186|496|[Ne]3s1|+1|2,8,1
Mg|Magnesium|12|24.305|2|3|alkaline|1.31|160|738|[Ne]3s2|+2|2,8,2
Al|Aluminium|13|26.982|13|3|post|1.61|143|578|[Ne]3s2 3p1|+3|2,8,3
Si|Silicon|14|28.085|14|3|metalloid|1.90|117|786|[Ne]3s2 3p2|+4,-4|2,8,4
P|Phosphorus|15|30.974|15|3|nonmetal|2.19|110|1012|[Ne]3s2 3p3|-3,+3,+5|2,8,5
S|Sulfur|16|32.06|16|3|nonmetal|2.58|104|1000|[Ne]3s2 3p4|-2,+4,+6|2,8,6
Cl|Chlorine|17|35.45|17|3|halogen|3.16|99|1251|[Ne]3s2 3p5|-1,+1,+3,+5,+7|2,8,7
Ar|Argon|18|39.948|18|3|noble|—|97|1521|[Ne]3s2 3p6|0|2,8,8
K|Potassium|19|39.098|1|4|alkali|0.82|227|419|[Ar]4s1|+1|2,8,8,1
Ca|Calcium|20|40.078|2|4|alkaline|1.00|197|590|[Ar]4s2|+2|2,8,8,2
Sc|Scandium|21|44.956|3|4|transition|1.36|162|631|[Ar]3d1 4s2|+3|2,8,9,2
Ti|Titanium|22|47.867|4|4|transition|1.54|147|658|[Ar]3d2 4s2|+2,+3,+4|2,8,10,2
V|Vanadium|23|50.942|5|4|transition|1.63|134|650|[Ar]3d3 4s2|+2,+3,+4,+5|2,8,11,2
Cr|Chromium|24|51.996|6|4|transition|1.66|128|653|[Ar]3d5 4s1|+2,+3,+6|2,8,13,1
Mn|Manganese|25|54.938|7|4|transition|1.55|127|717|[Ar]3d5 4s2|+2,+3,+4,+6,+7|2,8,13,2
Fe|Iron|26|55.845|8|4|transition|1.83|126|762|[Ar]3d6 4s2|+2,+3,+6|2,8,14,2
Co|Cobalt|27|58.933|9|4|transition|1.88|125|760|[Ar]3d7 4s2|+2,+3|2,8,15,2
Ni|Nickel|28|58.693|10|4|transition|1.91|124|737|[Ar]3d8 4s2|+2,+3|2,8,16,2
Cu|Copper|29|63.546|11|4|transition|1.90|128|745|[Ar]3d10 4s1|+1,+2|2,8,18,1
Zn|Zinc|30|65.38|12|4|transition|1.65|134|906|[Ar]3d10 4s2|+2|2,8,18,2
Ga|Gallium|31|69.723|13|4|post|1.81|135|579|[Ar]3d10 4s2 4p1|+3|2,8,18,3
Ge|Germanium|32|72.630|14|4|metalloid|2.01|122|762|[Ar]3d10 4s2 4p2|+2,+4|2,8,18,4
As|Arsenic|33|74.922|15|4|metalloid|2.18|119|947|[Ar]3d10 4s2 4p3|-3,+3,+5|2,8,18,5
Se|Selenium|34|78.971|16|4|nonmetal|2.55|116|941|[Ar]3d10 4s2 4p4|-2,+4,+6|2,8,18,6
Br|Bromine|35|79.904|17|4|halogen|2.96|114|1140|[Ar]3d10 4s2 4p5|-1,+1,+3,+5|2,8,18,7
Kr|Krypton|36|83.798|18|4|noble|3.00|112|1351|[Ar]3d10 4s2 4p6|0,+2|2,8,18,8
Rb|Rubidium|37|85.468|1|5|alkali|0.82|248|403|[Kr]5s1|+1|2,8,18,8,1
Sr|Strontium|38|87.62|2|5|alkaline|0.95|215|550|[Kr]5s2|+2|2,8,18,8,2
Y|Yttrium|39|88.906|3|5|transition|1.22|180|600|[Kr]4d1 5s2|+3|2,8,18,9,2
Zr|Zirconium|40|91.224|4|5|transition|1.33|160|640|[Kr]4d2 5s2|+4|2,8,18,10,2
Nb|Niobium|41|92.906|5|5|transition|1.60|146|652|[Kr]4d4 5s1|+3,+5|2,8,18,12,1
Mo|Molybdenum|42|95.95|6|5|transition|2.16|139|684|[Kr]4d5 5s1|+2,+3,+4,+5,+6|2,8,18,13,1
Tc|Technetium|43|98|7|5|transition|1.90|136|702|[Kr]4d5 5s2|+4,+7|2,8,18,13,2
Ru|Ruthenium|44|101.07|8|5|transition|2.20|134|710|[Kr]4d7 5s1|+2,+3,+4,+8|2,8,18,15,1
Rh|Rhodium|45|102.91|9|5|transition|2.28|134|720|[Kr]4d8 5s1|+3|2,8,18,16,1
Pd|Palladium|46|106.42|10|5|transition|2.20|137|804|[Kr]4d10|0,+2,+4|2,8,18,18
Ag|Silver|47|107.87|11|5|transition|1.93|144|731|[Kr]4d10 5s1|+1|2,8,18,18,1
Cd|Cadmium|48|112.41|12|5|transition|1.69|151|868|[Kr]4d10 5s2|+2|2,8,18,18,2
In|Indium|49|114.82|13|5|post|1.78|167|558|[Kr]4d10 5s2 5p1|+1,+3|2,8,18,18,3
Sn|Tin|50|118.71|14|5|post|1.96|140|709|[Kr]4d10 5s2 5p2|+2,+4|2,8,18,18,4
Sb|Antimony|51|121.76|15|5|metalloid|2.05|140|834|[Kr]4d10 5s2 5p3|-3,+3,+5|2,8,18,18,5
Te|Tellurium|52|127.60|16|5|metalloid|2.10|136|869|[Kr]4d10 5s2 5p4|-2,+4,+6|2,8,18,18,6
I|Iodine|53|126.90|17|5|halogen|2.66|133|1008|[Kr]4d10 5s2 5p5|-1,+1,+5,+7|2,8,18,18,7
Xe|Xenon|54|131.29|18|5|noble|2.60|131|1170|[Kr]4d10 5s2 5p6|0,+2,+4,+6|2,8,18,18,8
Cs|Caesium|55|132.91|1|6|alkali|0.79|265|376|[Xe]6s1|+1|2,8,18,18,8,1
Ba|Barium|56|137.33|2|6|alkaline|0.89|222|503|[Xe]6s2|+2|2,8,18,18,8,2
La|Lanthanum|57|138.91|3|6|lanthanide|1.10|240|538|[Xe]5d1 6s2|+3|2,8,18,18,9,2
Ce|Cerium|58|140.12|4|6|lanthanide|1.12|235|534|[Xe]4f1 5d1 6s2|+3,+4|2,8,18,19,9,2
Pr|Praseodymium|59|140.91|5|6|lanthanide|1.13|239|527|[Xe]4f3 6s2|+3,+4|2,8,18,21,8,2
Nd|Neodymium|60|144.24|6|6|lanthanide|1.14|229|533|[Xe]4f4 6s2|+3|2,8,18,22,8,2
Pm|Promethium|61|145|7|6|lanthanide|1.13|236|540|[Xe]4f5 6s2|+3|2,8,18,23,8,2
Sm|Samarium|62|150.36|8|6|lanthanide|1.17|229|544|[Xe]4f6 6s2|+2,+3|2,8,18,24,8,2
Eu|Europium|63|151.96|9|6|lanthanide|1.20|233|547|[Xe]4f7 6s2|+2,+3|2,8,18,25,8,2
Gd|Gadolinium|64|157.25|10|6|lanthanide|1.20|237|593|[Xe]4f7 5d1 6s2|+3|2,8,18,25,9,2
Tb|Terbium|65|158.93|11|6|lanthanide|1.10|221|566|[Xe]4f9 6s2|+3,+4|2,8,18,27,8,2
Dy|Dysprosium|66|162.50|12|6|lanthanide|1.22|229|573|[Xe]4f10 6s2|+3|2,8,18,28,8,2
Ho|Holmium|67|164.93|13|6|lanthanide|1.23|216|581|[Xe]4f11 6s2|+3|2,8,18,29,8,2
Er|Erbium|68|167.26|14|6|lanthanide|1.24|235|589|[Xe]4f12 6s2|+3|2,8,18,30,8,2
Tm|Thulium|69|168.93|15|6|lanthanide|1.25|227|597|[Xe]4f13 6s2|+2,+3|2,8,18,31,8,2
Yb|Ytterbium|70|173.05|16|6|lanthanide|1.10|242|603|[Xe]4f14 6s2|+2,+3|2,8,18,32,8,2
Lu|Lutetium|71|174.97|17|6|lanthanide|1.27|221|524|[Xe]4f14 5d1 6s2|+3|2,8,18,32,9,2
Hf|Hafnium|72|178.49|4|6|transition|1.30|159|659|[Xe]4f14 5d2 6s2|+4|2,8,18,32,10,2
Ta|Tantalum|73|180.95|5|6|transition|1.50|146|761|[Xe]4f14 5d3 6s2|+5|2,8,18,32,11,2
W|Tungsten|74|183.84|6|6|transition|2.36|139|770|[Xe]4f14 5d4 6s2|+2,+3,+4,+5,+6|2,8,18,32,12,2
Re|Rhenium|75|186.21|7|6|transition|1.90|137|760|[Xe]4f14 5d5 6s2|+4,+7|2,8,18,32,13,2
Os|Osmium|76|190.23|8|6|transition|2.20|135|840|[Xe]4f14 5d6 6s2|+3,+4,+8|2,8,18,32,14,2
Ir|Iridium|77|192.22|9|6|transition|2.20|136|880|[Xe]4f14 5d7 6s2|+3,+4|2,8,18,32,15,2
Pt|Platinum|78|195.08|10|6|transition|2.28|139|870|[Xe]4f14 5d9 6s1|+2,+4|2,8,18,32,17,1
Au|Gold|79|196.97|11|6|transition|2.54|144|890|[Xe]4f14 5d10 6s1|+1,+3|2,8,18,32,18,1
Hg|Mercury|80|200.59|12|6|transition|2.00|152|1007|[Xe]4f14 5d10 6s2|+1,+2|2,8,18,32,18,2
Tl|Thallium|81|204.38|13|6|post|1.62|171|589|[Xe]4f14 5d10 6s2 6p1|+1,+3|2,8,18,32,18,3
Pb|Lead|82|207.2|14|6|post|2.33|175|716|[Xe]4f14 5d10 6s2 6p2|+2,+4|2,8,18,32,18,4
Bi|Bismuth|83|208.98|15|6|post|2.02|182|703|[Xe]4f14 5d10 6s2 6p3|+3,+5|2,8,18,32,18,5
Po|Polonium|84|209|16|6|post|2.00|167|812|[Xe]4f14 5d10 6s2 6p4|+2,+4|2,8,18,32,18,6
At|Astatine|85|210|17|6|halogen|2.20|150|920|[Xe]4f14 5d10 6s2 6p5|-1,+1,+5|2,8,18,32,18,7
Rn|Radon|86|222|18|6|noble|2.20|150|1037|[Xe]4f14 5d10 6s2 6p6|0,+2|2,8,18,32,18,8
Fr|Francium|87|223|1|7|alkali|0.79|270|380|[Rn]7s1|+1|2,8,18,32,18,8,1
Ra|Radium|88|226|2|7|alkaline|0.90|215|509|[Rn]7s2|+2|2,8,18,32,18,8,2
Ac|Actinium|89|227|3|7|actinide|1.10|195|499|[Rn]6d1 7s2|+3|2,8,18,32,18,9,2
Th|Thorium|90|232.04|4|7|actinide|1.30|180|587|[Rn]6d2 7s2|+4|2,8,18,32,18,10,2
Pa|Protactinium|91|231.04|5|7|actinide|1.50|180|568|[Rn]5f2 6d1 7s2|+4,+5|2,8,18,32,20,9,2
U|Uranium|92|238.03|6|7|actinide|1.38|175|598|[Rn]5f3 6d1 7s2|+3,+4,+5,+6|2,8,18,32,21,9,2
Np|Neptunium|93|237|7|7|actinide|1.36|175|605|[Rn]5f4 6d1 7s2|+3,+4,+5,+6|2,8,18,32,22,9,2
Pu|Plutonium|94|244|8|7|actinide|1.28|175|585|[Rn]5f6 7s2|+3,+4,+5,+6|2,8,18,32,24,8,2
Am|Americium|95|243|9|7|actinide|1.13|175|578|[Rn]5f7 7s2|+3,+4,+5,+6|2,8,18,32,25,8,2
Cm|Curium|96|247|10|7|actinide|1.28|176|581|[Rn]5f7 6d1 7s2|+3|2,8,18,32,25,9,2
Bk|Berkelium|97|247|11|7|actinide|1.30|170|601|[Rn]5f9 7s2|+3,+4|2,8,18,32,27,8,2
Cf|Californium|98|251|12|7|actinide|1.30|186|608|[Rn]5f10 7s2|+3|2,8,18,32,28,8,2
Es|Einsteinium|99|252|13|7|actinide|1.30|186|619|[Rn]5f11 7s2|+3|2,8,18,32,29,8,2
Fm|Fermium|100|257|14|7|actinide|1.30|186|627|[Rn]5f12 7s2|+3|2,8,18,32,30,8,2
Md|Mendelevium|101|258|15|7|actinide|1.30|186|635|[Rn]5f13 7s2|+2,+3|2,8,18,32,31,8,2
No|Nobelium|102|259|16|7|actinide|1.30|186|642|[Rn]5f14 7s2|+2,+3|2,8,18,32,32,8,2
Lr|Lawrencium|103|266|17|7|actinide|1.30|186|470|[Rn]5f14 7s2 7p1|+3|2,8,18,32,32,8,3
Rf|Rutherfordium|104|267|4|7|transition|—|150|580|[Rn]5f14 6d2 7s2|+4|2,8,18,32,32,10,2
Db|Dubnium|105|268|5|7|transition|—|150|—|[Rn]5f14 6d3 7s2|+5|2,8,18,32,32,11,2
Sg|Seaborgium|106|269|6|7|transition|—|150|—|[Rn]5f14 6d4 7s2|+6|2,8,18,32,32,12,2
Bh|Bohrium|107|270|7|7|transition|—|150|—|[Rn]5f14 6d5 7s2|+7|2,8,18,32,32,13,2
Hs|Hassium|108|277|8|7|transition|—|150|—|[Rn]5f14 6d6 7s2|+8|2,8,18,32,32,14,2
Mt|Meitnerium|109|278|9|7|transition|—|150|—|[Rn]5f14 6d7 7s2|+3|2,8,18,32,32,15,2
Ds|Darmstadtium|110|281|10|7|transition|—|150|—|[Rn]5f14 6d8 7s2|+2|2,8,18,32,32,16,2
Rg|Roentgenium|111|282|11|7|transition|—|150|—|[Rn]5f14 6d9 7s2|+3|2,8,18,32,32,17,2
Cn|Copernicium|112|285|12|7|transition|—|150|—|[Rn]5f14 6d10 7s2|+2|2,8,18,32,32,18,2
Nh|Nihonium|113|286|13|7|post|—|150|—|[Rn]5f14 6d10 7s2 7p1|+1|2,8,18,32,32,18,3
Fl|Flerovium|114|289|14|7|post|—|150|—|[Rn]5f14 6d10 7s2 7p2|+2|2,8,18,32,32,18,4
Mc|Moscovium|115|290|15|7|post|—|150|—|[Rn]5f14 6d10 7s2 7p3|+1|2,8,18,32,32,18,5
Lv|Livermorium|116|293|16|7|post|—|150|—|[Rn]5f14 6d10 7s2 7p4|+2|2,8,18,32,32,18,6
Ts|Tennessine|117|294|17|7|halogen|—|150|—|[Rn]5f14 6d10 7s2 7p5|-1,+1|2,8,18,32,32,18,7
Og|Oganesson|118|294|18|7|noble|—|150|—|[Rn]5f14 6d10 7s2 7p6|0|2,8,18,32,32,18,8`;

export type Category =
  | "alkali"
  | "alkaline"
  | "transition"
  | "post"
  | "metalloid"
  | "nonmetal"
  | "halogen"
  | "noble"
  | "lanthanide"
  | "actinide";

export interface Element {
  symbol: string;
  name: string;
  z: number;
  mass: number | null;
  group: number;
  period: number;
  category: Category;
  en: number | null;
  radius: number | null;
  ie1: number | null;
  config: string;
  oxidation: string[];
  shells: number[];
  /** grid placement col/row 1-based for an 18-column table */
  col: number;
  row: number;
}

const CATEGORY_COLOR: Record<Category, string> = {
  alkali: "#ff8a4c",
  alkaline: "#ffcf5c",
  transition: "#b8c4d9",
  post: "#7fd6c1",
  metalloid: "#b6f24c",
  nonmetal: "#37cdf2",
  halogen: "#7dff8a",
  noble: "#c9a7ff",
  lanthanide: "#ff9ecb",
  actinide: "#ff7a7a",
};

export const CATEGORY_LABEL: Record<Category, string> = {
  alkali: "Alkali metal",
  alkaline: "Alkaline earth metal",
  transition: "Transition metal",
  post: "Post-transition metal",
  metalloid: "Metalloid",
  nonmetal: "Reactive nonmetal",
  halogen: "Halogen",
  noble: "Noble gas",
  lanthanide: "Lanthanide",
  actinide: "Actinide",
};

function parseShells(s: string): number[] {
  return s.split(",").map((x) => parseInt(x, 10));
}

function place(e: { z: number; group: number; period: number; category: Category }) {
  if (e.category === "lanthanide") return { col: e.z - 57 + 4, row: 9 };
  if (e.category === "actinide") return { col: e.z - 89 + 4, row: 10 };
  return { col: e.group, row: e.period };
}

export const ELEMENTS: Element[] = RAW.trim()
  .split("\n")
  .map((line) => {
    const f = line.split("|");
    const base = {
      symbol: f[0],
      name: f[1],
      z: parseInt(f[2], 10),
      mass: f[3] === "—" ? null : parseFloat(f[3]),
      group: parseInt(f[4], 10),
      period: parseInt(f[5], 10),
      category: f[6] as Category,
      en: f[7] === "—" ? null : parseFloat(f[7]),
      radius: f[8] === "—" ? null : parseInt(f[8], 10),
      ie1: f[9] === "—" ? null : parseInt(f[9], 10),
      config: f[10],
      oxidation: f[11].split(","),
      shells: parseShells(f[12]),
    };
    const pos = place(base);
    return { ...base, col: pos.col, row: pos.row };
  });

export const BY_SYMBOL: Record<string, Element> = Object.fromEntries(
  ELEMENTS.map((e) => [e.symbol, e]),
) as Record<string, Element>;

export function colorFor(cat: Category): string {
  return CATEGORY_COLOR[cat];
}

/* ── CPK model colours (Appendix-style, used everywhere in the sims) ─────── */
export const CPK: Record<string, string> = {
  H: "#e8eef7",
  C: "#3ddbd9",
  N: "#4d8dff",
  O: "#ff6b5a",
  F: "#7dff8a",
  Cl: "#7dff8a",
  Br: "#c9803c",
  I: "#c9a7ff",
  S: "#ffc93c",
  P: "#ff9f43",
  Na: "#b8c4d9",
  K: "#b8c4d9",
  Mg: "#b8c4d9",
  Ca: "#b8c4d9",
  Fe: "#e0913f",
  Cu: "#d98a5a",
  Zn: "#9fb3c8",
  Ag: "#dfe6ef",
  Au: "#ffcf5c",
  Al: "#c6ced9",
  Si: "#9fb3c8",
  He: "#c9a7ff",
  Ne: "#c9a7ff",
  Ar: "#c9a7ff",
  default: "#b8c4d9",
};

export function cpk(sym: string): string {
  return CPK[sym] ?? CPK.default;
}
