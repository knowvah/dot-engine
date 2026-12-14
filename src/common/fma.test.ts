// SPDX-License-Identifier: EPL-2.0

/**
 * Tests for the software fused multiply-add.
 */

import { describe, it, expect } from 'vitest';
import { fma, fms } from './fma.js';

describe('fma', () => {
  it('matches plain arithmetic when no double rounding occurs', () => {
    expect(fma(2, 3, 4)).toBe(10);
    expect(fma(0.5, 0.5, 0.25)).toBe(0.5);
    expect(fma(-2, 3, 4)).toBe(-2);
  });

  it('keeps the product bits a separate mul+add would lose', () => {
    // a·b = 1 + 2^-26 + 2^-54; c cancels the leading 1 + 2^-26.
    // Plain (a*b + c) rounds a·b to 1 + 2^-26 first and yields 0;
    // a true fma preserves 2^-54.
    const a = 1 + 2 ** -27;
    const c = -(1 + 2 ** -26);
    expect(a * a + c).toBe(0);
    expect(fma(a, a, c)).toBe(2 ** -54);
  });

  it('handles sign and zero correctly', () => {
    expect(fma(0, 5, 3)).toBe(3);
    expect(fma(5, 0, -3)).toBe(-3);
    expect(fma(1, 1, -1)).toBe(0);
  });

  it('fms computes c − a·b with one rounding', () => {
    expect(fms(2, 3, 10)).toBe(4);
    const a = 1 + 2 ** -27;
    expect(fms(a, a, 1 + 2 ** -26)).toBe(-(2 ** -54));
  });
});

/** mulberry32 seeded PRNG in [0, 1). */
function prng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const TRIPLES = 10_000;
const SEED = 84;

/** A finite double as [m, e] with value m * 2^e. */
function dyadic(x: number): [bigint, number] {
  let e = 0;
  while (!Number.isInteger(x)) { x *= 2; e--; }
  return [BigInt(x), e];
}

/** round(a*b + c) through BigInt: `Number(bigint)` rounds once, ties to even. */
function exactFma(a: number, b: number, c: number): number {
  const [ma, ea] = dyadic(a);
  const [mb, eb] = dyadic(b);
  const [mc, ec] = dyadic(c);
  const e = Math.min(ea + eb, ec);
  const n = ((ma * mb) << BigInt(ea + eb - e)) + (mc << BigInt(ec - e));
  return Number(n) * 2 ** e;
}

describe('fma against exact integer arithmetic', () => {
  it('rounds once over 1e4 random and 1e4 half-ulp triples', () => {
    const rnd = prng(SEED);
    const draw = (): number => (rnd() - 0.5) * 2 ** Math.floor(rnd() * 20);
    const near = (exp: number): number => (2 ** 27 + (rnd() < 0.5 ? 1 : -1)) * 2 ** exp;
    const triples: [number, number, number][] = [];
    for (let i = 0; i < TRIPLES; i++) {
      triples.push([draw(), draw(), draw()]);
      const sign = rnd() < 0.5 ? -1 : 1;
      triples.push([near(-27), sign * near(-28), Math.round(rnd() * 2 ** 53)]);
    }
    const wrong = triples.filter(([a, b, c]) => fma(a, b, c) !== exactFma(a, b, c));
    expect(wrong).toEqual([]);
  });
});

/**
 * `fma` answers most calls from a short test and passes the rest on. These sit on
 * the borders of that test: the product near 2^-500 and 2^500, an addend far above
 * it or almost cancelling it, and low parts that decide a tie.
 */
describe('fma where its common case ends', () => {
  const EDGES = 5_000;

  /** The triples where `fma` differs from the exact value. */
  function wrongOf(next: (rnd: () => number) => [number, number, number]): number[][] {
    const rnd = prng(SEED);
    return Array.from({ length: EDGES }, () => next(rnd))
      .filter(([a, b, c]) => !Object.is(fma(a!, b!, c!), exactFma(a!, b!, c!)));
  }
  const around = (rnd: () => number, exp: number): number =>
    (rnd() < 0.5 ? -1 : 1) * (1 + rnd()) * 2 ** (exp + Math.floor(rnd() * 5) - 2);

  it('a product near 2^-500', () => {
    expect(wrongOf((rnd) => [around(rnd, -250), around(rnd, -250), around(rnd, -500)])).toEqual([]);
  });
  it('a product near 2^500', () => {
    expect(wrongOf((rnd) => [around(rnd, 250), around(rnd, 250), around(rnd, 500)])).toEqual([]);
  });
  it('an addend that nearly cancels the product', () => {
    expect(wrongOf((rnd) => {
      const a = around(rnd, 5);
      const b = around(rnd, 5);
      return [a, b, -a * b * (1 + (Math.floor(rnd() * 5) - 2) * 2 ** -52)];
    })).toEqual([]);
  });
  it('a product that ends on half an ulp of the addend', () => {
    expect(wrongOf((rnd) => [
      Math.floor(rnd() * 2 ** 27), Math.floor(rnd() * 2 ** 27),
      (rnd() < 0.5 ? -1 : 1) * 2 ** Math.floor(50 + rnd() * 60),
    ])).toEqual([]);
  });
  it('an addend at the top of the range', () => {
    expect(fma(3, 5, Number.MAX_VALUE)).toBe(Number.MAX_VALUE);
    expect(fma(-3, 5, -Number.MAX_VALUE)).toBe(-Number.MAX_VALUE);
  });
});

