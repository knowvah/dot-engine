// SPDX-License-Identifier: EPL-2.0

/**
 * Resistor-circuit current model for node distances, an alternative to
 * shortest paths. `circuitModel` here is circuit.c's `circuit_model` (`GD_dist`
 * from a graph, KK path); `stress-models.ts`'s `circuitModel` is stress.c's
 * (float `Dij` from `vtx_data`, stress path). Both use `solveCircuit`.
 * @see lib/neatogen/circuit.c
 */

import type { Graph } from '../../model/graph.js';
import type { Edge } from '../../model/edge.js';
import { newArray } from './lu.js';
import { matinv } from './matinv.js';

/**
 * Set each diagonal entry of the conductance matrix `Gm` to minus the sum of
 * its row, then invert the leading (nG-1) minor into `GmInv` ("ignore nth
 * node"). 1 on success, 0 when singular (e.g. the graph is disconnected).
 * C's `Verbose` line "Calculating circuit model" is not ported (the port has
 * no Verbose).
 * @see lib/neatogen/circuit.c:solveCircuit
 */
export function solveCircuit(nG: number, Gm: Float64Array[], GmInv: Float64Array[]): 0 | 1 {
  /* set diagonal entries to sum of conductances but ignore nth node */
  for (let i = 0; i < nG; i++) {
    const row = Gm[i]!;
    let sum = 0;
    for (let j = 0; j < nG; j++) {
      if (i !== j) sum += row[j]!;
    }
    row[i] = -sum;
  }
  return matinv(Gm, GmInv, nG - 1);
}

/**
 * The conductances `circuit_model` gives `solveCircuit`, indexed by `ND_id`: the
 * caller numbers the nodes of `g` from 0, as `scan_graph_mode` does. 16.1.3
 * indexed by `AGSEQ`; graphviz#2889 (oracle patch 0012) fixed it.
 * @see lib/neatogen/circuit.c:circuit_model (circuit.c:40, 43-53)
 */
export function circuitConductances(g: Graph, nG: number, lens: ReadonlyMap<Edge, number>): Float64Array[] {
  const Gm = newArray(nG, nG, 0.0);
  /* set non-diagonal entries */
  for (const v of g.nodes.values()) {
    for (const e of [...v.outEdges(g), ...v.inEdges(g)]) { // agfstedge order
      const i = e.tail.info.id!;
      const j = e.head.info.id!;
      if (i === j) continue;
      /* conductance is 1/resistance */
      Gm[i]![j] = Gm[j]![i] = -1.0 / lens.get(e)!; /* negate */
    }
  }
  return Gm;
}

/**
 * Fill `GD_dist` (flat, nG*nG) from the inverted conductance matrix.
 * @see lib/neatogen/circuit.c:circuit_model (circuit.c:57-63)
 */
export function circuitDistances(GmInv: readonly Float64Array[], nG: number, dist: Float64Array): void {
  for (let i = 0; i < nG; i++) {
    for (let j = 0; j < nG; j++) {
      dist[i * nG + j] = GmInv[i]![i]! + GmInv[j]![j]! - 2.0 * GmInv[i]![j]!;
    }
  }
}

/**
 * Overwrite `GD_dist` with resistance distances; true on success, false with
 * `dist` untouched when `solveCircuit` fails (a disconnected graph). kkNeato's
 * guard keeps nG = 1 out (`lu_decompose` with n = 0 is undefined behaviour in C).
 *
 * `dist` and `lens` are parameters, not C's `GD_dist(g)` and `ED_dist(e)`:
 * `kk.ts` holds both per run (`KkState.dist`, `setEdgeLens`), not on the graph.
 * @see lib/neatogen/circuit.c:circuit_model
 */
export function circuitModel(g: Graph, nG: number, dist: Float64Array, lens: ReadonlyMap<Edge, number>): boolean {
  const Gm = circuitConductances(g, nG, lens);
  const GmInv = newArray(nG, nG, 0.0);

  const rv = solveCircuit(nG, Gm, GmInv);

  if (rv) circuitDistances(GmInv, nG, dist);
  return rv === 1;
}
