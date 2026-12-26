/**
 * Deterministic seeded RNG (mulberry32) used by the procedural problem
 * generator so that every "variant" of a problem is reproducible from a seed.
 */
export class RNG {
  private state: number;

  constructor(seed = 0x5eed1234) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** inclusive integer range */
  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  /** continuous range */
  float(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }

  /** random float snapped to `step` inside [min,max] */
  stepped(min: number, max: number, step: number): number {
    const n = Math.round((max - min) / step);
    return min + this.int(0, n) * step;
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }

  shuffled<T>(items: readonly T[]): T[] {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  chance(p: number): boolean {
    return this.next() < p;
  }

  fork(salt: number): RNG {
    return new RNG((this.state ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0);
  }
}

/** round a number to n significant figures */
export function roundSig(value: number, n: number): number {
  if (!isFinite(value) || value === 0 || n <= 0) return value;
  const d = Math.ceil(Math.log10(Math.abs(value)));
  const power = n - d;
  const magnitude = Math.pow(10, power);
  const shifted = Math.round(value * magnitude);
  return shifted / magnitude;
}

/** count sig figs implied by a rounded number when printed in fixed form */
export function fmt(value: number, sigFigs = 3): string {
  if (!isFinite(value)) return "∞";
  if (value === 0) return "0";
  const rounded = roundSig(value, sigFigs);
  const exp = Math.floor(Math.log10(Math.abs(rounded)));
  if (exp >= 6 || exp <= -4) {
    return rounded.toExponential(Math.max(0, sigFigs - 1));
  }
  const decimals = Math.max(0, sigFigs - 1 - exp);
  return rounded.toFixed(decimals);
}

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
