import { roundSig } from "./rng";

/**
 * Significant-figure engine implementing the textbook rules from
 * Chang & Overby Ch.1 (including the log / antilog sig-fig rules).
 */

/** Count significant figures in a numeric string (handles scientific notation). */
export function countSigFigs(input: string): number {
  let s = input.trim().replace(/,/g, "").replace(/\s+/g, "");
  if (!s) return 0;
  // strip units if glued on: "12.5cm" -> "12.5"
  const m = s.match(/^([+-]?[\d.]+(?:[eE][+-]?\d+)?)\s*[a-zA-Z%°/·^0-9-]*$/);
  if (m) s = m[1];
  s = s.replace(/^\+/, "");

  let mantissa = s;
  let exponentPart = "";
  const eIdx = s.search(/[eE]/);
  if (eIdx >= 0) {
    mantissa = s.slice(0, eIdx);
    exponentPart = s.slice(eIdx);
  }
  mantissa = mantissa.replace(/^-/, "");
  const hasDot = mantissa.includes(".");
  const digits = mantissa.replace(".", "");
  if (!digits) return 0;

  let count = 0;
  if (hasDot) {
    // Every digit is significant: leading zeros are not, all others are.
    let started = false;
    for (const ch of digits) {
      if (!started && ch === "0") continue;
      started = true;
      count++;
    }
    // trailing zeros after a decimal point ARE significant
    if (started) {
      for (let i = digits.length - 1; i >= 0; i--) {
        if (digits[i] === "0") count++;
        else break;
      }
      // the loop above double-counted; recompute cleanly instead
      count = 0;
      let seenNonZero = false;
      for (const ch of digits) {
        if (ch !== "0") seenNonZero = true;
        if (seenNonZero) count++;
      }
    }
  } else {
    // No decimal point: trailing zeros are ambiguous -> convention: NOT significant
    let seenNonZero = false;
    for (const ch of digits) {
      if (ch !== "0") seenNonZero = true;
      if (seenNonZero) count++;
    }
    // remove ambiguous trailing zeros (e.g. 4500 -> 2 s.f.)
    let trailing = 0;
    for (let i = digits.length - 1; i >= 0 && digits[i] === "0"; i--) trailing++;
    count -= trailing;
    if (count < 1 && digits.replace(/0/g, "").length === 0) count = 1; // "0"
  }
  void exponentPart;
  return Math.max(count, 0);
}

/** Sig figs of the result of multiplication / division. */
export function mulDivSigFigs(values: number[], asStrings: string[]): number {
  const counts = asStrings.map(countSigFigs);
  return Math.min(...counts.filter((c) => c > 0), Number.MAX_SAFE_INTEGER);
}

/** Sig figs of the result of addition / subtraction (fewest decimal places). */
export function addSubDecimalPlaces(asStrings: string[]): number {
  let minDp = Infinity;
  for (const s of asStrings) {
    const dp = s.includes(".") ? s.split(".")[1].replace(/[^\d]/g, "").length : 0;
    minDp = Math.min(minDp, dp);
  }
  return minDp === Infinity ? 0 : minDp;
}

/**
 * log sig-fig rule: the mantissa (digits right of the decimal) of log x has as
 * many digits as x has significant figures.
 */
export function logSigFigs(x: number, fn: (v: number) => number = Math.log10): string {
  const sf = countSigFigs(String(x));
  const v = fn(x);
  const mantissaDigits = Math.max(1, sf);
  const characteristic = Math.floor(v);
  const mantissa = v - characteristic;
  return (characteristic + Number(mantissa.toFixed(mantissaDigits))).toFixed(mantissaDigits);
}

/** antilog sig-fig rule: digits in mantissa of the exponent -> sig figs of result */
export function antilogSigFigs(exponentString: string): number {
  const s = exponentString.trim();
  const dp = s.includes(".") ? s.split(".")[1].replace(/[^\d]/g, "").length : 0;
  return Math.max(1, dp);
}

export interface NumericCheckOptions {
  /** relative tolerance, e.g. 0.01 = 1% */
  relTol?: number;
  /** absolute tolerance (used when expected is ~0) */
  absTol?: number;
  /** required sig figs when strict mode is on */
  sigFigs?: number;
  strictSigFigs?: boolean;
  /** accept answers expressed as e.g. "2.5e3" or "2500" */
  allowSciNotation?: boolean;
}

export interface NumericCheckResult {
  ok: boolean;
  valueOk: boolean;
  sigOk: boolean;
  parsed: number | null;
  givenSigFigs: number;
  message: string;
}

/** Parse "1.25e-3", "0.00125", "1.25 × 10^-3", "3/4", "-42 kJ". */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim();
  if (!s) return null;
  s = s.replace(/×|✕|\*/g, "e").replace(/10\s*\^?\s*\(?(-?\d+)\)?/g, "$1");
  s = s.replace(/\s+/g, "");
  const frac = s.match(/^([+-]?[\d.]+)\/([+-]?[\d.]+)$/);
  if (frac) {
    const a = parseFloat(frac[1]);
    const b = parseFloat(frac[2]);
    return b === 0 ? null : a / b;
  }
  const num = s.match(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
  if (!num) return null;
  const v = parseFloat(num[0]);
  return isNaN(v) ? null : v;
}

export function checkNumeric(
  raw: string,
  expected: number,
  opts: NumericCheckOptions = {},
): NumericCheckResult {
  const relTol = opts.relTol ?? 0.015;
  const absTol = opts.absTol ?? 1e-9;
  const parsed = parseAnswer(raw);
  if (parsed === null) {
    return {
      ok: false,
      valueOk: false,
      sigOk: false,
      parsed: null,
      givenSigFigs: 0,
      message: "I could not read a number in that answer — try 0.0425 or 4.25e-2.",
    };
  }
  const scale = Math.max(Math.abs(expected), 1e-12);
  const valueOk = Math.abs(parsed - expected) <= Math.max(relTol * scale, absTol);
  const givenSigFigs = countSigFigs(raw.trim());
  let sigOk = true;
  if (opts.strictSigFigs && opts.sigFigs) {
    sigOk = givenSigFigs === opts.sigFigs;
  }
  const ok = valueOk && sigOk;
  let message = "";
  if (!valueOk) {
    const pct = (Math.abs(parsed - expected) / scale) * 100;
    message =
      pct > 60
        ? "That is off by a large factor — check your units and which quantity is limiting."
        : `Close, but ${pct.toFixed(1)}% away. Re-check the arithmetic in your last step.`;
  } else if (!sigOk) {
    message = `Value correct, but Strict Sig-Fig Mode wants ${opts.sigFigs} significant figures — you reported ${givenSigFigs}.`;
  }
  return { ok, valueOk, sigOk, parsed, givenSigFigs, message };
}

/** Format an expected answer for display with the right number of sig figs. */
export function displayAnswer(value: number, sigFigs = 3): string {
  const r = roundSig(value, sigFigs);
  const exp = Math.floor(Math.log10(Math.abs(r) || 1));
  if (exp >= 6 || exp <= -4) return r.toExponential(Math.max(0, sigFigs - 1));
  const dp = Math.max(0, sigFigs - 1 - exp);
  return r.toFixed(dp);
}
