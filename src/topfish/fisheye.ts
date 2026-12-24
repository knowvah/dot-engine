// SPDX-License-Identifier: EPL-2.0

/** The order of calls that Smyrna uses, on numbers alone. */

import { initExGraph } from './coarsen.js';
import { activeItems, createHierarchy, setActiveLevels, type Hierarchy, type LevelParms } from './hierarchy.js';
import { makeGraph } from './lists.js';
import type { Random } from './random.js';
import { rescaleLayoutPolar, type FisheyeSize } from './rescale-layout.js';
import type { Triangulate } from './triangulation.js';
import { ugGraph } from './ug-graph.js';

/** @see cmd/smyrna/hier.c:positionAllItems */
const INTERVAL = 20;

/**
 * What to show for one focus. An item is a node, or several merged ones. The arrays are
 * new for each view, so a worker can transfer them.
 */
export interface FisheyeView {
  /** Names each item. Items with the same nodes have the same id in every view. */
  readonly ids: Uint32Array;
  /** The place of each item: x, then y. */
  readonly positions: Float32Array;
  /** How many nodes are in each item. */
  readonly counts: Uint32Array;
  /** One node of each item. */
  readonly representatives: Uint32Array;
  /** For every node, the place of its item in `ids`. */
  readonly itemOf: Uint32Array;
  /** Pairs of places in `ids`. Each pair is there once, and none joins an item to itself. */
  readonly edges: Uint32Array;
}

/** Where the triangulation and the random numbers come from: tests replay C's. */
export interface Sources {
  triangulate: Triangulate;
  random: Random;
}

/** Checked input. `edges` has no self-loops. */
export interface FisheyeInput {
  x: Float64Array;
  y: Float64Array;
  edges: Uint32Array;
}

/** @see cmd/smyrna/hier.c:makeHier */
export function makeHier({ x, y, edges }: FisheyeInput, dist2Limit: boolean, sources: Sources): Hierarchy {
  const graph = makeGraph(x.length, edges);
  const geom = initExGraph(ugGraph(x, y, sources.triangulate), graph, x, y);
  return createHierarchy({ graph, geom }, dist2Limit, sources.random);
}

/**
 * The lines Smyrna draws: every edge between two items, once.
 * @see cmd/smyrna/topfisheyeview.c:drawtopfishedges
 */
function itemEdges(edges: Uint32Array, itemOf: Uint32Array, count: number): Uint32Array {
  // The other ends of each item's edges, grouped by the item with the lower place.
  const start = new Uint32Array(count + 1);
  const lower = (e: number): number => Math.min(itemOf[edges[e]!]!, itemOf[edges[e + 1]!]!);
  for (let e = 0; e < edges.length; e += 2) start[lower(e) + 1]!++;
  for (let i = 0; i < count; i++) start[i + 1]! += start[i]!;
  const others = new Uint32Array(edges.length / 2);
  const next = start.slice();
  for (let e = 0; e < edges.length; e += 2) {
    others[next[lower(e)]!++] = Math.max(itemOf[edges[e]!]!, itemOf[edges[e + 1]!]!);
  }
  const lastSeen = new Int32Array(count).fill(-1);
  const pairs = new Uint32Array(edges.length);
  let used = 0;
  for (let i = 0; i < count; i++) {
    for (const other of others.subarray(start[i], start[i + 1])) {
      if (other === i || lastSeen[other] === i) continue;
      lastSeen[other] = i;
      pairs[used++] = i;
      pairs[used++] = other;
    }
  }
  return pairs.slice(0, used);
}

export interface FocusParms extends LevelParms {
  distortion: number;
}

/** @see cmd/smyrna/topfisheyeview.c:changetopfishfocus, cmd/smyrna/hier.c:positionAllItems */
export function focusOn(
  hierarchy: Hierarchy, edges: Uint32Array, focus: { node: number; size: FisheyeSize },
  parms: FocusParms, triangulate: Triangulate,
): FisheyeView {
  const active = setActiveLevels(hierarchy, focus.node, parms);
  const { ids, itemOf, representatives } = activeItems(hierarchy, active);
  const coordinates = { x: new Float64Array(ids.length), y: new Float64Array(ids.length) };
  ids.forEach((id, i) => {
    coordinates.x[i] = hierarchy.x[id]!;
    coordinates.y[i] = hierarchy.y[id]!;
  });
  const polar = {
    focusX: hierarchy.x[focus.node]!, focusY: hierarchy.y[focus.node]!,
    interval: INTERVAL, distortion: parms.distortion,
  };
  const { x, y } = rescaleLayoutPolar(coordinates, polar, focus.size, triangulate);
  const positions = new Float32Array(2 * ids.length);
  for (let i = 0; i < ids.length; i++) {
    positions[2 * i] = x[i]!;
    positions[2 * i + 1] = y[i]!;
  }
  const counts = Uint32Array.from(ids, (id) => hierarchy.size[id]!);
  return { ids, positions, counts, representatives, itemOf, edges: itemEdges(edges, itemOf, ids.length) };
}
