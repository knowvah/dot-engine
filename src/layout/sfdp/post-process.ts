// SPDX-License-Identifier: EPL-2.0

/**
 * sfdp's `smoothing` attribute: a second pass over the finished layout, before it is
 * rotated and overlaps are removed.
 * @see lib/sfdpgen/post_process.c
 */

import { armPow } from '../../common/arm-pow.js';
import { fma } from '../../common/fma.js';
import { callTri, callTri2 } from '../neato/call-tri.js';
import {
  type SpMatrix, smAdd, smCopy, smNew, FORMAT_CSR, MATRIX_TYPE_REAL,
} from './sparse-matrix.js';
import {
  type SpringElectricalControl, distance, distanceCropped, springElectricalSpringEmbedding,
  SMOOTHING_RNG, SMOOTHING_SPRING, SMOOTHING_STRESS_MAJORIZATION_AVG_DIST,
  SMOOTHING_STRESS_MAJORIZATION_GRAPH_DIST, SMOOTHING_STRESS_MAJORIZATION_POWER_DIST,
  SMOOTHING_TRIANGLE,
} from './spring-electrical.js';
import { stressMajorizationSmooth, type StressMajorizationSmoother } from './stress-smoother.js';

/** Steps of stress majorization for every scheme that uses it. */
const MAXIT_SMOOTH = 50;
/** Penalty for leaving the starting place. @see post_process.c:post_process_smoothing */
const LAMBDA0 = 0.05;

// ---------------------------------------------------------------------------
// Ideal distances
// ---------------------------------------------------------------------------

/** Sets `d[j]` for row `i` to |N[i] ∪ N[k]| - |N[i] ∩ N[k]|. */
function neighbourhoodDifference(D: SpMatrix, i: number, mask: number[]): void {
  const { ia, ja } = D;
  const degree = (node: number): number => ia[node + 1]! - ia[node]!;
  mask[i] = i;
  for (let j = ia[i]!; j < ia[i + 1]!; j++) {
    if (i !== ja[j]) mask[ja[j]!] = i;
  }
  for (let j = ia[i]!; j < ia[i + 1]!; j++) {
    const k = ja[j]!;
    if (i === k) continue;
    let len = degree(i) + degree(k);
    for (let l = ia[k]!; l < ia[k + 1]!; l++) {
      if (mask[ja[l]!] === i) len--;
    }
    D.a![j] = len;
  }
}

/**
 * The ideal length of each edge: the size of the difference of its ends' neighbourhoods,
 * scaled so that the average is that of the current lengths.
 * @see lib/sfdpgen/post_process.c:ideal_distance_matrix
 */
function idealDistanceMatrix(A: SpMatrix, dim: number, x: number[]): SpMatrix {
  const D = smCopy(A);
  const { ia, ja, m } = D;
  const d = D.a!;
  const mask = new Array<number>(m).fill(-1);
  for (let i = 0; i < m; i++) neighbourhoodDifference(D, i, mask);

  let sum = 0;
  let sumd = 0;
  let nz = 0;
  for (let i = 0; i < m; i++) {
    for (let j = ia[i]!; j < ia[i + 1]!; j++) {
      if (i === ja[j]) continue;
      nz++;
      sum += distance(x, dim, i, ja[j]!);
      sumd += d[j]!;
    }
  }
  sum /= nz;
  sumd /= nz;
  sum = sum / sumd;

  for (let i = 0; i < m; i++) {
    for (let j = ia[i]!; j < ia[i + 1]!; j++) {
      if (i !== ja[j]) d[j] = sum * d[j]!;
    }
  }
  return D;
}

/** Each node's average distance to its neighbours. */
function averageDistances(A: SpMatrix, dim: number, x: number[]): number[] {
  const { ia, ja } = A;
  return Array.from({ length: A.m }, (_, i) => {
    let sum = 0;
    let nz = 0;
    for (let j = ia[i]!; j < ia[i + 1]!; j++) {
      if (i === ja[j]) continue;
      sum += distance(x, dim, i, ja[j]!);
      nz++;
    }
    return sum / nz;
  });
}

// ---------------------------------------------------------------------------
// Nodes one or two edges away
// ---------------------------------------------------------------------------

/**
 * Calls `one(k, j)` for each neighbour `k` of `i`, then `two(q, k, j, l)` for each other
 * node `q` next to one, once each. `j` and `l` are the places of the edges in `A`.
 */
