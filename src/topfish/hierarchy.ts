// SPDX-License-Identifier: EPL-2.0

/**
 * The hierarchy of merged nodes, and which of them to show for a focus.
 *
 * C keeps every level in full. Most nodes of a level can be copies of nodes below it, up
 * to 50 times over, so here each distinct item is kept once: a node, or two items merged
 * at some level. An item exists on the levels from `born` to the one below its parent's.
 */

import { coarsenMatch, type Level } from './coarsen.js';
import type { GeomLists } from './lists.js';
import { ddist } from './maxmatch.js';
import type { Random } from './random.js';
import { sortPlace } from './sort-place.js';

/** @see lib/topfish/hierarchy.c:create_hierarchy */
const MIN_NVTXS = 20;
const MAX_LEVEL = 50;

/** Items by number: first the graph's nodes, then merged ones, each after its parts. */
export interface Hierarchy {
  /** Nodes in the graph. */
  readonly n: number;
  readonly nlevels: number;
  /** The level that merged the item; 0 for a node of the graph. */
  readonly born: Uint8Array;
  /** The two parts of a merged item, for item `n + i` at `2 * i`. */
  readonly parts: Int32Array;
  readonly size: Int32Array;
  readonly x: Float32Array;
  readonly y: Float32Array;
  /** The items on the coarsest level, in order. */
  readonly top: Int32Array;
}

/** Collects the items of a hierarchy: at most `2n - 1`, as each merge makes one from two. */
class ItemStore {
  private count: number;
  private readonly born: Uint8Array;
  private readonly parts: Int32Array;
  private readonly size: Int32Array;
  private readonly x: Float32Array;
  private readonly y: Float32Array;

  constructor(private readonly n: number, { size, x, y }: GeomLists) {
    const capacity = Math.max(2 * n - 1, 0);
    this.count = n;
    this.born = new Uint8Array(capacity);
    this.parts = new Int32Array(2 * Math.max(n - 1, 0));
    this.size = new Int32Array(capacity);
    this.x = new Float32Array(capacity);
    this.y = new Float32Array(capacity);
    this.size.set(size);
    this.x.set(x);
    this.y.set(y);
  }

  /** The item made on `level` from `v` and `u`, which is node `cv` there. */
  merge(level: number, v: number, u: number, geom: GeomLists, cv: number): number {
    const item = this.count++;
    this.parts[2 * (item - this.n)] = v;
    this.parts[2 * (item - this.n) + 1] = u;
    this.born[item] = level;
    this.size[item] = geom.size[cv]!;
    this.x[item] = geom.x[cv]!;
    this.y[item] = geom.y[cv]!;
    return item;
  }

  finish(nlevels: number, top: Int32Array): Hierarchy {
    const { n, count } = this;
    return {
      n, nlevels, top, born: this.born.slice(0, count), parts: this.parts.slice(0, 2 * (count - n)),
      size: this.size.slice(0, count), x: this.x.slice(0, count), y: this.y.slice(0, count),
    };
  }
}

/**
 * C goes on to level 50 when no two nodes can be merged any more. All those levels are
 * equal: whether two nodes may merge depends on neither the order nor the random
 * numbers. They show the same picture too, so this stops at the first of them.
 * @see lib/topfish/hierarchy.c:create_hierarchy
 */
export function createHierarchy(finest: Level, dist2Limit: boolean, random: Random): Hierarchy {
  const store = new ItemStore(finest.geom.n, finest.geom);
  /** The item that each node of the current level is. */
  let items = Int32Array.from({ length: finest.geom.n }, (_, i) => i);
  let level = finest;
  let curLevel = 0;
  while (level.geom.n > MIN_NVTXS && curLevel < MAX_LEVEL) {
    const coarse = coarsenMatch(level, dist2Limit, random);
    if (coarse === null) break;
    curLevel++;
    const { cv2v, geom } = coarse;
    const merged = new Int32Array(geom.n);
    for (let cv = 0; cv < geom.n; cv++) {
      const [v, u] = [cv2v[2 * cv]!, cv2v[2 * cv + 1]!];
      merged[cv] = u === -1 ? items[v]! : store.merge(curLevel, items[v]!, items[u]!, geom, cv);
    }
    items = merged;
    level = coarse;
  }
  return store.finish(curLevel + 1, items);
}

