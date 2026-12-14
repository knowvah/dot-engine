// SPDX-License-Identifier: EPL-2.0
// Planning prototype: fma(a, b, c) with one rounding, equal to arm64 fmadd. Superseded
// by src/common/fma.ts, which is faster and is the reference; kept as a second
// implementation to check that one against (`fma-check.ts <fma-ref> model`).
// Boldo & Melquiond, "Emulation of a FMA and correctly rounded sums: proved
// algorithms using rounding to odd" (IEEE Trans. Computers 57(4), 2008).
const SPLIT = 134217729;
const f64 = new Float64Array(1);
const u64 = new BigUint64Array(f64.buffer);
const i32 = new Int32Array(f64.buffer);
const LOW = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1 ? 0 : 1;
/** Operand and product magnitudes the error-free transforms are exact for. */
const BIG = 2 ** 990, SMALL = 2 ** -900;

/** x + y rounded to odd. */
function addOdd(x: number, y: number): number {
  const s = x + y, bv = s - x, e = (x - (s - bv)) + (y - bv);
  if (e === 0) return s;
  f64[0] = s;
  if ((i32[LOW] & 1) !== 0) return s;
  u64[0] += (e > 0) === (s > 0) ? 1n : -1n;
  return f64[0];
}

function decompose(x: number): [bigint, number] {
  f64[0] = x;
  const bits = u64[0], ex = Number((bits >> 52n) & 0x7ffn), m = bits & 0xfffffffffffffn;
  const v = ex === 0 ? m : m | 0x10000000000000n;
  return [bits >> 63n ? -v : v, (ex === 0 ? 1 : ex) - 1075];
}

/** Exact integer fallback for operands the fast path cannot take. */
function fmaExact(a: number, b: number, c: number): number {
  const [ma, ea] = decompose(a), [mb, eb] = decompose(b), [mc, ec] = decompose(c);
  const ep = ea + eb, e = Math.min(ep, ec);
  const n = ((ma * mb) << BigInt(ep - e)) + (mc << BigInt(ec - e));
  if (n === 0n) return 0;
  const neg = n < 0n; let m = neg ? -n : n;
  const len = m.toString(2).length;
  const q = Math.max(len - 53, -1074 - e); /* bits below the result's last place */
  let x = e;
  if (q > 0) {
    const Q = BigInt(q), r = m & ((1n << Q) - 1n), h = 1n << (Q - 1n);
    m >>= Q; x += q;
    if (r > h || (r === h && (m & 1n) === 1n)) m += 1n;
  }
  let v = Number(m); /* at most 2^53: exact; scale in steps that stay exact */
  while (x > 1000) { v *= 2 ** 1000; x -= 1000; }
  while (x < -1000) { const s = Math.min(1000, -x - 0); v *= 2 ** -Math.min(s, 50); x += Math.min(s, 50); }
  v *= 2 ** x;
  return neg ? -v : v;
}

export function fma(a: number, b: number, c: number): number {
  const p = a * b;
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
    return Number.isFinite(a) && Number.isFinite(b) ? c : p + c;
  }
  if (a === 0 || b === 0) return p + c;
  const ap = Math.abs(p), ac = Math.abs(c);
  if (!(ap < BIG && ap > SMALL && ac < BIG && Math.abs(a) < BIG && Math.abs(b) < BIG)) return fmaExact(a, b, c);
  if (c === 0) return p;
  if (ac < SMALL) return fmaExact(a, b, c);
  const at = SPLIT * a, ahi = at - (at - a), alo = a - ahi;
  const bt = SPLIT * b, bhi = bt - (bt - b), blo = b - bhi;
  const ul = ((ahi * bhi - p) + ahi * blo + alo * bhi) + alo * blo;
  const th = c + ul, b1 = th - c, tl = (c - (th - b1)) + (ul - b1);
  const vh = p + th, b2 = vh - p, vl = (p - (vh - b2)) + (th - b2);
  return vh + addOdd(tl, vl);
}