function forEachNear(
  A: SpMatrix, i: number, mask: number[],
  one: (k: number, j: number) => void,
  two: (q: number, k: number, j: number, l: number) => void,
): void {
  const { ia, ja } = A;
  mask[i] = i;
  for (let j = ia[i]!; j < ia[i + 1]!; j++) {
    const k = ja[j]!;
    if (mask[k] === i) continue;
    mask[k] = i;
    one(k, j);
  }
  for (let j = ia[i]!; j < ia[i + 1]!; j++) {
    const k = ja[j]!;
    for (let l = ia[k]!; l < ia[k + 1]!; l++) {
      const q = ja[l]!;
      if (mask[q] === i) continue;
      mask[q] = i;
      two(q, k, j, l);
    }
  }
}

// ---------------------------------------------------------------------------
// Stress majorization on neighbours up to two edges away
// ---------------------------------------------------------------------------

/** The ideal distances of one `ideal_dist_scheme`. */
interface IdealDistance {
  one(i: number, k: number): number;
  two(i: number, k: number, q: number): number;
}

/** @see lib/sfdpgen/post_process.h: enum IDEAL_* */
function idealDistance(smoothing: number, A: SpMatrix, dim: number, x: number[]): IdealDistance {
  if (smoothing === SMOOTHING_STRESS_MAJORIZATION_GRAPH_DIST) {
    return { one: () => 1, two: () => 2 };
  }
  if (smoothing === SMOOTHING_STRESS_MAJORIZATION_POWER_DIST) {
    const power = (i: number, q: number): number => armPow(distanceCropped(x, dim, i, q), 0.4);
    return { one: power, two: (i, _, q) => power(i, q) };
  }
  const avg = averageDistances(A, dim, x);
  return {
    one: (i, k) => (avg[i]! + avg[k]!) * 0.5,
    two: (i, k, q) => (avg[i]! + 2 * avg[k]! + avg[q]!) * 0.5,
  };
}

/**
 * C also builds the ideal distance matrix here, and does not use it.
 * @see lib/sfdpgen/post_process.c:StressMajorizationSmoother2_new
 */
function stressMajorizationSmoother2New(
  A: SpMatrix, dim: number, lambda0: number, x: number[], ideal: IdealDistance,
): StressMajorizationSmoother {
  const m = A.m;
  const Lw = smNew(m, m, MATRIX_TYPE_REAL, FORMAT_CSR);
  const Lwd = smNew(m, m, MATRIX_TYPE_REAL, FORMAT_CSR);
  const [w, d] = [Lw.a!, Lwd.a!];
  const lambda = new Array<number>(m).fill(lambda0);
  const mask = new Array<number>(m).fill(-1);
  let [stop, sbot, nz, diagD, diagW] = [0, 0, 0, 0, 0];

  const put = (column: number, weight: number, weighted: number): void => {
    Lw.ja[nz] = Lwd.ja[nz] = column;
    w[nz] = weight;
    d[nz++] = weighted;
  };
  const add = (column: number, dist: number, current: number): void => {
    const weight = -1 / (dist * dist);
    const weighted = weight * dist;
    diagW += weight;
    stop = fma(weighted, current, stop);
    sbot = fma(weighted, dist, sbot);
    diagD += weighted;
    put(column, weight, weighted);
  };

  Lw.ia[0] = Lwd.ia[0] = 0;
  for (let i = 0; i < m; i++) {
    diagD = diagW = 0;
    forEachNear(A, i, mask,
      (k) => add(k, ideal.one(i, k), distance(x, dim, i, k)),
      // The current distance is that from `k`, not from `i`, as in C.
      (q, k) => add(q, ideal.two(i, k, q), distance(x, dim, q, k)));
    lambda[i]! *= -diagW;
    put(i, -diagW + lambda[i]!, -diagD);
    Lw.ia[i + 1] = Lwd.ia[i + 1] = nz;
  }
  const s = stop / sbot;
  for (let i = 0; i < nz; i++) d[i]! *= s;
  Lw.nz = Lwd.nz = nz;
  return { Lw, Lwd, lambda, tolCg: 0.01, maxitCg: Math.floor(Math.sqrt(m)) };
}

// ---------------------------------------------------------------------------
// Stress majorization on a proximity graph
// ---------------------------------------------------------------------------

/**
 * C also works out average distances here, and does not use them.
 * `A` has more than two nodes: the only caller checks.
 * @see lib/sfdpgen/post_process.c:TriangleSmoother_new
 */
