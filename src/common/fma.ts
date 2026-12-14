// SPDX-License-Identifier: EPL-2.0

/**
 * Software fused multiply-add: fma(a, b, c) = round(a·b + c) with a single
 * rounding, bit for bit what the arm64 `fmadd`/`fmsub` instructions return.
 * clang's default `-ffp-contract=on` emits them for every `a * b + c` inside
 * one C expression, so each such site the port reaches goes through here.
 *
 * Boldo & Melquiond, "Emulation of a FMA and correctly rounded sums: proved
 * algorithms using rounding to odd" (IEEE Trans. Computers 57(4), 2008):
 * Dekker's two-product gives a·b = p + ul, Knuth's two-sum folds c in, and the
 * two low parts are added with rounding to odd so that the final, only
 * rounding sees every discarded bit. The error-free transforms need operands
 * away from both ends of the exponent range; `fmaExact` takes the rest.
 *
 * When to call it: only where the oracle fuses. clang fuses the left product of a
 * `+` or `-` if there is one, else the right, and only inside one C expression. A
 * product with a constant power of two is exact, so it stays a plain `*`, and a
 * vectorised sum may leave its main loop unfused (`square-sum.ts`). The rules are
 * in `plans/issue-336-fma-contraction/method.md`, and what each C site does in
 * `harness/ledger/` next to it. Operands may be infinite or NaN: no call site
 * needs a guard.
 *
 * Checked against the hardware with `harness/fma-check.ts` on seeded samples of
 * eight operand classes; `fma.test.ts` pins values and an exact reference.
 */

/** Dekker splitter: 2^27 + 1. */
const SPLIT = 134217729;
/** Magnitudes between which the error-free transforms are exact. */
const BIG = 2 ** 990;
const SMALL = 2 ** -900;
/** An addend above this cannot be moved by a product below SMALL. */
const ABSORBS_SMALL = 2 ** -800;
/** Squares of the product's bounds (2^-500, 2^500) in `fma`'s common case. */
const SMALL_SQUARE = 2 ** -1000;
const BIG_SQUARE = 2 ** 1000;

/** Significand width of a double, and the exponent of its last subnormal bit. */
const PRECISION = 53;
const MIN_EXPONENT = -1074;
/** Biased exponent of a double whose significand is read as an integer. */
const EXPONENT_BIAS = 1075;
const FRACTION_BITS = 52n;
const FRACTION_MASK = (1n << FRACTION_BITS) - 1n;
const EXPONENT_MASK = 0x7ffn;

const f64 = new Float64Array(1);
const u64 = new BigUint64Array(f64.buffer);
const i32 = new Int32Array(f64.buffer);
/** Index of the low word of a double in `i32`. */
const LOW = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1 ? 0 : 1;

/** The even double in `f64` moved one ulp, away from zero when `outward`: odd. */
function makeOdd(outward: boolean): number {
  const low = i32[LOW]!;
  if (!outward && low === 0) i32[1 - LOW]!--;
  i32[LOW] = outward ? low + 1 : low - 1;
  return f64[0]!;
}

/**
 * s * ABOVE and s * BELOW are the neighbours of s, one or two ulps away, so the
 * exact x + y lies between them. When adding either one to `vh` rounds to the same
 * double, adding the exact value does too.
 */
const ABOVE = 1 + 2 ** -52;
const BELOW = 1 - 2 ** -52;

/**
 * vh + (x + y) with one rounding: x + y is rounded to odd when inexact (it ends
 * in a 1 bit), so that the last sum sees every discarded bit. Only a low part
 * that straddles a rounding boundary of `vh` needs that step.
 */
function addLow(vh: number, x: number, y: number): number {
  const s = x + y;
  const bv = s - x;
  const e = (x - (s - bv)) + (y - bv); /* Knuth two-sum: s + e == x + y */
  if (e === 0) return vh + s;
  const r = vh + s * ABOVE;
  if (r === vh + s * BELOW) return r;
  f64[0] = s;
  return vh + ((i32[LOW]! & 1) !== 0 ? s : makeOdd((e > 0) === (s > 0)));
}

/** A finite double as [m, e] with value m·2^e and m a signed integer. */
function decompose(x: number): [bigint, number] {
  f64[0] = x;
  const bits = u64[0]!;
  const biased = Number((bits >> FRACTION_BITS) & EXPONENT_MASK);
  const fraction = bits & FRACTION_MASK;
  const m = biased === 0 ? fraction : fraction | (1n << FRACTION_BITS);
  return [x < 0 ? -m : m, Math.max(biased, 1) - EXPONENT_BIAS];
}

/** m·2^x for 0 <= m <= 2^53 and a result that needs no rounding. */
function scaleExact(m: number, x: number): number {
  /* Two factors: neither 2^x alone nor m·2^half leaves the double range early. */
  const half = Math.trunc(x / 2);
  return m * 2 ** half * 2 ** (x - half);
}