/** @see lib/topfish/hierarchy.h:levelparms_t */
export interface LevelParms {
  /** About how many nodes near the focus stay unmerged. */
  fineNodes: number;
  /** How many times more nodes each further level gets. */
  coarsening: number;
}

/** The level each node should be shown at: the farther from the focus, the higher. */
function desiredLevels(hierarchy: Hierarchy, focus: number, parms: LevelParms, active: Uint8Array): void {
  const distances = new Float64Array(hierarchy.n);
  for (let i = 0; i < hierarchy.n; i++) distances[i] = ddist(hierarchy, i, focus);
  let level = 0;
  let groupSize = parms.fineNodes;
  let thresh = groupSize;
  sortPlace(distances).forEach((vtx, i) => {
    if (i > thresh && level < hierarchy.nlevels - 1) {
      level++;
      groupSize = Math.trunc(groupSize * parms.coarsening);
      thresh += groupSize;
    }
    active[vtx] = level;
  });
  active[focus] = 0; // C can merge the focus when more nodes than `fineNodes` lie on it
}

/**
 * The active level of every item. The item is shown if that is at least the level it was
 * made on, and no item that holds it is shown.
 * @see lib/topfish/hierarchy.c:set_active_levels
 */
export function setActiveLevels(hierarchy: Hierarchy, focus: number, parms: LevelParms): Uint8Array {
  const { n, born, parts } = hierarchy;
  const active = new Uint8Array(born.length);
  desiredLevels(hierarchy, focus, parms, active);
  for (let item = n; item < born.length; item++) {
    const [v, u, level] = [parts[2 * (item - n)]!, parts[2 * (item - n) + 1]!, born[item]!];
    if (active[v]! < level || active[u]! < level) {
      // One part must be shown on a lower level, so both are, and do not wait to be merged.
      active[v] = Math.min(active[v]!, level - 1);
      active[u] = Math.min(active[u]!, level - 1);
    }
    active[item] = Math.min(active[v]!, active[u]!);
  }
  return active;
}

/** The items to show, and where each node of the graph went. */
export interface ActiveItems {
  ids: Uint32Array;
  itemOf: Uint32Array;
  /** The first node in each item. @see lib/topfish/hierarchy.c:find_leftmost_descendant */
  representatives: Uint32Array;
}

/**
 * Walks the hierarchy from the top, first parts first.
 * @see lib/topfish/hierarchy.c:extract_active_logical_coords
 */
export function activeItems({ n, born, parts, top }: Hierarchy, active: Uint8Array): ActiveItems {
  const ids: number[] = [];
  const representatives: number[] = [];
  const itemOf = new Uint32Array(n);
  const stack: number[] = [];

  /** Gives every node in `item` the place `place`. */
  const claim = (item: number, place: number): void => {
    const base = stack.length;
    stack.push(item);
    while (stack.length > base) {
      const part = stack.pop()!;
      if (part < n) {
        if (representatives.length === place) representatives.push(part);
        itemOf[part] = place;
      } else {
        stack.push(parts[2 * (part - n) + 1]!, parts[2 * (part - n)]!);
      }
    }
  };

  for (const root of top) {
    stack.push(root);
    while (stack.length > 0) {
      const item = stack.pop()!;
      if (active[item]! >= born[item]!) {
        ids.push(item);
        claim(item, ids.length - 1);
      } else {
        stack.push(parts[2 * (item - n) + 1]!, parts[2 * (item - n)]!);
      }
    }
  }
  return { ids: Uint32Array.from(ids), itemOf, representatives: Uint32Array.from(representatives) };
}
