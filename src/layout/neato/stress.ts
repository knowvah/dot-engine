// SPDX-License-Identifier: EPL-2.0
/**
 * The constants and the option parsing of stress majorization, and `mdsModel`.
 * The solver itself is `stress-kernel.ts`.
 *
 * @see lib/neatogen/stress.c
 * @see lib/neatogen/stress.h
 */

import { agwarningf } from '../../common/agerr.js';
import { lateInt } from '../../common/nodeinit.js';
import type { Graph } from '../../model/graph.js';
import type { VtxData } from './dijkstra.js';
import { computeWeightedApspPacked } from './bfs.js';

// ---------------------------------------------------------------------------
// Public constants — must match stress.h exactly
// ---------------------------------------------------------------------------

/** Inner CG solver tolerance. @see lib/neatogen/stress.h:tolerance_cg */
export const TOLERANCE_CG = 1e-3;

/** Default max outer iterations. @see lib/neatogen/stress.h:DFLT_ITERATIONS */
export const DFLT_ITERATIONS = 200;

/** Outer stress convergence epsilon. @see lib/neatogen/stress.h:DFLT_TOLERANCE */
export const DFLT_TOLERANCE = 1e-4;

/** Smart-init flag in opts bitmask. */
export const OPT_SMART_INIT = 0x4;

/** Exponent flag in opts bitmask (exp=2 when set, exp=1 when clear). */
export const OPT_EXP_FLAG = 0x3;

/** Name of the stress weight-exponent graph attribute. @see lib/neatogen/neatoinit.c:exp_name */
const EXP_NAME = 'stresswt';

/**
 * The `stresswt` exponent, 1 or 2 (default 2).
 * @see lib/neatogen/neatoinit.c:checkExp
 */
export function checkExp(g: Graph): number {
  const exp = lateInt(g.attrs.get(EXP_NAME), 2, 0);
  if (exp === 0 || exp > 2) {
    agwarningf(`${EXP_NAME} attribute value must be 1 or 2 - ignoring`);
    return 2;
  }
  return exp;
}

/** Model: MDS (user-supplied edge lengths). */
export const MODEL_MDS = 1;

/** Model: circuit (effective resistance, falls back to BFS). */
export const MODEL_CIRCUIT = 2;

/** Model: subset (degree-reweighted BFS). */
export const MODEL_SUBSET = 3;

/**
 * Packed shortest paths with the user-supplied edge lengths written over the
 * entries of adjacent nodes; `null` (C `NULL`) when the graph carries no
 * lengths (`graph->ewgts == NULL`, an empty `ewgts` here). C's `delta`
 * accumulator is only printed under `Verbose` and is not ported.
 * @see lib/neatogen/stress.c:mdsModel
 */
export function mdsModel(graph: VtxData[], nG: number): Float32Array | null {
  if (graph[0]!.ewgts.length === 0) return null;
  // first, compute shortest paths to fill in non-edges
  const Dij = computeWeightedApspPacked(graph, nG);
  // then, replace edge entries with user-supplied len
  let shift = 0;
  for (let i = 0; i < nG; i++) {
    shift += i;
    for (let e = 1; e < graph[i]!.nedges; e++) {
      const j = graph[i]!.edges[e]!;
      if (j < i) continue;
      Dij[i * nG + j - shift] = graph[i]!.ewgts[e]!;
    }
  }
  return Dij;
}
