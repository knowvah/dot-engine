// SPDX-License-Identifier: EPL-2.0
// Compares an fma module and src/common/libm-fminmax.ts with the arm64 hardware.
// Usage: npx tsx <this file> <fma-ref binary> [src|model] [seed]
//   fma-ref: built from fma-ref.c (its header has the command)
//   src (default): src/common/fma.ts; model: fma-model.ts
// The seed is printed, and the same seed gives the same samples. Exit 1 on a mismatch.
import { spawnSync } from 'node:child_process';
import { fma as srcFma } from '../../../src/common/fma.js';
import { fmax, fmin } from '../../../src/common/libm-fminmax.js';
import { fma as modelFma } from './fma-model.js';

type Triple = [a: number, b: number, c: number];

const SAMPLES = 200_000;
const EXAMPLES = 3;
const DEFAULT_SEED = 336;
const MAX_BUFFER = 1e9;

const [binary, moduleName = 'src', seedText = String(DEFAULT_SEED)] = process.argv.slice(2);
if (binary === undefined || !['src', 'model'].includes(moduleName)) {
  console.error('usage: fma-check.ts <fma-ref binary> [src|model] [seed]');
  process.exit(2);
}
const fma = moduleName === 'model' ? modelFma : srcFma;

/** mulberry32 with 53-bit results. */
let state = Number(seedText) >>> 0;
function next32(): number {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (t ^ (t >>> 14)) >>> 0;
}
const rnd = (): number => ((next32() >>> 5) * 2 ** 26 + (next32() >>> 6)) * 2 ** -53;
const pick = (a: readonly number[]): number => a[Math.floor(rnd() * a.length)]!;
/** A full-precision number with a binary exponent in [lo, hi). */
const scaled = (lo: number, hi: number): number =>
  (rnd() - 0.5) * 2 ** Math.floor(lo + rnd() * (hi - lo));

const SPECIAL = [0, -0, 1, -1, Infinity, -Infinity, NaN, 5e-324, -5e-324, 1e308, -1e308, 2];

const CLASSES: Readonly<Record<string, () => Triple>> = {
  uniform: () => [rnd() * 1000 - 500, rnd() * 1000 - 500, rnd() * 1e5 - 5e4],
  cancel: () => {
    const a = rnd() * 100;
    const b = rnd() * 100;
    return [a, b, -a * b * (1 + (rnd() - 0.5) * 2 ** -pick([50, 45, 30, 10]))];
  },
  quarter: () => [Math.round(rnd() * 4000) / 4, Math.round(rnd() * 4000) / 72, Math.round(rnd() * 4000) / 4],
  fewbits: () => [
    Math.round(rnd() * 2 ** 30) * 2 ** -20, Math.round(rnd() * 2 ** 30) * 2 ** -12,
    Math.round(rnd() * 2 ** 53) * 2 ** -40,
  ],
  halfulp: () => [
    (2 ** 27 + pick([1, -1])) * 2 ** -27, (2 ** 27 + pick([1, -1])) * 2 ** -28 * pick([1, -1, 3, -3]),
    Math.round(rnd() * 2 ** 53),
  ],
  huge: () => [rnd() * 1e300, rnd() * 1e5, rnd() * 1e300],
  overflow: () => [scaled(400, 1024), scaled(400, 1024), scaled(800, 1024)],
  tiny: () => [rnd() * 1e-160, rnd() * 1e-155, (rnd() - 0.5) * 1e-310],
  tinyproduct: () => [scaled(-600, -300), scaled(-600, -300), scaled(-1074, -700)],
  tinyaddend: () => {
    /* few bits in the product, so that it is often a tie the addend has to break */
    const c = scaled(-1074, -890);
    return [Math.round(rnd() * 2 ** 27) * 2 ** -400, Math.round(rnd() * 2 ** 27) * 2 ** -pick([0, 400, 500]), c];
  },
  anyscale: () => [scaled(-1074, 1024), scaled(-1074, 1024), scaled(-1074, 1024)],
  special: () => [pick(SPECIAL), pick(SPECIAL), pick(SPECIAL)],
};

/** What the hardware gives for each triple: fma(a, b, c), fmax(a, b), fmin(a, b). */
function hardware(samples: Float64Array): Float64Array {
  const r = spawnSync(binary!, { input: Buffer.from(samples.buffer), maxBuffer: MAX_BUFFER });
  if (r.error !== undefined || r.status !== 0 || r.stdout.length !== samples.byteLength) {
    console.error(`${binary} failed: ${r.error?.message ?? `exit ${r.status}, ${r.stdout?.length} bytes`}`);
    process.exit(2);
  }
  return new Float64Array(new Uint8Array(r.stdout).buffer);
}

/** Compare one class; returns the number of mismatches. */
function check(name: string, sample: () => Triple): number {
  const d = new Float64Array(3 * SAMPLES);
  for (let i = 0; i < SAMPLES; i++) d.set(sample(), 3 * i);
  const want = hardware(d);
  const bad = [0, 0, 0];
  const examples: string[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const [a, b, c] = d.subarray(3 * i, 3 * i + 3) as unknown as Triple;
    [fma(a, b, c), fmax(a, b), fmin(a, b)].forEach((got, k) => {
      const hw = want[3 * i + k]!;
      if (Object.is(got, hw)) return;
      bad[k]!++;
      if (examples.length < EXAMPLES) {
        const show = (x: number): string => (Object.is(x, -0) ? '-0' : String(x));
        examples.push(`${['fma', 'fmax', 'fmin'][k]}(${[a, b, c].map(show).join(', ')}) = ${show(got)}, hardware ${show(hw)}`);
      }
    });
  }
  console.log(`${name}: fma/fmax/fmin mismatches ${bad.join('/')} of ${SAMPLES}`);
  examples.forEach((e) => console.log(`  ${e}`));
  return bad.reduce((x, y) => x + y);
}

console.log(`module ${moduleName}, seed ${Number(seedText) >>> 0}`);
let mismatches = 0;
for (const [name, sample] of Object.entries(CLASSES)) mismatches += check(name, sample);
process.exit(mismatches > 0 ? 1 : 0);
