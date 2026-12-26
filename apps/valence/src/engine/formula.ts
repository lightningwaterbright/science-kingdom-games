import { ATOMIC_MASS_TABLE } from "@/data/codex";

/**
 * Formula parser → molar mass (g/mol). Handles nested parentheses, hydrate dots
 * (CuSO₄·5H₂O), charges (SO₄²⁻) and subscript unicode.
 */
const SUB_MAP: Record<string, string> = {
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4",
  "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
};
const SUP_MAP: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
  "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
};

export function normalizeFormula(input: string): string {
  let s = input.trim();
  s = s.replace(/[₀-₉]/g, (c) => SUB_MAP[c] ?? c);
  s = s.replace(/·|\*/g, ".");
  // hydrate: "CuSO4.5H2O" -> CuSO4 + 5 H2O
  if (s.includes(".")) {
    const [head, tailRaw] = s.split(".");
    const m = tailRaw.match(/^(\d+)(.*)$/);
    const mult = m ? parseInt(m[1], 10) : 1;
    const body = m ? m[2] : tailRaw;
    const expanded = expandCounts(body, mult);
    s = head + expanded;
  }
  // drop charge notation like "2-", "+", "²⁻"
  s = s.replace(/[⁺⁻]/g, "").replace(/[+-]\s*$/, "");
  s = s.replace(/(\d+)?[+-]$/, "");
  return s;
}

function expandCounts(formula: string, mult: number): string {
  const counts = parseFormula(formula);
  return Object.entries(counts)
    .map(([el, n]) => `${el}${n * mult}`)
    .join("");
}

export function parseFormula(input: string): Record<string, number> {
  const s = normalizeFormula(input);
  const stack: Record<string, number>[] = [{}];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === "(" || ch === "[") {
      stack.push({});
      i++;
    } else if (ch === ")" || ch === "]") {
      const top = stack.pop() ?? {};
      i++;
      const num = readNumber(s, i);
      i = num.next;
      const mult = num.value ?? 1;
      const target = stack[stack.length - 1];
      for (const [el, n] of Object.entries(top)) target[el] = (target[el] ?? 0) + n * mult;
    } else if (/[A-Z]/.test(ch)) {
      const sym = ch + (/[a-z]/.test(s[i + 1] ?? "") ? s[i + 1] : "");
      i += sym.length;
      const num = readNumber(s, i);
      i = num.next;
      const target = stack[stack.length - 1];
      target[sym] = (target[sym] ?? 0) + (num.value ?? 1);
    } else if (/\d/.test(ch)) {
      // stray leading coefficient like "2H2O" → treat as multiplier for the rest
      const num = readNumber(s, i);
      i = num.next;
      const rest = parseFormula(s.slice(i));
      const target = stack[stack.length - 1];
      for (const [el, n] of Object.entries(rest)) target[el] = (target[el] ?? 0) + n * (num.value ?? 1);
    } else {
      i++;
    }
  }
  return stack[0];
}

function readNumber(s: string, i: number): { value: number | null; next: number } {
  let j = i;
  while (j < s.length && /\d/.test(s[j])) j++;
  if (j === i) return { value: null, next: i };
  return { value: parseInt(s.slice(i, j), 10), next: j };
}

/** Molar mass in g/mol; returns null if an element symbol is unknown. */
export function molarMass(formula: string): number | null {
  const counts = parseFormula(formula);
  let total = 0;
  for (const [el, n] of Object.entries(counts)) {
    const m = ATOMIC_MASS_TABLE[el];
    if (m === undefined) return null;
    total += m * n;
  }
  return Number(total.toFixed(3));
}

/** Human-readable composition breakdown, e.g. H₂O → "2 H + 1 O". */
export function composition(formula: string): string {
  const counts = parseFormula(formula);
  return Object.entries(counts)
    .map(([el, n]) => `${n} ${el}`)
    .join(" + ");
}

/** Percent composition by mass of an element inside a compound. */
export function percentByMass(formula: string, element: string): number | null {
  const mm = molarMass(formula);
  const counts = parseFormula(formula);
  const m = ATOMIC_MASS_TABLE[element];
  if (mm === null || m === undefined) return null;
  return ((counts[element] ?? 0) * m * 100) / mm;
}
