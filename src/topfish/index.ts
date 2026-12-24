// SPDX-License-Identifier: EPL-2.0

/**
 * `@knowvah/dot-engine/topfish`: the topological fisheye of Graphviz's viewer Smyrna.
 * Detail stays around one node, and distant nodes merge. It works on numbers alone and
 * loads neither the parser nor the layouts (ADR-0009).
 *
 * Gansner, Koren and North, "Topological Fisheye Views for Visualizing Large Graphs",
 * IEEE InfoVis 2004.
 * @see lib/topfish, cmd/smyrna/topfisheyeview.c
 */

import { invalidArgType, outOfRange } from '../errors.js';
import { focusOn, makeHier, type FisheyeInput, type FisheyeView } from './fisheye.js';
import { unseededRand } from './random.js';
import type { FisheyeSize } from './rescale-layout.js';
import { delaunayTriangulation } from './triangulation.js';

export type { FisheyeSize, FisheyeView };

/** A graph as numbers. */
export interface FisheyeGraph {
  /** The place of each node: x, then y. */
  readonly positions: Float32Array | Float64Array;
  /** The index of each edge's tail, then of its head. Self-loops are left out. */
  readonly edges: Uint32Array;
}

/** The defaults are those of Smyrna. */
export interface FisheyeOptions {
  /** About how many nodes around the focus stay unmerged. Default 50. */
  readonly fineNodes?: number;
  /** How many times more nodes each coarser level covers than the one before. Default 2.5. */
  readonly coarsening?: number;
  /** How strongly the items are spread out evenly. Default 1. */
  readonly distortion?: number;
  /** Merge only nodes at most two edges apart, not three. Default true. */
  readonly dist2Limit?: boolean;
}

/** A prepared graph. */
export interface Fisheye {
  /**
   * The view around one node, scaled to fill `size` from its corner at 0, 0.
   * @throws TypeError `ERR_INVALID_ARG_TYPE` if an argument has the wrong type
   * @throws RangeError `ERR_OUT_OF_RANGE` if there is no such node, or `size` is not positive
   */
  focus(node: number, size: FisheyeSize): FisheyeView;
}

const DEFAULTS = { fineNodes: 50, coarsening: 2.5, distortion: 1, dist2Limit: true };

/** The largest C `float`: C keeps coordinates in those, and sums them by size. */
const FLT_MAX = 3.4028234663852886e38;

function requireNumber(name: string, value: unknown, range: string, isValid: (value: number) => boolean): void {
  if (typeof value !== 'number') throw invalidArgType(name, 'number', value);
  if (!isValid(value)) throw outOfRange(name, range, value);
}

function requireIndex(name: string, value: unknown, nodes: number): void {
  requireNumber(name, value, `the index of one of ${nodes} nodes`,
    (index) => Number.isInteger(index) && index >= 0 && index < nodes);
}

function requireObject(name: string, value: unknown): void {
  if (typeof value !== 'object' || value === null) throw invalidArgType(name, 'object', value);
}

function checkPositions(positions: unknown): { x: Float64Array; y: Float64Array } {
  if (!(positions instanceof Float32Array || positions instanceof Float64Array)) {
    throw invalidArgType('graph.positions', 'Float32Array or Float64Array', positions);
  }
  if (positions.length % 2 !== 0) throw outOfRange('graph.positions.length', 'even', positions.length);
  const n = positions.length / 2;
  const limit = FLT_MAX / Math.max(n, 1);
  positions.forEach((value: number, i: number) => {
    // NaN fails this too.
    if (!(Math.abs(value) <= limit)) throw outOfRange(`graph.positions[${i}]`, `finite and at most ${limit}`, value);
  });
  return { x: Float64Array.from({ length: n }, (_, i) => positions[2 * i]!),
    y: Float64Array.from({ length: n }, (_, i) => positions[2 * i + 1]!) };
}

/** A copy without self-loops, so that the caller may transfer its own array. */
function checkEdges(edges: unknown, nodes: number): Uint32Array {
  if (!(edges instanceof Uint32Array)) throw invalidArgType('graph.edges', 'Uint32Array', edges);
  if (edges.length % 2 !== 0) throw outOfRange('graph.edges.length', 'even', edges.length);
  const kept = new Uint32Array(edges.length);
  let used = 0;
  for (let e = 0; e < edges.length; e += 2) {
    const [tail, head] = [edges[e]!, edges[e + 1]!];
    if (tail >= nodes) requireIndex(`graph.edges[${e}]`, tail, nodes);
    if (head >= nodes) requireIndex(`graph.edges[${e + 1}]`, head, nodes);
    if (tail === head) continue;
    kept[used++] = tail;
    kept[used++] = head;
  }
  return kept.slice(0, used);
}

function checkOptions(options: FisheyeOptions): typeof DEFAULTS {
  requireObject('options', options);
  const { fineNodes = DEFAULTS.fineNodes, coarsening = DEFAULTS.coarsening,
    distortion = DEFAULTS.distortion, dist2Limit = DEFAULTS.dist2Limit } = options;
  requireNumber('options.fineNodes', fineNodes, 'a positive integer', (value) => Number.isInteger(value) && value > 0);
  requireNumber('options.coarsening', coarsening, 'positive and finite', (value) => value > 0 && value < Infinity);
  requireNumber('options.distortion', distortion, 'finite', Number.isFinite);
  if (typeof dist2Limit !== 'boolean') throw invalidArgType('options.dist2Limit', 'boolean', dist2Limit);
  return { fineNodes, coarsening, distortion, dist2Limit };
}

/**
 * Prepares a graph for {@link Fisheye.focus}. The same input always gives the same views.
 * Changing the arrays afterwards has no effect.
 * @throws TypeError `ERR_INVALID_ARG_TYPE` if an argument has the wrong type
 * @throws RangeError `ERR_OUT_OF_RANGE` for an index without a node, a position that is
 *   not finite or too large for a C `float`, or an option out of its range
 */
export function createFisheye(graph: FisheyeGraph, options: FisheyeOptions = {}): Fisheye {
  requireObject('graph', graph);
  const { x, y } = checkPositions(graph.positions);
  const input: FisheyeInput = { x, y, edges: checkEdges(graph.edges, x.length) };
  const { dist2Limit, ...parms } = checkOptions(options);
  const hierarchy = makeHier(input, dist2Limit, { triangulate: delaunayTriangulation, random: unseededRand() });
  return {
    focus(node, size) {
      requireIndex('node', node, hierarchy.n);
      requireObject('size', size);
      const isPositive = (value: number): boolean => value > 0 && value < Infinity;
      requireNumber('size.width', size.width, 'positive and finite', isPositive);
      requireNumber('size.height', size.height, 'positive and finite', isPositive);
      return focusOn(hierarchy, input.edges, { node, size }, parms, delaunayTriangulation);
    },
  };
}