function triangleSmootherNew(
  A: SpMatrix, dim: number, x: number[], useTriangularization: boolean,
): StressMajorizationSmoother {
  const m = A.m;
  const lambda = new Array<number>(m).fill(0);
  const Lw = smAdd(A, useTriangularization ? callTri(m, x) : callTri2(m, dim, x));
  const Lwd = smCopy(Lw);
  const { ia: iw, ja: jw } = Lw;
  const [w, d] = [Lw.a!, Lwd.a!];
  let stop = 0;
  let sbot = 0;

  for (let i = 0; i < m; i++) {
    let diagD = 0;
    let diagW = 0;
    let jdiag = -1;
    for (let j = iw[i]!; j < iw[i + 1]!; j++) {
      const k = jw[j]!;
      if (k === i) {
        jdiag = j;
        continue;
      }
      const dist = armPow(distanceCropped(x, dim, i, k), 0.6);
      // Positive, unlike the other smoothers' weights, as in C.
      w[j] = 1 / (dist * dist);
      diagW += w[j]!;
      d[j] = w[j]! * dist;
      stop = fma(d[j]!, distance(x, dim, i, k), stop);
      sbot = fma(d[j]!, dist, sbot);
      diagD += d[j]!;
    }
    lambda[i]! *= -diagW;
    w[jdiag] = -diagW + lambda[i]!;
    d[jdiag] = -diagD;
  }

  const s = stop / sbot;
  for (let i = 0; i < iw[m]!; i++) d[i]! *= s;
  return { Lw, Lwd, lambda, tolCg: 0.01, maxitCg: Math.floor(Math.sqrt(m)) };
}

// ---------------------------------------------------------------------------
// Springs
// ---------------------------------------------------------------------------

/**
 * The ideal lengths of springs to all nodes up to two edges away.
 * @see lib/sfdpgen/post_process.c:SpringSmoother_new
 */
function springLengths(A: SpMatrix, dim: number, x: number[]): SpMatrix {
  const m = A.m;
  const dd = idealDistanceMatrix(A, dim, x).a!;
  const D = smNew(m, m, MATRIX_TYPE_REAL, FORMAT_CSR);
  const mask = new Array<number>(m).fill(-1);
  let nz = 0;
  const add = (column: number, length: number): void => {
    D.ja[nz] = column;
    D.a![nz++] = length;
  };
  D.ia[0] = 0;
  for (let i = 0; i < m; i++) {
    forEachNear(A, i, mask,
      (k, j) => add(k, dd[j]!),
      (q, _, j, l) => add(q, dd[j]! + dd[l]!));
    D.ia[i + 1] = nz;
  }
  D.nz = nz;
  return D;
}

/** @see lib/sfdpgen/post_process.c:SpringSmoother_new, SpringSmoother_smooth */
function springSmooth(
  A: SpMatrix, dim: number, ctrl: SpringElectricalControl, x: number[],
): void {
  const springs = springLengths(A, dim, x);
  springElectricalSpringEmbedding(dim, A, springs, {
    ...ctrl, randomStart: false, multilevels: 1, step: ctrl.step / 2, maxiter: 20,
  }, x);
}

// ---------------------------------------------------------------------------
// post_process_smoothing
// ---------------------------------------------------------------------------

/**
 * Smooths the layout `x` as `ctrl.smoothing` says. `ctrl` itself does not change.
 * @see lib/sfdpgen/post_process.c:post_process_smoothing
 */
export function postProcessSmoothing(
  dim: number, A: SpMatrix, ctrl: SpringElectricalControl, x: number[],
): void {
  switch (ctrl.smoothing) {
    case SMOOTHING_RNG:
    case SMOOTHING_TRIANGLE:
      if (A.m > 2) { // triangles need at least 3 nodes
        const sm = triangleSmootherNew(A, dim, x, ctrl.smoothing === SMOOTHING_TRIANGLE);
        stressMajorizationSmooth(sm, dim, x, MAXIT_SMOOTH);
      }
      break;
    case SMOOTHING_STRESS_MAJORIZATION_GRAPH_DIST:
    case SMOOTHING_STRESS_MAJORIZATION_POWER_DIST:
    case SMOOTHING_STRESS_MAJORIZATION_AVG_DIST: {
      const ideal = idealDistance(ctrl.smoothing, A, dim, x);
      const sm = stressMajorizationSmoother2New(A, dim, LAMBDA0, x, ideal);
      stressMajorizationSmooth(sm, dim, x, MAXIT_SMOOTH);
      break;
    }
    case SMOOTHING_SPRING:
      springSmooth(A, dim, ctrl, x);
      break;
  }
}