/** m >> q, rounded to nearest, ties to even. */
function shiftRoundEven(m: bigint, q: bigint): bigint {
  const rest = m & ((1n << q) - 1n);
  const half = 1n << (q - 1n);
  const kept = m >> q;
  const up = rest > half || (rest === half && (kept & 1n) === 1n);
  return up ? kept + 1n : kept;
}

/**
 * round(a·b + c) in integers, for finite operands out of the fast path's range.
 * About 1 µs a call against 10 ns for the fast path; `fmaSpecial` answers the
 * frequent extreme cases without it.
 */
function fmaExact(a: number, b: number, c: number): number {
  const [ma, ea] = decompose(a);
  const [mb, eb] = decompose(b);
  const [mc, ec] = decompose(c);
  const e = Math.min(ea + eb, ec);
  const n = ((ma * mb) << BigInt(ea + eb - e)) + (mc << BigInt(ec - e));
  if (n === 0n) return 0;
  const m = n < 0n ? -n : n;
  /* Bits below the last place the result can hold. */
  const drop = Math.max(m.toString(2).length - PRECISION, MIN_EXPONENT - e);
  const v = drop > 0
    ? scaleExact(Number(shiftRoundEven(m, BigInt(drop))), e + drop)
    : scaleExact(Number(m), e);
  return n < 0n ? -v : v;
}

/** The cases the error-free transforms do not cover. */
function fmaSpecial(a: number, b: number, c: number): number {
  const finiteProduct = Number.isFinite(a) && Number.isFinite(b);
  if (!finiteProduct) return a * b + c;
  /* a·b may overflow a double, but fmadd never rounds it on its own. */
  if (!Number.isFinite(c)) return c;
  if (a === 0 || b === 0) return a * b + c;
  const p = a * b;
  /* Nothing to add: `*` has rounded a·b once already. */
  if (c === 0) return p;
  const ac = Math.abs(c);
  if (Math.abs(p) < SMALL && ac > ABSORBS_SMALL) return c;
  /* |a·b| >= 2^1025, so a smaller addend cannot bring it back into range. */
  if (ac < BIG && Math.abs(a * 0.5 * b) === Infinity) return p;
  return fmaExact(a, b, c);
}

/**
 * round(a·b + c) for the operands `fma` cannot settle at once: a low part that
 * may sit on a rounding boundary, and products outside its range.
 */
function fmaCareful(a: number, b: number, c: number): number {
  const p = a * b;
  const ap = Math.abs(p);
  const ac = Math.abs(c);
  /* A NaN or an infinity fails one of these tests too. */
  if (!(ap < BIG && ap > SMALL && ac < BIG && Math.abs(a) < BIG && Math.abs(b) < BIG)) {
    return fmaSpecial(a, b, c);
  }
  if (c === 0) return p;

  /* Dekker two-product: p + ul == a·b exactly */
  const at = SPLIT * a;
  const ahi = at - (at - a);
  const alo = a - ahi;
  const bt = SPLIT * b;
  const bhi = bt - (bt - b);
  const blo = b - bhi;
  const ul = ((ahi * bhi - p) + ahi * blo + alo * bhi) + alo * blo;

  /* Knuth two-sums: th + tl == c + ul, vh + vl == p + th */
  const th = c + ul;
  const b1 = th - c;
  const tl = (c - (th - b1)) + (ul - b1);
  const vh = p + th;
  const b2 = vh - p;
  const vl = (p - (vh - b2)) + (th - b2);
  return addLow(vh, tl, vl);
}

/**
 * round(a·b + c) with one rounding (fmadd).
 *
 * The inner loops of fdp and twopi call this, so the common case is short enough
 * for V8 to inline. a·b = p + e (Dekker) and p + c = s + err (Knuth) exactly, so
 * the exact sum is s + (err + e). `t` is err + e rounded once, so the exact low
 * part lies between t * BELOW and t * ABOVE. When adding either one to `s` gives
 * the same double, so does adding the exact value. An operand too large for the
 * splitter, an infinity or a NaN makes the comparison false.
 */
export function fma(a: number, b: number, c: number): number {
  const p = a * b;
  const at = SPLIT * a;
  const ahi = at - (at - a);
  const alo = a - ahi;
  const bt = SPLIT * b;
  const bhi = bt - (bt - b);
  const blo = b - bhi;
  const e = ((ahi * bhi - p) + ahi * blo + alo * bhi) + alo * blo;

  const s = p + c;
  const bv = s - p;
  const t = ((p - (s - bv)) + (c - bv)) + e;

  const r = s + t * ABOVE;
  const pp = p * p;
  if (r === s + t * BELOW && pp > SMALL_SQUARE && pp < BIG_SQUARE) return r;
  return fmaCareful(a, b, c);
}

/**
 * round(c − a·b) with one rounding (fmsub with negated product,
 * i.e. the arm64 `fmsub d, a, b, c` semantics).
 */
export function fms(a: number, b: number, c: number): number {
  return fma(-a, b, c);
}
