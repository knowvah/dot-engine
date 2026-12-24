// SPDX-License-Identifier: EPL-2.0

/**
 * Proximity graphs of points as sparse matrices: unit weights, symmetric, with a diagonal.
 * @see lib/neatogen/call_tri.c
 */

import type { SpMatrix } from '../sfdp/sparse-matrix.js';
import {
  smNew, smCoordAddEntry, smFromCoordinateFormat, smSymmetrize,
  MATRIX_TYPE_REAL, FORMAT_COORD,
} from '../sfdp/sparse-matrix.js';
import { triangulatedLists } from '../../topfish/triangulation.js';
import { ugGraph } from '../../topfish/ug-graph.js';
import { delaunayTri } from './delaunay.js';

/** Adds the diagonal to a coordinate matrix and makes it a symmetric CSR one. */
function finishMatrix(A: SpMatrix, n: number): SpMatrix {
  for (let i = 0; i < n; i++) smCoordAddEntry(A, i, i, 1);
  return smSymmetrize(smFromCoordinateFormat(A), false);
}

/**
 * The Delaunay triangulation. As in C, `x` is read two numbers a point, whatever the
 * dimension of the layout.
 * @see lib/neatogen/call_tri.c:call_tri
 */
export function callTri(n: number, x: number[]): SpMatrix {
  const xv = new Array<number>(n);
  const yv = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    xv[i] = x[i * 2]!;
    yv[i] = x[i * 2 + 1]!;
  }

  const edgelist = n > 2 ? delaunayTri(xv, yv, n) : [];

  const A = smNew(n, n, MATRIX_TYPE_REAL, FORMAT_COORD);
  for (let i = 0; i * 2 < edgelist.length; i++) {
    smCoordAddEntry(A, edgelist[i * 2]!, edgelist[i * 2 + 1]!, 1);
  }
  if (n === 2) {
    smCoordAddEntry(A, 0, 1, 1);
  }
  return finishMatrix(A, n);
}

/**
 * The mutual neighbourhood graph, from the first two of `dim` coordinates. Points that
 * are all on one line get no edges.
 * @see lib/neatogen/call_tri.c:call_tri2
 */
export function callTri2(n: number, dim: number, xx: number[]): SpMatrix {
  const x = Float64Array.from({ length: n }, (_, i) => xx[dim * i]!);
  const y = Float64Array.from({ length: n }, (_, i) => xx[dim * i + 1]!);
  const { start, nedges, edges } = ugGraph(x, y, triangulatedLists);
  const A = smNew(n, n, MATRIX_TYPE_REAL, FORMAT_COORD);
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < nedges[i]!; j++) smCoordAddEntry(A, i, edges[start[i]! + j]!, 1);
  }
  return finishMatrix(A, n);
}
