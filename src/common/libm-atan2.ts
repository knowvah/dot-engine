// SPDX-License-Identifier: EPL-2.0

/**
 * `atan2(y, x)` correctly rounded: the double nearest the exact value.
 *
 * fdp's port placement calls libm `atan2`, and V8's `Math.atan2` returns a
 * different last bit than the reference build's libm (macOS arm64 libSystem)
 * on about 10% of random inputs; fdp's force loop amplifies one ulp in a port
 * angle into a different layout (#142). The ruling on #209 models `atan2` at
 * fdp's port sites only, as the correctly rounded function; the ruling on #370
 * adds dot's `conc_slope` (four calls), whose two-angle mean was one ulp from
 * native's under `concentrate=true`. Every other call site keeps `Math.atan2`.
 * macOS libm is not correctly rounded everywhere either (one ulp off on about
 * 0.34% of random inputs in the planning sample, for example
 * `atan2(3·2^-1074, 2)`), so this model is close to the reference, not equal
 * to it on every input.
 *
 * Method, written here from published algorithms, in BigInt fixed point with
 * `w` fraction bits ("units" are 2^-w):
 * 1. t = min(|y|,|x|) / max(|y|,|x|) in [0, 1], from the operands' integer
 *    significands and exponents, truncated to w bits.
 * 2. atan(t) by the half-angle identity atan t = 2·atan(t / (1 + √(1 + t²)))
 *    until t < 2^-8, then the alternating Taylor series.
 * 3. π by Machin's formula 16·atan(1/5) − 4·atan(1/239); the quadrant is
 *    rebuilt as π/2 − a, π − a or π/2 + a; the sign of y is applied last.
 * 4. Ziv's rounding test (Ziv, "Fast evaluation of elementary mathematical
 *    functions with correctly rounded last bit", ACM TOMS 17(3), 1991): the
 *    value lies within ±E units of the computed R, so if R − E and R + E round
 *    to the same double (once, on the subnormal grid where needed) that double
 *    is the answer; otherwise w grows and the evaluation repeats. atan2 of
 *    non-zero rationals is irrational, never a rounding midpoint, so the loop
 *    ends.
 * Zero, infinite and NaN operands return `Math.atan2`, whose C99 Annex F
 * values equal the reference libm's (exact, or the correctly rounded π/4,
 * π/2, 3π/4, π).
 *
 * @see lib/fdpgen/layout.c:getEdgeList
 * @see lib/fdpgen/tlayout.c:initPositions
 * @see lib/common/splines.c:conc_slope
 * @see docs/known-divergences.md (host libm)
 */

import { InternalError } from '../errors.js';

/** A fixed-point value v·2^-w with |error| at most e units of 2^-w. */
interface Fixed {
  v: bigint;
  e: bigint;
}

/** A positive finite double as m·2^e with an integer significand m. */
interface Parts {
  m: bigint;
  e: number;
}

const SIGNIFICAND_BITS = 53;
const FRACTION_BITS = 52n;
const EXP_BIAS = 1023;
const MIN_SUBNORMAL_EXP = -1074;
/** Bits kept below the result's last bit in the first Ziv pass. */
const GUARD = 64;
/** Bits added to w when the rounding test fails. */
const ZIV_STEP = 64;
/**
 * The largest w tried: the cap of atan2-cr.py, the mpmath reference. The
 * extreme ratio 2^-1074 / DBL_MAX starts at w = 2216; reaching the cap means
 * an error bound below is wrong, so the loop throws instead of hanging.
 */
export const MAX_ZIV_W = 1 << 16;
// Code review: the atanSeries error bound (z < 2^-8, ratio 2^-16) and
// HALVING_ERR assume HALVING_CUTOFF = 8; nothing enforces this. Revisit if
// HALVING_CUTOFF or the halving step changes, and re-derive both bounds.
/** Argument halving stops once t < 2^-HALVING_CUTOFF. */
const HALVING_CUTOFF = 8n;
/**
 * Error, in units, of the halved argument t_k against t_k computed exactly
 * from the input t. One halving step from T (error δ) computes
 * Q = ⌊T²/2^w⌋ (error < 1), S = ⌊√((2^w + Q)·2^w)⌋ (< 1 from the floor,
 * < 1/2 from Q since d√(1+z)/dz ≤ 1/2), so D = 2^w + S is short by < 1.5;
 * T' = ⌊T·2^w/D⌋ adds < 1 from the floor and < 1.5·t/(1+√(1+t²))² ≤ 0.375
 * from D. The step's derivative d/dt [t/(1+√(1+t²))] = ½·cos²θ/cos²(θ/2)
 * (θ = atan t) is at most 1/2 on [0, 1], so δ' ≤ δ/2 + 1.375; from δ₀ < 1
 * (the truncated ratio) every δ stays below 2.75. Taken as 4.
 */
