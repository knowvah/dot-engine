// SPDX-License-Identifier: EPL-2.0
/**
 * The sparse kernels of sfdp and PRISM against the linked oracle. The fixture
 * holds what `distance`, `SparseMatrix_multiply*`, `SparseMatrix_solve` and
 * `remove_overlap` of 16.1.3's libgvplugin_neato_layout return for the inputs
 * built here, read with dlopen and printed with %.17g.
 */

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { csrand } from '../../common/crand.js';
import { squareSum } from '../../common/square-sum.js';
import { removeOverlapPrism } from '../neato/overlap-prism.js';
import { MATRIX_TYPE_REAL, smFromCoordinateArrays, smMultiplyDense, type SpMatrix } from './sparse-matrix.js';
import { smMultiply, smMultiply3 } from './sparse-matrix-multiply.js';
import { smSolve } from './sparse-solve.js';
import { distance, distanceCropped } from './spring-electrical.js';
import { quadTreeNewFromPointList } from './quadtree.js';

type Key = 'distance' | 'mulDense' | 'mul' | 'mul3' | 'solve' | 'residual' | 'overlap2' | 'overlap9'
  | 'overlapNan';
const ORACLE = JSON.parse(
  readFileSync(new URL('./__fixtures__/sparse-oracle.json', import.meta.url), 'utf8'),
) as Record<Key, number[]> & { seeds: { matrix: number; overlap: number } };
/** The C program's generator seeds, so that the two sides cannot drift apart. */
const { matrix: MATRIX_SEED, overlap: OVERLAP_SEED } = ORACLE.seeds;

/** The minimal standard generator, as in the C program: values in (0, 1). */
function minstd(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const N = 13;

/** A dense, symmetric, diagonally dominant 13 x 13 matrix. */
function denseMatrix(r: () => number): SpMatrix {
  const w = Array.from({ length: N }, () => new Array<number>(N).fill(0));
  for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) w[i]![j] = w[j]![i] = -r();
  const irn: number[] = [];
  const jcn: number[] = [];
  for (let i = 0; i < N; i++) {
    let s = 0.5;
    for (let j = 0; j < N; j++) if (j !== i) s -= w[i]![j]!;
    w[i]![i] = s;
    for (let j = 0; j < N; j++) { irn.push(i); jcn.push(j); }
  }
  return smFromCoordinateArrays(irn.length, N, N, { irn, jcn, val: w.flat() }, MATRIX_TYPE_REAL);
}

/**
 * Two joined, overlapping nodes in `dim` dimensions; in two they coincide. With more
 * nodes the row order of the proximity graph would be GTS's, which depends on heap
 * addresses (see neato/delaunay.ts), and the sums would follow it.
 */
function runOverlap(dim: number): number[] {
  const m = 2;
  const r = minstd(OVERLAP_SEED);
  const x = Array.from({ length: m * dim }, () => r() * 0.3);
  const sizes = new Array<number>(m * dim).fill(0);
  for (let i = 0; i < m; i++) {
    sizes[i * dim] = 0.2 + r() * 0.5;
    sizes[i * dim + 1] = 0.2 + r() * 0.3;
  }
  if (dim === 2) for (let k = 0; k < dim; k++) x[dim + k] = x[k]!;
  const irn: number[] = [];
  const jcn: number[] = [];
  for (let i = 0; i + 1 < m; i++) { irn.push(i, i + 1); jcn.push(i + 1, i); }
  const A = smFromCoordinateArrays(irn.length, m, m, { irn, jcn, val: irn.map(() => 1) }, MATRIX_TYPE_REAL);
  csrand(1);
  removeOverlapPrism(dim, A, x, sizes, 1000, -4, true);
  return x;
}

describe('the sparse kernels round as the oracle does', () => {
  it('distance: fused up to 7 dimensions, eight rounded products from 8 on', () => {
    const got: number[] = [];
    const sums: number[] = [];
    for (let d = 2; d <= 10; d++) {
      for (let t = 0; t < 3; t++) {
        const r = minstd(d + 10 * t + 1);
        const x = Array.from({ length: 2 * d }, () => r() * 100);
        got.push(distance(x, d, 0, 1));
        sums.push(Math.sqrt(squareSum(x.slice(0, d).map((v, k) => v - x[d + k]!), d)));
      }
    }
    expect(got).toEqual(ORACLE.distance);
    expect(sums).toEqual(ORACLE.distance);
  });

  it('SparseMatrix products', () => {
    const r = minstd(MATRIX_SEED);
    const A = denseMatrix(r);
    const x = Array.from({ length: 2 * N }, () => r() * 100);
    const y = new Array<number>(2 * N).fill(0);
    smMultiplyDense(A, x, y, 2);
    expect(y).toEqual(ORACLE.mulDense);
    expect(smMultiply(A, A).a!.slice(0, N)).toEqual(ORACLE.mul);
    expect(smMultiply3(A, A, A).a!.slice(0, N)).toEqual(ORACLE.mul3);
  });

  it('SparseMatrix_solve: scalar r.r, eight-wide r.z and p.q', () => {
    const r = minstd(MATRIX_SEED);
    const A = denseMatrix(r);
    for (let i = 0; i < 2 * N; i++) r(); // the vector of the product test
    const x0: number[] = [];
    const rhs: number[] = [];
    for (let i = 0; i < 2 * N; i++) { x0.push(r() * 100); rhs.push(r() * 10); }
    const res = smSolve(A, 2, x0, rhs, 0.01, 4);
    expect(rhs).toEqual(ORACLE.solve);
    expect([res]).toEqual(ORACLE.residual);
  });

  it('remove_overlap, with two coincident nodes pushed apart', () => {
    expect(runOverlap(2)).toEqual(ORACLE.overlap2);
  });

  it('remove_overlap in nine dimensions', () => {
    expect(runOverlap(9)).toEqual(ORACLE.overlap9);
  });

  it('NaN operands lose to numbers, as fmin and fmax have it', () => {
    expect(distanceCropped([NaN, 0, 1, 1], 2, 0, 1)).toBe(1e-15);
    const qt = quadTreeNewFromPointList(2, 3, 10, [0, 0, NaN, 1, 4, 2]);
    expect([qt.center, qt.width]).toEqual([[2, 1], 4 * 0.52]);
  });

  it('remove_overlap takes the x stretch alone when a height is NaN', () => {
    const A = smFromCoordinateArrays(2, 2, 2, { irn: [0, 1], jcn: [1, 0], val: [1, 1] }, MATRIX_TYPE_REAL);
    const x = [0, 0, 0.3, 0.4];
    removeOverlapPrism(2, A, x, [0.5, NaN, 0.5, 0.5], 1, 0, false);
    expect(x).toEqual(ORACLE.overlapNan);
  });
});
