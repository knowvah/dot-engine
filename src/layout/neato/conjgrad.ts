// SPDX-License-Identifier: EPL-2.0
import { agerrorf } from '../../common/agerr.js';
import type { VtxData } from './dijkstra.js';
import {
  BLOCK_NONE,
  copyVector,
  innerProduct,
  maxAbs,
  orthog1,
  rightMultWithVector,
  vectorsAddition,
  vectorsScalarMult,
  vectorsSubtraction,
} from './matrix-ops.js';
import { rightMultWithVectorD } from './matrix-ops-dense.js';

/**
 * The double-precision conjugate gradient solvers. `conjugate_gradient_mkernel`
 * (packed float matrices) is in `conjgrad-mkernel.ts`.
 * @see lib/neatogen/conjgrad.c
 */

// ---------------------------------------------------------------------------
// Double-precision solvers (conjugate_gradient, conjugate_gradient_d)
// ---------------------------------------------------------------------------

/**
 * Unfused block widths of the 16.1 arm64 `-O3 -flto=thin` build, which inlines
 * `vectors_inner_product` into `conjugate_gradient` and compiles each of the
 * three call sites differently (disassembly of `libgvplugin_neato_layout`):
 * the initial `r.r` is vectorized in blocks of 4, `p.Ap` in blocks of 8, and
 * the in-loop `r.r` is a plain scalar loop. In a vectorized block the products
 * are rounded before the in-order adds; the scalar loop contracts to fmadd.
 */
const BLOCK_INITIAL_RR = 4;
const BLOCK_P_AP = 8;

/** Working vectors of `conjugate_gradient`. @internal */
interface CgWork {
  r: Float64Array;
  p: Float64Array;
  Ap: Float64Array;
  alphap: Float64Array;
}

/**
 * One CG step after `x += alpha*p`: update residual and direction.
 * Returns the new `r.r`, or null for C's `goto cleanup0` (rv = 1).
 * @see lib/neatogen/conjgrad.c:conjugate_gradient
 */
function cgNextDirection(n: number, w: CgWork, alpha: number, rR: number): number | null {
  vectorsScalarMult(n, w.Ap, alpha, w.Ap);
  vectorsSubtraction(n, w.r, w.Ap, w.r); // fast computation of r, the residual
  const rRNew = innerProduct(n, w.r, w.r, BLOCK_NONE);
  if (rR === 0) {
    agerrorf('conjugate_gradient: unexpected length 0 vector');
    return null;
  }
  const beta = rRNew / rR;
  vectorsScalarMult(n, w.p, beta, w.p);
  vectorsAddition(n, w.r, w.p, w.p);
  return rRNew;
}

/**
 * Residual setup of `conjugate_gradient`: `r = orth_b - A x`, `p = r`; `x` and
 * `b` are orthogonalized against 1.
 * @see lib/neatogen/conjgrad.c:conjugate_gradient
 */
function cgStart(A: VtxData[], x: Float64Array, b: Float64Array, n: number): CgWork {
  const w: CgWork = {
    r: new Float64Array(n), p: new Float64Array(n),
    Ap: new Float64Array(n), alphap: new Float64Array(n),
  };
  const Ax = new Float64Array(n);
  const orthB = Float64Array.from(b.subarray(0, n));
  orthog1(n, orthB);
  orthog1(n, x);
  rightMultWithVector(A, n, x, Ax);
  vectorsSubtraction(n, orthB, Ax, w.r);
  w.p.set(w.r.subarray(0, n));
  return w;
}

/**
 * Solve `A x = b` by conjugate gradients; `x` and `b` are orthogonalized
 * against 1. Returns C's `rv` (1 on the zero-length-residual failure).
 * @see lib/neatogen/conjgrad.c:conjugate_gradient
 */
export function conjugateGradient(
  A: VtxData[],
  x: Float64Array,
  b: Float64Array,
  n: number,
  tol: number,
  maxIterations: number,
): number {
  const w = cgStart(A, x, b, n);
  let rR = innerProduct(n, w.r, w.r, BLOCK_INITIAL_RR);

  for (let i = 0; i < maxIterations && maxAbs(n, w.r) > tol; i++) {
    rightMultWithVector(A, n, w.p, w.Ap);
    const pAp = innerProduct(n, w.p, w.Ap, BLOCK_P_AP);
    if (pAp === 0) break;
    const alpha = rR / pAp;
    vectorsScalarMult(n, w.p, alpha, w.alphap); // derive new x
    vectorsAddition(n, x, w.alphap, x);
    if (i < maxIterations - 1) { // not last iteration
      const next = cgNextDirection(n, w, alpha, rR);
      if (next === null) return 1;
      rR = next;
    }
  }
  return 0;
}

