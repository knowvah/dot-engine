// SPDX-License-Identifier: EPL-2.0

/**
 * `label_scheme`: nodes named `|edgelabel|...` stand for the label of an edge
 * between their two neighbours, and are kept near the middle of them.
 * @see lib/sfdpgen/spring_electrical.c, lib/sfdpgen/post_process.c:get_edge_label_matrix
 */

import type { Graph } from '../../model/graph.js';
import { smFromCoordinateArrays, MATRIX_TYPE_PATTERN, MATRIX_TYPE_REAL, type SpMatrix } from './sparse-matrix.js';
import { distanceCropped } from './spring-electrical.js';

/** @see lib/neatogen/overlap.h:ELSCHEME_NONE */
export const ELSCHEME_NONE = 0;
export const ELSCHEME_PENALTY = 1;
export const ELSCHEME_PENALTY2 = 2;
export const ELSCHEME_STRAIGHTLINE_PENALTY = 3;
export const ELSCHEME_STRAIGHTLINE_PENALTY2 = 4;

/** @see lib/neatogen/adjust.c:ELS */
const EDGE_LABEL_NODE_PREFIX = '|edgelabel|';

/** The label nodes of a graph, and what to do with them. */
export interface EdgeLabelNodes {
  /** One of the `ELSCHEME` values. */
  scheme: number;
  /** Their ids. */
  nodes: number[];
}

/** Ids of the label nodes; none unless there is a scheme. @see lib/neatogen/adjust.c:getSizes */
export function edgeLabelNodes(g: Graph, scheme: number): EdgeLabelNodes {
  if (scheme === ELSCHEME_NONE) return { scheme, nodes: [] };
  const nodes = [...g.nodes.values()].filter((n) => n.name.startsWith(EDGE_LABEL_NODE_PREFIX));
  return { scheme, nodes: nodes.map((n) => n.info.id!) };
}

/** Whether the layout is made without the label nodes. */
export function isStraightLineScheme(scheme: number): boolean {
  return scheme === ELSCHEME_STRAIGHTLINE_PENALTY || scheme === ELSCHEME_STRAIGHTLINE_PENALTY2;
}

/** New ids for the nodes that are not label nodes, and -1 for those that are. */
function idsWithoutLabels(m: number, labelNodes: number[]): number[] {
  const mask = new Array<number>(m).fill(1);
  for (const i of labelNodes) mask[i] = -1;
  let id = 0;
  return mask.map((kept) => (kept > 0 ? id++ : -1));
}

/** The graph with each label node replaced by an edge. @see lib/sfdpgen/spring_electrical.c:shorting_edge_label_nodes */
export function shortingEdgeLabelNodes(A: SpMatrix, labelNodes: number[]): SpMatrix {
  const { ia, ja, m } = A;
  const mask = idsWithoutLabels(m, labelNodes);
  const irn: number[] = [];
  const jcn: number[] = [];
  const add = (i: number, j: number): void => { irn.push(mask[i]!); jcn.push(mask[j]!); };
  for (let i = 0; i < m; i++) {
    if (mask[i]! < 0) continue;
    for (let j = ia[i]!; j < ia[i + 1]!; j++) {
      const ii = ja[j]!;
      if (mask[ii]! >= 0) {
        add(i, ii);
        continue;
      }
      for (let jj = ia[ii]!; jj < ia[ii + 1]!; jj++) {
        if (ja[jj] !== i && mask[ja[jj]!]! >= 0) add(i, ja[jj]!);
      }
    }
  }
  const size = m - labelNodes.length;
  return smFromCoordinateArrays(irn.length, size, size, { irn, jcn, val: null }, MATRIX_TYPE_PATTERN);
}

/**
 * Takes the positions of the other nodes from `x2`, and puts each label node at
 * the average of its neighbours.
 * @see lib/sfdpgen/spring_electrical.c:attach_edge_label_coordinates
 */
export function attachEdgeLabelCoordinates(
  dim: number, A: SpMatrix, labelNodes: number[], x: number[], x2: number[],
): void {
  const { ia, ja, m } = A;
  idsWithoutLabels(m, labelNodes).forEach((id, i) => {
    if (id < 0) return;
    for (let k = 0; k < dim; k++) x[i * dim + k] = x2[id * dim + k]!;
  });
  for (const ii of labelNodes) {
    const len = ia[ii + 1]! - ia[ii]!;
    for (let k = 0; k < dim; k++) {
      let sum = 0;
      for (let j = ia[ii]!; j < ia[ii + 1]!; j++) sum += x[ja[j]! * dim + k]!;
      x[ii * dim + k] = sum / len;
    }
  }
}

/** What the label nodes add to a step of the smoother. */
export interface LabelConstraints {
  /** Added to the weighted Laplacian. */
  Lc: SpMatrix;
  /** Added to the right-hand side. */
  rhs: number[];
}

/**
 * Pulls each label node towards the average of where its neighbours are now
 * (the `PENALTY2` schemes; the penalty is 1).
 *
 * For the other two C makes a matrix but no right-hand side, and its caller then
 * reads through a null pointer: `sfdp` crashes. See `assertLabelSchemeRuns`.
 * @see lib/sfdpgen/post_process.c:get_edge_label_matrix
 */
export function edgeLabelConstraints(
  A: SpMatrix, labelNodes: number[], dim: number, x: number[],
): LabelConstraints {
  const { ia, ja, m } = A;
  const rhs = new Array<number>(m * dim).fill(0);
  const val: number[] = [];
  for (const ii of labelNodes) {
    // With one neighbour, C reads the first neighbour of the next node here.
    const dist = distanceCropped(x, dim, ja[ia[ii]!]!, ja[ia[ii]! + 1]!);
    val.push(1 / dist);
    for (let l = 0; l < dim; l++) {
      let sum = 0;
      for (let j = ia[ii]!; j < ia[ii + 1]!; j++) sum += x[ja[j]! * dim + l]!;
      rhs[ii * dim + l] = sum * (1 / dist / (ia[ii + 1]! - ia[ii]!));
    }
  }
  const coords = { irn: labelNodes, jcn: labelNodes, val };
  return { Lc: smFromCoordinateArrays(labelNodes.length, m, m, coords, MATRIX_TYPE_REAL), rhs };
}