/* Values printed by arm64 fmadd (plans/issue-336-fma-contraction/harness/fma-ref.c);
 * each one differed while fma was the Dekker/Knuth approximation. */
describe('fma equals arm64 hardware', () => {
  it('on half-ulp ties, where the low parts decide the rounding', () => {
    expect(fma(1.0000000074505806, 0.4999999962747097, 9007199254740991)).toBe(9007199254740991);
    expect(fma(0.9999999925494194, 0.5000000037252903, 7695030085432841)).toBe(7695030085432841);
    expect(fma(0.9999999925494194, -0.5000000037252903, 4984911067849415)).toBe(4984911067849415);
  });
  it('near underflow', () => {
    expect(fma(6.399748175402772e-161, 9.767553503115757e-156, 2.9597705861314e-311))
      .toBe(2.959833096014e-311);
    expect(fma(3.0342072066074455e-161, 4.938764577507035e-156, -6.18664020147e-313))
      .toBe(-6.185141678e-313);
    expect(fma(1.5, -5e-324, 0)).toBe(-1e-323);
  });
  it('on a negative zero sum', () => {
    expect(fma(0, -5, -0)).toBe(-0);
    expect(fma(0, 5, -0)).toBe(0);
    expect(fms(0, 5, -0)).toBe(-0);
    expect(fma(3, 5, -0)).toBe(15);
    expect(fma(-5e-324, 5e-324, -0)).toBe(-0);
  });
  it('near the top of the range, where the splitter overflows', () => {
    expect(fma(1e308, 1, -0)).toBe(1e308);
    expect(fma(0, 1e308, -1)).toBe(-1);
    expect(fma(1e308, 2, -1.5e308)).toBe(5e307);
    expect(fma(1e308, 10, 1)).toBe(Infinity);
    expect(fma(1e308, 2, -2e308)).toBe(-Infinity);
  });
  it('when the exact sum cancels out of the fast path', () => {
    expect(fma(2 ** 1000, 1, -(2 ** 1000))).toBe(0);
  });
});

describe('fma non-finite operands (IEEE fmadd)', () => {
  it('without an addend, or with one the product cannot move', () => {
    const tiny = 1e-200;
    expect(fma(1e-160, 1e-160, 0)).toBe(9.9998886718268301e-321);
    expect(fma(-3, 1.1, -0)).toBe(-3.3000000000000003);
    expect(fma(tiny, tiny, 1)).toBe(1);
    expect(fma(-tiny, tiny, 1)).toBe(1);
    /* below the absorbing range: the exact path, same answer */
    expect(fma(tiny, -tiny, 1e-250)).toBe(1e-250);
  });

  it('past the top of the range', () => {
    expect(fma(1e200, 1e200, 1)).toBe(Infinity);
    expect(fma(-1e200, 1e200, 1e300)).toBe(-Infinity);
    /* a·b alone overflows, but fmadd adds c before it rounds */
    expect(fma(Number.MAX_VALUE, 1.5, -Number.MAX_VALUE)).toBe(8.9884656743115785e307);
  });

  it('propagates infinities', () => {
    expect(fma(Infinity, 2, 1)).toBe(Infinity);
    expect(fma(1, 2, Infinity)).toBe(Infinity);
    expect(fma(1e308, 10, -Infinity)).toBe(-Infinity);
  });
  it('yields NaN for invalid operations and NaN input', () => {
    expect(fma(Infinity, 0, 1)).toBeNaN();
    expect(fma(-Infinity, 2, Infinity)).toBeNaN();
    expect(fma(NaN, 1, 1)).toBeNaN();
  });
});
