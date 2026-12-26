// SPDX-License-Identifier: EPL-2.0

/**
 * What the layouts take from a triangulation: the Delaunay edges for prism overlap
 * removal and sfdp's smoothing, and the surface of triangles between obstacles for edge
 * routing. Since graphviz!5267 and !5269 the C makes both without GTS.
 * @see lib/neatogen/delaunay.c
 */

import { triangulateConstrained } from './constrained.js';
import { NONE, type Triangles } from './triangles.js';
import { delaunayEdges } from './triangulation.js';

/** Triangulated surface. @see lib/neatogen/delaunay.h:surface_t */
export interface Surface {
  nfaces: number;
  /** Point numbers of face i, clockwise with the y axis pointing up: faces[3i..3i+2]. */
  faces: number[];
  /** Faces that share a side with face i, then -1 for each side without one: neigh[3i..3i+2]. */
  neigh: number[];
}

/** The first `n` of `values`: the C reads no more of its arrays. */
function firstOf(values: ArrayLike<number>, n: number): Float64Array {
  return Float64Array.from({ length: n }, (_, i) => values[i]!);
}

/**
 * A surface of the triangles that have a number in `numbers`; -1 leaves one out.
 * @see lib/neatogen/delaunay.c:surface_new
 */
function surfaceNew(t: Triangles, numbers: Int32Array, nfaces: number): Surface {
  const faces = new Array<number>(3 * nfaces).fill(0);
  const neigh = new Array<number>(3 * nfaces).fill(0);
  for (let e = 0; e < t.count; e += 3) {
    const number = numbers[e / 3]!;
    if (number < 0) continue;
    let nNeigh = 0;
    for (let k = 0; k < 3; k++) {
      faces[3 * number + k] = t.corners[e + k]!;
      neigh[3 * number + k] = -1;
      const twin = t.twins[e + k]!;
      if (twin !== NONE && numbers[Math.floor(twin / 3)]! >= 0) {
        neigh[3 * number + nNeigh++] = numbers[Math.floor(twin / 3)]!;
      }
    }
  }
  return { nfaces, faces, neigh };
}

/**
 * The surface of the constrained Delaunay triangulation of `n` points, with the `nsegs`
 * segments whose ends are in `segs` as edges.
 *
 * Triangles on the right of a segment, taking the y axis to point up, are left out. With
 * the sides of obstacles in clockwise order, those are the triangles inside an obstacle
 * that share a side with it. Of points with the same coordinates, only the first is in any
 * triangle.
 * @see lib/neatogen/delaunay.c:mkSurface
 */
export function mkSurface(
  x: ArrayLike<number>, y: ArrayLike<number>, n: number, segs: readonly number[], nsegs: number,
): Surface {
  const points = { x: firstOf(x, n), y: firstOf(y, n) };
  const { t, onSegment } = triangulateConstrained(points, segs, nsegs);

  // number the triangles to keep
  const numbers = new Int32Array(t.count / 3);
  let nfaces = 0;
  for (let e = 0; e < t.count; e += 3) {
    // triangles are clockwise, so they are on the right of their half-edges
    const leaveOut = onSegment[e] || onSegment[e + 1] || onSegment[e + 2];
    numbers[e / 3] = leaveOut ? -1 : nfaces++;
  }
  return surfaceNew(t, numbers, nfaces);
}

/**
 * The edges of the Delaunay triangulation of `n` points, as pairs of point numbers. If the
 * points are all on one line, they are the pairs of adjacent points.
 * @see lib/neatogen/delaunay.c:delaunay_tri
 */
export function delaunayTri(xv: ArrayLike<number>, yv: ArrayLike<number>, n: number): number[] {
  const points = { x: firstOf(xv, n), y: firstOf(yv, n) };
  return delaunayEdges(points, n);
}
