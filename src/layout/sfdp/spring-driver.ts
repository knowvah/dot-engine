// SPDX-License-Identifier: EPL-2.0

/**
 * The multilevel spring-electrical driver: coarsest-to-finest
 * embedding with prolongation, principal-axis rotation, and the
 * ntry=0 ("prism0") slice of remove_overlap.
 *
 * Spec read at the 15.0.0 tag.
 *
 * @see lib/sfdpgen/spring_electrical.c:multilevel_spring_electrical_embedding (15.0.0)
 * @see lib/neatogen/overlap.c:remove_overlap (15.0.0)
 */

import { fma } from '../../common/fma.js';
import { cdrand } from '../../common/crand.js';
import {
  type SpMatrix,
  smIsSymmetric,
  smGetRealAdjacencySymmetrized,
  smRemoveDiagonal,
  smMultiplyDense,
  MATRIX_TYPE_REAL,
} from './sparse-matrix.js';
import {
  type Multilevel,
  multilevelNew,
  multilevelGetCoarsest,
  multilevelIsFinest,
} from './multilevel.js';
import {
  type SpringElectricalControl,
  AUTOP,
  QUAD_TREE_NONE,
  QUAD_TREE_FAST,
  QUAD_TREE_HYBRID,
  QUAD_TREE_HYBRID_SIZE,
  springElectricalEmbedding,
} from './spring-electrical.js';
import { springElectricalEmbeddingFast, springElectricalEmbeddingSlow } from './spring-electrical-batch.js';
import {
  attachEdgeLabelCoordinates, type EdgeLabelNodes, isStraightLineScheme, shortingEdgeLabelNodes,
} from './edge-label-nodes.js';
import { postProcessSmoothing } from './post-process.js';
import { removeOverlapPrism } from '../neato/overlap-prism.js';

/**
 * One level, by quadtree scheme.
 * @see lib/sfdpgen/spring_electrical.c:multilevel_spring_electrical_embedding (1140-1148)
 */
function embedLevel(
  dim: number, A: SpMatrix, ctrl: SpringElectricalControl, xc: number[],
): void {
  const { tscheme } = ctrl;
  if (tscheme === QUAD_TREE_NONE) {
    springElectricalEmbeddingSlow(dim, A, ctrl, xc);
  } else if (tscheme === QUAD_TREE_FAST
    || (tscheme === QUAD_TREE_HYBRID && A.m > QUAD_TREE_HYBRID_SIZE)) {
    springElectricalEmbeddingFast(dim, A, ctrl, xc);
  } else {
    springElectricalEmbedding(dim, A, ctrl, xc);
  }
}

// ---------------------------------------------------------------------------
// Multilevel driver helpers
// ---------------------------------------------------------------------------

/** @see lib/sfdpgen/spring_electrical.c:power_law_graph */
export function powerLawGraph(A: SpMatrix): boolean {
  const { ia, ja, m } = A;
  const mask = new Array<number>(m + 1).fill(0);
  let max = 0;
  for (let i = 0; i < m; i++) {
    let deg = 0;
    for (let j = ia[i]!; j < ia[i + 1]!; j++) {
      if (i === ja[j]) continue;
      deg++;
    }
    mask[deg]!++;
    max = Math.max(max, mask[deg]!);
  }
  return mask[1]! > 0.8 * max && mask[1]! > 0.3 * m;
}

/**
 * Width of the vectorised main loop clang emits for pcp_rotate's
 * covariance accumulation once LTO inlines it (dim == 2 constant).
 * @see lib/sfdpgen/spring_electrical.c:pcp_rotate (16.1, 630465f82)
 */
const PCP_COVARIANCE_LANES = 4;

/**
 * The covariance accumulation `y[dim*k+l] += x[i*dim+k]*x[i*dim+l]`, with
 * the native 16.1 build's FMA contraction. 630465f82 made pcp_rotate
 * static, so LTO inlines it into multilevel_spring_electrical_embedding
 * and vectorises this loop 4 points at a time: the main loop multiplies
 * and adds separately (fmul.2d + fadd.2d, two roundings) and only the
 * scalar tail over the last n % 4 points is fused (fmla.2d/fmadd).
 * Accumulation order is the C order in both parts. (The 15.x out-of-line
 * pcp_rotate fused every point.)
 * @see lib/sfdpgen/spring_electrical.c:pcp_rotate
 */
