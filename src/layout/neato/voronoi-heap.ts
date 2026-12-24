// SPDX-License-Identifier: EPL-2.0

/**
 * The queue of places where two half edges meet, lowest first: a hash on y
 * with a sorted list in each bucket.
 * @see lib/neatogen/heap.c
 */

import type { Point } from '../../model/geom.js';
import type { InfoState, Site } from './adjust-info.js';
import { clamp, heCreate, LE, sqrtNsites, type Halfedge } from './voronoi-hedges.js';

/** @see lib/neatogen/heap.c:pq */
export interface PriorityQueue {
  /** Each bucket is a half edge used only for its `pqNext`. */
  hash: Halfedge[];
  count: number;
  /** No bucket before this one has an element. */
  min: number;
  ymin: number;
  deltay: number;
}

/** @see lib/neatogen/heap.c:PQinitialize */
export function pqInitialize(st: InfoState): PriorityQueue {
  const hash = Array.from({ length: 4 * sqrtNsites(st) }, () => heCreate(null, LE));
  return { hash, count: 0, min: 0, ymin: st.ymin, deltay: st.ymax - st.ymin };
}

/** @see lib/neatogen/heap.c:PQbucket */
function pqBucket(pq: PriorityQueue, he: Halfedge): number {
  const size = pq.hash.length;
  const bucket = clamp(0, ((he.ystar - pq.ymin) / pq.deltay) * size, size - 1);
  if (bucket < pq.min) pq.min = bucket;
  return bucket;
}

/** Whether a comes after b. @see lib/neatogen/heap.c:gt */
function gt(aY: number, aX: number, bY: number, bX: number): boolean {
  if (aY > bY) return true;
  if (aY < bY) return false;
  return aX > bX;
}

/** @see lib/neatogen/heap.c:PQinsert */
export function pqInsert(pq: PriorityQueue, he: Halfedge, v: Site, offset: number): void {
  he.vertex = v;
  he.ystar = v.coord.y + offset;
  let last = pq.hash[pqBucket(pq, he)]!;
  let next = last.pqNext;
  while (next !== null && gt(he.ystar, v.coord.x, next.ystar, next.vertex!.coord.x)) {
    last = next;
    next = last.pqNext;
  }
  he.pqNext = last.pqNext;
  last.pqNext = he;
  pq.count++;
}

/** Does nothing if `he` is not queued. @see lib/neatogen/heap.c:PQdelete */
export function pqDelete(pq: PriorityQueue, he: Halfedge): void {
  if (he.vertex === null) return;
  let last = pq.hash[pqBucket(pq, he)]!;
  while (last.pqNext !== he) last = last.pqNext!;
  last.pqNext = he.pqNext;
  pq.count--;
  he.vertex = null;
}

/** @see lib/neatogen/heap.c:PQempty */
export function pqEmpty(pq: PriorityQueue): boolean {
  return pq.count === 0;
}

/** The place of the first element. The queue must not be empty. @see lib/neatogen/heap.c:PQ_min */
export function pqMin(pq: PriorityQueue): Point {
  while (pq.hash[pq.min]!.pqNext === null) pq.min++;
  const first = pq.hash[pq.min]!.pqNext!;
  return { x: first.vertex!.coord.x, y: first.ystar };
}

/** Remove the first element. Call {@link pqMin} before it. @see lib/neatogen/heap.c:PQextractmin */
export function pqExtractmin(pq: PriorityQueue): Halfedge {
  const bucket = pq.hash[pq.min]!;
  const first = bucket.pqNext!;
  bucket.pqNext = first.pqNext;
  pq.count--;
  return first;
}