/**
 * Block widths of conjugate_gradient_d's reductions in the 16.1.1 arm64
 * `-O3 -flto=thin` build, where the function is out of line (one copy serves
 * IMDS_given_dim and the subspace loop): the initial `r.r` is blocks of 4,
 * `p.Ap` blocks of 8, the in-loop `r.r` scalar. The rows of `A x` and `A p`
 * are blocks of 8, which is `rightMultWithVectorD`'s own width. Calibrated
 * bit for bit against the oracle's libneatogen.a on 288 random systems
 * (n = 5..40, ortho1 on and off): x after every iteration count, `r.r`, `p.Ap`
 * and `alpha`; no other choice of widths in {1, 4, 8, 16} per site matches
 * (plans/issue-156-neato-double-laplacian/harness/native/calibrate.mts).
 */
const CGD_BLOCK_INITIAL_RR = 4;
const CGD_BLOCK_P_AP = 8;

/** Work vectors of one conjugate_gradient_d call. @internal */
interface CgdState {
  r: Float64Array;
  p: Float64Array;
  Ap: Float64Array;
  alphap: Float64Array;
  rr: number;
}

/**
 * Residual setup: r = orth_b - A x, p = r. `x` is centred when `ortho1`.
 * @see lib/neatogen/conjgrad.c:conjugate_gradient_d
 */
function cgdInit(
  A: readonly Float64Array[], x: Float64Array, b: Float64Array, n: number, ortho1: boolean,
): CgdState {
  const orthB = new Float64Array(n);
  copyVector(n, b, orthB);
  if (ortho1) {
    orthog1(n, orthB);
    orthog1(n, x);
  }
  const Ax = new Float64Array(n);
  rightMultWithVectorD(A, n, n, x, Ax);
  const r = new Float64Array(n);
  vectorsSubtraction(n, orthB, Ax, r);
  const p = new Float64Array(n);
  copyVector(n, r, p);
  return {
    r, p, Ap: new Float64Array(n), alphap: new Float64Array(n),
    rr: innerProduct(n, r, r, CGD_BLOCK_INITIAL_RR),
  };
}

/**
 * Residual and direction update of a non-last iteration; returns C's `rv`
 * (1 after reporting a zero-length residual).
 * @see lib/neatogen/conjgrad.c:conjugate_gradient_d
 */
function cgdUpdate(n: number, alpha: number, st: CgdState): number {
  vectorsScalarMult(n, st.Ap, alpha, st.Ap);
  vectorsSubtraction(n, st.r, st.Ap, st.r); // fast computation of r, the residual
  const rrNew = innerProduct(n, st.r, st.r, BLOCK_NONE);
  if (st.rr === 0) {
    agerrorf('conjugate_gradient: unexpected length 0 vector');
    return 1;
  }
  const beta = rrNew / st.rr;
  st.rr = rrNew;
  vectorsScalarMult(n, st.p, beta, st.p);
  vectorsAddition(n, st.r, st.p, st.p);
  return 0;
}

/** Stopping rule and centring of {@link conjugateGradientD} (C's trailing parameters). */
export interface CgdOptions {
  tol: number;
  maxIterations: number;
  ortho1: boolean;
}

/**
 * Solves A x = b for a dense double** matrix (x, b centred when `ortho1`).
 * Returns 0, or 1 after a zero-length residual (IMDS_given_dim tests `< 0`,
 * the subspace loop tests non-zero, as C does).
 * @see lib/neatogen/conjgrad.c:conjugate_gradient_d
 */
export function conjugateGradientD(
  A: readonly Float64Array[],
  x: Float64Array,
  b: Float64Array,
  n: number,
  opts: CgdOptions,
): number {
  const { tol, maxIterations, ortho1 } = opts;
  const st = cgdInit(A, x, b, n, ortho1);
  for (let i = 0; i < maxIterations && maxAbs(n, st.r) > tol; i++) {
    rightMultWithVectorD(A, n, n, st.p, st.Ap);
    const pAp = innerProduct(n, st.p, st.Ap, CGD_BLOCK_P_AP);
    if (pAp === 0) break;
    const alpha = st.rr / pAp;
    vectorsScalarMult(n, st.p, alpha, st.alphap); // derive new x
    vectorsAddition(n, x, st.alphap, x);
    if (i < maxIterations - 1 && cgdUpdate(n, alpha, st) === 1) return 1; // not last iteration
  }
  return 0;
}