const HALVING_ERR = 4n;

/** The π cache, keyed by w. */
const PI_CACHE = new Map<number, Fixed>();

/** Correctly rounded atan2(y, x); special operands as C99 Annex F. */
export function libmAtan2(y: number, x: number): number {
  if (!Number.isFinite(y) || !Number.isFinite(x) || y === 0 || x === 0) return Math.atan2(y, x);
  const ay = Math.abs(y);
  const ax = Math.abs(x);
  const steep = ay > ax;
  const west = x < 0;
  const r = zivAtan2(steep ? ax : ay, steep ? ay : ax, steep, west);
  return y > 0 ? r : -r;
}

/**
 * The quadrant-rebuilt atan(a/b) (0 < a ≤ b), rounded once to the nearest
 * double; `steep` when |y| > |x|, `west` when x < 0.
 */
function zivAtan2(a: number, b: number, steep: boolean, west: boolean): number {
  const pa = decompose(a);
  const pb = decompose(b);
  let w = initialPrecision(pa, pb, steep || west);
  for (;;) {
    const r = rebuild(atanFixed(ratioFixed(pa, pb, w), w), steep, west, w);
    if (r.v > r.e) {
      const lo = roundFixed(r.v - r.e, w);
      if (lo === roundFixed(r.v + r.e, w)) return lo;
    }
    w += ZIV_STEP;
    checkZivPrecision(w, a, b);
  }
}

/** Throws InternalError once w passes MAX_ZIV_W (an error bound is wrong). */
export function checkZivPrecision(w: number, a: number, b: number): void {
  if (w > MAX_ZIV_W) {
    throw new InternalError(`libmAtan2: rounding test unresolved at ${w} bits for atan(${a}/${b})`);
  }
}

/**
 * The first w: GUARD bits below the result's last bit. A rebuilt result
 * (π/2 ∓ a, π − a) is at least π/4, so its last bit is at least 2^-53. A bare
 * atan(t) is above t/2 (atan t ≥ t·π/4 on [0, 1]), and t > 2^lt with lt from
 * the significands' bit lengths, so its last bit is at least 2^(lt − 54).
 */
function initialPrecision(a: Parts, b: Parts, rebuilt: boolean): number {
  if (rebuilt) return SIGNIFICAND_BITS + GUARD;
  const lt = bitLength(a.m) - bitLength(b.m) - 1 + a.e - b.e;
  return SIGNIFICAND_BITS + GUARD + 1 - lt;
}

/** ⌊(a/b)·2^w⌋: error below one unit. */
function ratioFixed(a: Parts, b: Parts, w: number): bigint {
  const s = w + a.e - b.e;
  return s >= 0 ? (a.m << BigInt(s)) / b.m : a.m / (b.m << BigInt(-s));
}

/**
 * atan(t) for t = t0·2^-w in [0, 1] with t0's error below one unit. After k
 * halvings atan t = 2^k·atan t_k, so the error of atan t_k (HALVING_ERR from
 * the argument, atan' ≤ 1, plus the series' own) is scaled by 2^k.
 */
function atanFixed(t0: bigint, w: number): Fixed {
  const one = 2n ** BigInt(w);
  const cutoff = one / 2n ** HALVING_CUTOFF;
  let t = t0;
  let scale = 1n;
  while (t >= cutoff) {
    t = halve(t, one);
    scale *= 2n;
  }
  const s = atanSeries(t, one);
  return { v: s.v * scale, e: (HALVING_ERR + s.e) * scale };
}

/** t / (1 + √(1 + t²)) in units of 2^-w (one = 2^w); see HALVING_ERR. */
function halve(t: bigint, one: bigint): bigint {
  const root = isqrt((one + (t * t) / one) * one);
  return (t * one) / (one + root);
}

/**
 * z − z³/3 + z⁵/5 − … for z = z0·2^-w < 2^-8, z0 exact. With z2 = ⌊z0²/2^w⌋
 * (error < 1) and p_{n+1} = ⌊p_n·z2/2^w⌋, each power is short of z^(2n+1) by
 * ε_n ≤ ε_{n−1}·2^-16 + 2^-8 + 1 < 1.01 units, so each term ⌊p_n/(2n+1)⌋ is
 * off by < 1.01/3 + 1 < 1.34. The loop stops at the first p = 0, whose true
 * power is < 1.01, bounding the alternating tail by < 1. Over N terms the
 * error is < 1.34·N + 1 ≤ 2(N + 1) units.
 */