function pcpCovariance(n: number, dim: number, x: number[], y: number[]): void {
  const nUnfused = n - (n % PCP_COVARIANCE_LANES);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < dim; k++) {
      for (let l = 0; l < dim; l++) {
        const a = x[i * dim + k]!;
        const b = x[i * dim + l]!;
        const acc = y[dim * k + l]!;
        y[dim * k + l] = i < nUnfused ? acc + a * b : fma(a, b, acc);
      }
    }
  }
}

/** Both rotations start with this. */
function moveCentreToOrigin(n: number, dim: number, x: number[]): void {
  const center = [0, 0];
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < dim; k++) center[k]! += x[i * dim + k]!;
  }
  for (let i = 0; i < dim; i++) center[i]! /= n;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < dim; k++) x[dim * i + k]! -= center[k]!;
  }
}

/** Both rotations end with this. */
function turnToAxis(n: number, dim: number, x: number[], axis: number[]): void {
  for (let i = 0; i < n; i++) {
    const x0 = fma(x[dim * i]!, axis[0]!, x[dim * i + 1]! * axis[1]!);
    const x1 = fma(-x[dim * i]!, axis[1]!, x[dim * i + 1]! * axis[0]!);
    x[dim * i] = x0;
    x[dim * i + 1] = x1;
  }
}

/**
 * Principal-component rotation about the centroid.
 *
 * FMA contraction mirrors the native 16.1 build (objdump of the inlined
 * body): the covariance loop per pcpCovariance; the eigenvector radicand
 * fuses its y0*y0, -2*y0*y3 and y3*y3 terms (4*y1*y1 is rounded first);
 * `1 + axis0*axis0` is fused; each rotated coordinate fuses its first
 * product (x0 = fma(x, a0, y*a1), x1 = fma(-x, a1, y*a0)).
 * @see lib/sfdpgen/spring_electrical.c:pcp_rotate
 */
export function pcpRotate(n: number, dim: number, x: number[]): void {
  const y = [0, 0, 0, 0];
  moveCentreToOrigin(n, dim, x);
  pcpCovariance(n, dim, x, y);
  const axis = [0, 1];
  if (y[1] !== 0) {
    const radicand = fma(y[3]!, y[3]!,
      fma(-2 * y[0]!, y[3]!, fma(y[0]!, y[0]!, 4 * y[1]! * y[1]!)));
    axis[0] = -(-y[0]! + y[3]! - Math.sqrt(radicand)) / (2 * y[1]!);
    axis[1] = 1;
  }
  const dist = Math.sqrt(fma(axis[0]!, axis[0]!, 1));
  axis[0] = axis[0]! / dist;
  axis[1] = axis[1]! / dist;
  turnToAxis(n, dim, x, axis);
}

/** As in C: pi has six digits. */
const RADIANS_PER_DEGREE = 3.14159 / 180;

/** Turns the layout by `rotation` degrees. @see lib/sfdpgen/spring_electrical.c:rotate */
function rotate(n: number, dim: number, x: number[], angle: number): void {
  moveCentreToOrigin(n, dim, x);
  const radians = -angle * RADIANS_PER_DEGREE;
  turnToAxis(n, dim, x, [Math.cos(radians), Math.sin(radians)]);
}

/** Pull each node halfway toward its neighbor average. @see spring_electrical.c:interpolate_coord */
function interpolateCoord(dim: number, A: SpMatrix, x: number[]): void {
  const { ia, ja } = A;
  const alpha = 0.5;
  const y = new Array<number>(dim).fill(0);
  for (let i = 0; i < A.m; i++) {
    for (let k = 0; k < dim; k++) y[k] = 0;
    let nz = 0;
    for (let j = ia[i]!; j < ia[i + 1]!; j++) {
      if (ja[j] === i) continue;
      nz++;
      for (let k = 0; k < dim; k++) {
        y[k]! += x[ja[j]! * dim + k]!;
      }
    }
    if (nz > 0) {
      const beta = (1 - alpha) / nz;
      for (let k = 0; k < dim; k++) {
        // the oracle fuses `alpha * x`, which is exact: alpha is 0.5
        x[i * dim + k] = alpha * x[i * dim + k]! + beta * y[k]!;
      }
    }
  }
}

