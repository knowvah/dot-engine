// SPDX-License-Identifier: EPL-2.0

/**
 * Stress majorization on a sparse set of pairs: the step that prism overlap removal and
 * sfdp's `smoothing` share. Only `remove_overlap` sets edge-label constraints.
 * @see lib/sfdpgen/post_process.c
 */

import type { SpMatrix } from './sparse-matrix.js';
import type { LabelConstraints } from './edge-label-nodes.js';
import { smAdd, smCopy, smMultiplyDense } from './sparse-matrix.js';
import { smSolve, vectorProduct } from './sparse-solve.js';
import { distance } from './spring-electrical.js';
import { cdrand } from '../../common/crand.js';
import { fma } from '../../common/fma.js';
import { ALL_FUSED, squareDistance } from '../../common/square-sum.js';

/** @see lib/sfdpgen/post_process.h:StressMajorizationSmoother_struct */
export interface StressMajorizationSmoother {
  /** The weighted Laplacian. */
  Lw: SpMatrix;
  /** Like `Lw`, with each entry times the ideal distance. */
  Lwd: SpMatrix;
  /** Per node, how strongly it is held at its starting place. */
  lambda: number[];
  tolCg: number;
  maxitCg: number;
  /** What `SM_SCHEME_NORMAL_ELABEL` adds; C works it out from the positions in each call. */
  labels?: (x: number[]) => LabelConstraints;
}

/** @see lib/sfdpgen/post_process.c:total_distance */
function totalDistance(m: number, dim: number, x: number[], y: number[]): number {
  let total = 0;
  for (let i = 0; i < m; i++) {
    total += Math.sqrt(squareDistance(y, i * dim, x, i * dim, dim));
  }
  return total;
}

/** Moves the second point of entry `j` a little, so that the two are not at one place. */
function perturb(sm: StressMajorizationSmoother, dim: number, x: number[], j: number): void {
  const dij = sm.Lwd.a![j]! / sm.Lw.a![j]!; // the ideal distance
  for (let k = 0; k < dim; k++) {
    const at = sm.Lwd.ja[j]! * dim + k;
    x[at] = fma(0.0001 * (cdrand() + 0.0001), dij, x[at]!);
  }
}

/** Sets row `i` of `dd` to that of Lwd over the current distances. */
function refreshRow(
  sm: StressMajorizationSmoother, dim: number, x: number[], i: number, dd: number[],
): void {
  const { ia: id, ja: jd } = sm.Lwd;
  const d = sm.Lwd.a!;
  let idiag = -1;
  let diag = 0;
  for (let j = id[i]!; j < id[i + 1]!; j++) {
    if (i === jd[j]) {
      idiag = j;
      continue;
    }
    let dist = distance(x, dim, i, jd[j]!);
    if (d[j] === 0) {
      dd[j] = 0;
    } else {
      if (dist === 0) {
        perturb(sm, dim, x, j);
        dist = distance(x, dim, i, jd[j]!);
      }
      dd[j] = d[j]! / dist;
    }
    diag += dd[j]!;
  }
  dd[idiag] = -diag;
}

/**
 * Up to `maxitSm` steps: refresh Lwdd from the current distances, form the right-hand
 * side, and solve for the new positions. Returns the last relative change.
 * @see lib/sfdpgen/post_process.c:StressMajorizationSmoother_smooth
 */
export function stressMajorizationSmooth(
  sm: StressMajorizationSmoother, dim: number, x: number[], maxitSm: number,
): number {
  const { lambda } = sm;
  const labels = sm.labels?.(x);
  const Lw = labels === undefined ? sm.Lw : smAdd(sm.Lw, labels.Lc);
  const Lwdd = smCopy(sm.Lwd);
  const m = Lw.m;
  let iter = 0;
  let diff = 1;
  const tol = 0.001;

  const x0 = x.slice(0, dim * m);
  const y = new Array<number>(dim * m).fill(0);

  while (iter++ < maxitSm && diff > tol) {
    for (let i = 0; i < m; i++) refreshRow(sm, dim, x, i, Lwdd.a!);

    // solve (Lw+lambda*I) x = Lwdd y + lambda x0
    smMultiplyDense(Lwdd, x, y, dim);

    // Added even where lambda is 0, as in C: it can turn -0 into +0.
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < dim; j++) {
        y[i * dim + j] = fma(lambda[i]!, x0[i * dim + j]!, y[i * dim + j]!);
      }
    }

    if (labels !== undefined) for (let i = 0; i < m * dim; i++) y[i]! += labels.rhs[i]!;

    smSolve(Lw, dim, x, y, sm.tolCg, sm.maxitCg);

    diff = totalDistance(m, dim, x, y) / Math.sqrt(vectorProduct(m * dim, x, x, ALL_FUSED));

    for (let i = 0; i < m * dim; i++) x[i] = y[i]!;
  }
  return diff;
}
