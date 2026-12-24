// SPDX-License-Identifier: EPL-2.0

/**
 * The repulsive forces of `quadtree=fast`: cells that are far enough apart act
 * on each other as a whole, and what a cell gets is then shared out among its
 * nodes.
 * @see lib/sparse/QuadTree.c:QuadTree_get_repulsive_force
 */

import { armPow } from '../../common/arm-pow.js';
import { fma } from '../../common/fma.js';
import { pointDistance, type QuadTree } from './quadtree.js';
import { distanceCropped } from './spring-electrical.js';

/** What the pair recursion passes along unchanged. */
export interface Repulsion {
  /** Coordinates, `dim` for each node. */
  x: number[];
  /** Barnes-Hut coefficient. */
  bh: number;
  /** Power of the force. */
  p: number;
  /** `pow(K, 1 - p)`. */
  KP: number;
}

/** How much work it was, per node. @see lib/sparse/QuadTree.c:QuadTree_get_repulsive_force */
export interface RepulsionCounts { cellCell: number; nodeNode: number; cells: number }

interface State extends Repulsion {
  /** The result, `dim` for each node. */
  force: number[];
  /** The force on each cell; C keeps it in the cell. */
  cellForce: Map<QuadTree, number[]>;
  counts: RepulsionCounts;
}

/** @see lib/sparse/QuadTree.c:get_or_alloc_force_qt */
function forceOnCell(s: State, qt: QuadTree): number[] {
  let force = s.cellForce.get(qt);
  if (force === undefined) {
    force = new Array<number>(qt.dim).fill(0);
    s.cellForce.set(qt, force);
  }
  return force;
}

/** Two cells that are far enough apart. */
function cellsInteract(s: State, qt1: QuadTree, qt2: QuadTree, dist: number): void {
  s.counts.cellCell++;
  const f1 = forceOnCell(s, qt1);
  const f2 = forceOnCell(s, qt2);
  const power = armPow(dist, 1 - s.p);
  for (let k = 0; k < qt1.dim; k++) {
    const f = qt1.totalWeight * qt2.totalWeight * s.KP
      * (qt1.average![k]! - qt2.average![k]!) / power;
    f1[k]! += f;
    f2[k]! -= f;
  }
}

/** Two cells with nodes in them: each node with each other node, once. */
function leavesInteract(s: State, qt1: QuadTree, qt2: QuadTree): void {
  const { dim } = qt1;
  for (let l1 = qt1.l; l1 !== null; l1 = l1.next) {
    for (let l2 = qt2.l; l2 !== null; l2 = l2.next) {
      if ((qt1 === qt2 && l2.id < l1.id) || l1.id === l2.id) continue;
      s.counts.nodeNode++;
      const power = armPow(distanceCropped(s.x, dim, l1.id, l2.id), 1 - s.p);
      for (let k = 0; k < dim; k++) {
        const f = l1.nodeWeight * l2.nodeWeight * s.KP * (l1.coord[k]! - l2.coord[k]!) / power;
        s.force[l1.id * dim + k]! += f;
        s.force[l2.id * dim + k]! -= f;
      }
    }
  }
}

/** Whether to split the first of two cells: the bigger one, unless only the other can be split. */
function splitsFirst(qt1: QuadTree, qt2: QuadTree): boolean {
  if (qt1.width > qt2.width && qt1.l === null) return true;
  if (qt2.width > qt1.width && qt2.l === null) return false;
  return qt1.l === null;
}

/** @see lib/sparse/QuadTree.c:QuadTree_repulsive_force_interact */
function interact(s: State, qt1: QuadTree | null, qt2: QuadTree | null): void {
  if (qt1 === null || qt2 === null) return;
  const dist = pointDistance(qt1.average!, 0, qt2.average!, 0, qt1.dim);
  if (qt1.width + qt2.width < s.bh * dist) {
    cellsInteract(s, qt1, qt2, dist);
  } else if (qt1.l !== null && qt2.l !== null) {
    leavesInteract(s, qt1, qt2);
  } else if (qt1 === qt2) {
    const parts = qt1.qts!;
    parts.forEach((part, i) => {
      for (let j = i; j < parts.length; j++) interact(s, part, parts[j]!);
    });
  } else {
    const [split, whole] = splitsFirst(qt1, qt2) ? [qt1, qt2] : [qt2, qt1];
    for (const part of split.qts!) interact(s, part, whole);
  }
}

/** Share the force on a cell out by weight. @see lib/sparse/QuadTree.c:QuadTree_repulsive_force_accumulate */
function accumulate(s: State, qt: QuadTree): void {
  const { dim } = qt;
  const f = forceOnCell(s, qt);
  s.counts.cells++;
  if (qt.l !== null) {
    for (let l: typeof qt.l | null = qt.l; l !== null; l = l.next) {
      const share = l.nodeWeight / qt.totalWeight;
      for (let k = 0; k < dim; k++) {
        s.force[l.id * dim + k] = fma(share, f[k]!, s.force[l.id * dim + k]!);
      }
    }
    return;
  }
  for (const part of qt.qts!) {
    if (part === null) continue;
    const f2 = forceOnCell(s, part);
    const share = part.totalWeight / qt.totalWeight;
    for (let k = 0; k < dim; k++) f2[k] = fma(share, f[k]!, f2[k]!);
    accumulate(s, part);
  }
}

/**
 * Sets `force` to the repulsive force on each node.
 * @see lib/sparse/QuadTree.c:QuadTree_get_repulsive_force
 */
export function quadTreeGetRepulsiveForce(
  qt: QuadTree, force: number[], repulsion: Repulsion,
): RepulsionCounts {
  const counts = { cellCell: 0, nodeNode: 0, cells: 0 };
  force.fill(0);
  const s: State = { ...repulsion, force, cellForce: new Map(), counts };
  interact(s, qt, qt);
  accumulate(s, qt);
  return {
    cellCell: counts.cellCell / qt.n, nodeNode: counts.nodeNode / qt.n, cells: counts.cells / qt.n,
  };
}