/**
 * Prolong coarse positions to the finer level, smooth, and jitter the
 * non-representative cluster members.
 * @see lib/sfdpgen/spring_electrical.c:prolongate
 */
function prolongate(
  dim: number, A: SpMatrix, P: SpMatrix, R: SpMatrix,
  xc: number[], y: number[], delta: number,
): void {
  smMultiplyDense(P, xc, y, dim);
  interpolateCoord(dim, A, y);
  const nc = R.m;
  const { ia, ja } = R;
  for (let i = 0; i < nc; i++) {
    for (let j = ia[i]! + 1; j < ia[i + 1]!; j++) {
      for (let k = 0; k < dim; k++) {
        y[ja[j]! * dim + k] = fma(delta, cdrand() - 0.5, y[ja[j]! * dim + k]!);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// multilevel_spring_electrical_embedding
// ---------------------------------------------------------------------------

/**
 * Coarsen, embed coarsest-to-finest with prolongation, rotate to the
 * principal axis, and apply the overlap scaling.
 * @see lib/sfdpgen/spring_electrical.c:multilevel_spring_electrical_embedding
 */
export function multilevelSpringElectricalEmbedding(
  dim: number, A0: SpMatrix, ctrl: SpringElectricalControl,
  labelSizes: number[] | null, x: number[], labels?: EdgeLabelNodes,
): void {
  const ctrl0 = { ...ctrl };
  const n = A0.n;
  if (n <= 0 || dim <= 0) return;

  let A = A0;
  if (!smIsSymmetric(A, false) || A.type !== MATRIX_TYPE_REAL) {
    A = smGetRealAdjacencySymmetrized(A);
  } else {
    A = smRemoveDiagonal(A);
  }

  if (labels !== undefined && labels.nodes.length > 0 && isStraightLineScheme(labels.scheme)) {
    // Lay the graph out with an edge for each label node, then put the label
    // nodes at the average of their neighbours.
    const x2 = new Array<number>(A.m * dim).fill(0);
    multilevelSpringElectricalEmbedding(
      dim, shortingEdgeLabelNodes(A, labels.nodes), ctrl, null, x2);
    attachEdgeLabelCoordinates(dim, A, labels.nodes, x, x2);
    removeOverlapPrism(
      dim, A, x, labelSizes, ctrl.overlap, ctrl.initialScaling, ctrl.doShrinking, labels);
    return;
  }

  const grid0 = multilevelNew(A, ctrl.multilevels);
  let grid: Multilevel | null = multilevelGetCoarsest(grid0);
  let xc: number[] = multilevelIsFinest(grid) ? x : new Array<number>(grid.n * dim).fill(0);

  const plg = powerLawGraph(A);
  if (ctrl.p === AUTOP) {
    ctrl.p = -1;
    if (plg) ctrl.p = -1.8;
  }

  for (;;) {
    embedLevel(dim, grid!.A, ctrl, xc);
    if (multilevelIsFinest(grid!)) break;
    const P = grid!.P!;
    grid = grid!.prev;
    const xf: number[] = multilevelIsFinest(grid!)
      ? x
      : new Array<number>(grid!.n * dim).fill(0);
    prolongate(dim, grid!.A, P, grid!.R!, xc, xf, ctrl.K * 0.001);
    xc = xf;
    ctrl.randomStart = false;
    ctrl.K = ctrl.K * 0.75;
    ctrl.adaptiveCooling = false;
    ctrl.step = 0.1;
  }

  postProcessSmoothing(dim, A, ctrl, x);

  /* rotation has to be done before overlap removal */
  if (dim === 2) pcpRotate(n, dim, x);
  if (ctrl.rotation !== 0) rotate(n, dim, x, ctrl.rotation);

  // remove_overlap: initial scaling, then (ntry>0) the PRISM OverlapSmoother.
  // labelSizes is null unless ctrl.overlap >= 0 (AM_PRISM), so non-prism modes
  // no-op here; the scale/none family runs post-layout via removeOverlapWith.
  removeOverlapPrism(
    dim, A, x, labelSizes, ctrl.overlap, ctrl.initialScaling, ctrl.doShrinking, labels);

  Object.assign(ctrl, ctrl0); // C: *ctrl = ctrl0
}