function atanSeries(z0: bigint, one: bigint): Fixed {
  const z2 = (z0 * z0) / one;
  let p = z0;
  let sum = z0;
  let n = 0n;
  for (;;) {
    p = (p * z2) / one;
    if (p === 0n) break;
    n++;
    const term = p / (2n * n + 1n);
    sum = n % 2n === 1n ? sum - term : sum + term;
  }
  return { v: sum, e: 2n * (n + 1n) };
}

/**
 * π = 16·atan(1/5) − 4·atan(1/239) at w bits (Machin), the error bounds
 * scaled by the same multipliers.
 */
function piFixed(w: number): Fixed {
  const cached = PI_CACHE.get(w);
  if (cached !== undefined) return cached;
  const one = 2n ** BigInt(w);
  const a5 = atanFixed(one / 5n, w);
  const a239 = atanFixed(one / 239n, w);
  const pi = { v: 16n * a5.v - 4n * a239.v, e: 16n * a5.e + 4n * a239.e };
  PI_CACHE.set(w, pi);
  return pi;
}

/**
 * The quadrant from atan(min/max): a (|y| ≤ |x|, x > 0), π/2 − a (steep,
 * x > 0), π − a (x < 0), π/2 + a (steep, x < 0). ⌊π/2⌋ has error at most
 * π's halved plus one, bounded by π's plus one.
 */
function rebuild(a: Fixed, steep: boolean, west: boolean, w: number): Fixed {
  if (!steep && !west) return a;
  const pi = piFixed(w);
  if (!steep) return { v: pi.v - a.v, e: pi.e + a.e };
  const halfPi = pi.v >> 1n;
  const e = pi.e + 1n + a.e;
  return { v: west ? halfPi + a.v : halfPi - a.v, e };
}

/**
 * n·2^-w (n > 0) as the nearest double, ties to even: 53 bits for a normal
 * result, the subnormal grid 2^-1074 below 2^-1022, zero below 2^-1075.
 */
function roundFixed(n: bigint, w: number): number {
  const top = bitLength(n) - 1 - w;
  const q = Math.max(top - (SIGNIFICAND_BITS - 1), MIN_SUBNORMAL_EXP);
  return Number(shiftRoundHalfEven(n, q + w)) * pow2(q);
}

/**
 * m / 2^shift rounded to nearest, ties to even, for shift > 0. roundFixed's
 * shift is at least GUARD: initialPrecision puts GUARD bits below the
 * result's last bit, and a subnormal result (lt ≤ -1022) starts at w ≥ 1140.
 * Exported for its unit test.
 */
export function shiftRoundHalfEven(m: bigint, shift: number): bigint {
  const s = BigInt(shift);
  const kept = m >> s;
  const rem = m - (kept << s);
  const half = 1n << (s - 1n);
  return rem > half || (rem === half && (kept & 1n) === 1n) ? kept + 1n : kept;
}

/** 2^q as a double, exact for -1074 ≤ q ≤ 1023. */
function pow2(q: number): number {
  const bits =
    q < 1 - EXP_BIAS ? 1n << BigInt(q - MIN_SUBNORMAL_EXP) : BigInt(q + EXP_BIAS) << FRACTION_BITS;
  return new Float64Array(new BigUint64Array([bits]).buffer)[0]!;
}

/** A positive finite double as m·2^e. */
function decompose(d: number): Parts {
  const bits = new BigUint64Array(new Float64Array([d]).buffer)[0]!;
  const biased = Number(bits >> FRACTION_BITS);
  const fraction = bits & ((1n << FRACTION_BITS) - 1n);
  if (biased === 0) return { m: fraction, e: MIN_SUBNORMAL_EXP };
  return { m: fraction | (1n << FRACTION_BITS), e: biased - EXP_BIAS - Number(FRACTION_BITS) };
}

/**
 * ⌊√n⌋ by Newton's iteration from 2^⌈bits/2⌉ ≥ √n, which decreases to it;
 * n ≥ 2^234 from halve, (2^w + t²/2^w)·2^w with w ≥ 117.
 */
function isqrt(n: bigint): bigint {
  let x = 1n << BigInt((bitLength(n) + 1) >> 1);
  for (;;) {
    const next = (x + n / x) >> 1n;
    if (next >= x) return x;
    x = next;
  }
}

/** The number of binary digits of n > 0. */
function bitLength(n: bigint): number {
  return n.toString(2).length;
}
