// SPDX-License-Identifier: EPL-2.0

/** Spreads the shown items evenly around the focus and fits them to the window. */

import { fma } from '../common/fma.js';
import { libmHypot } from '../common/libm-hypot.js';
import type { Lists } from './lists.js';
import { sortPlace } from './sort-place.js';
import type { Triangulate } from './triangulation.js';
import { ugGraph } from './ug-graph.js';

/** Coordinates that the functions below change in place. */
export interface Points {
  x: Float64Array;
  y: Float64Array;
}

/** The area to fill, as Smyrna's window. */
export interface FisheyeSize {
  /** The largest x that a position gets. */
  readonly width: number;
  /** The largest y that a position gets. */
  readonly height: number;
}

export interface PolarParms {
  /** Coordinates of the focus. */
  focusX: number;
  focusY: number;
  /** How many items on either side are averaged. */
  interval: number;
  distortion: number;
}

/** Average edge length per node, which counts the node itself as an edge. @see compute_densities */
function computeDensities(graph: Lists, { x, y }: Points): Float64Array {
  const densities = new Float64Array(graph.n);
  for (let i = 0; i < graph.n; i++) {
    let sum = 0;
    for (let at = graph.start[i]! + 1, end = graph.start[i]! + graph.nedges[i]!; at < end; at++) {
      const neighbor = graph.edges[at]!;
      sum += libmHypot(x[i]! - x[neighbor]!, y[i]! - y[neighbor]!);
    }
    densities[i] = sum / graph.nedges[i]!;
  }
  return densities;
}

/** Each value averaged with those up to `interval` places away in `ordering`. @see smooth_vec */
function smoothVec(vec: Float64Array, ordering: readonly number[], interval: number): Float64Array {
  const n = vec.length;
  const smoothed = new Float64Array(n);
  const at = (i: number): number => vec[ordering[i]!]!;
  let len = Math.min(1 + interval, n);
  let sum = 0;
  for (let i = 0; i < len; i++) sum += at(i);
  for (let i = 0; i < Math.min(n, interval); i++) {
    smoothed[ordering[i]!] = sum / len;
    if (len < n) sum += at(len++);
  }
  if (n <= interval) return smoothed;
  for (let i = interval; i < n - interval - 1; i++) {
    smoothed[ordering[i]!] = sum / len;
    sum += at(i + interval + 1) - at(i - interval);
  }
  for (let i = Math.max(n - interval - 1, interval); i < n; i++) {
    smoothed[ordering[i]!] = sum / len;
    sum -= at(i - interval);
    len--;
  }
  return smoothed;
}

/**
 * Puts the smallest other density in the place of 0, which C divides by. It is 0 where
 * a whole neighbourhood lies at one place.
 */
function withoutZeros(densities: Float64Array): Float64Array {
  if (!densities.includes(0)) return densities;
  let smallest = Infinity;
  for (const density of densities) if (density > 0) smallest = Math.min(smallest, density);
  if (smallest === Infinity) smallest = 1;
  return densities.map((density) => (density > 0 ? density : smallest));
}

/** @see lib/topfish/rescale_layout.c:rescale_layout_polarFocus */
function rescaleLayoutPolarFocus(graph: Lists, points: Points, parms: PolarParms): void {
  const { x, y } = points;
  const { focusX, focusY, interval, distortion } = parms;
  const distances = new Float64Array(graph.n);
  for (let i = 0; i < graph.n; i++) distances[i] = libmHypot(x[i]! - focusX, y[i]! - focusY);
  const origDistances = distances.slice();
  const ordering = sortPlace(distances);
  const densities = withoutZeros(smoothVec(computeDensities(graph, points), ordering, interval));

  const isLinear = distortion < 1.01 && distortion > 0.99;
  const factor = Math.sign(distortion) * Math.sqrt(Math.abs(distortion)); // "to make milder behavior"
  for (let i = 1; i < graph.n; i++) {
    const [node, previous] = [ordering[i]!, ordering[i - 1]!];
    const density = isLinear ? densities[node]! : densities[node]! ** factor;
    distances[node] = distances[previous]! + (origDistances[node]! - origDistances[previous]!) / density;
  }
  for (let i = 0; i < graph.n; i++) {
    const ratio = origDistances[i]! > 0 ? distances[i]! / origDistances[i]! : 0;
    x[i] = fma(x[i]! - focusX, ratio, focusX);
    y[i] = fma(y[i]! - focusY, ratio, focusY);
  }
}

interface Box {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

function boundingBox({ x, y }: Points): Box {
  let [minX, maxX, minY, maxY] = [x[0]!, x[0]!, y[0]!, y[0]!];
  for (let i = 1; i < x.length; i++) {
    minX = Math.min(minX, x[i]!);
    minY = Math.min(minY, y[i]!);
    maxX = Math.max(maxX, x[i]!);
    maxY = Math.max(maxY, y[i]!);
  }
  return { minX, minY, width: maxX - minX, height: maxY - minY };
}

function transform({ x, y }: Points, { minX, minY }: Box, scales: readonly [number, number][]): void {
  for (let i = 0; i < x.length; i++) {
    x[i]! -= minX;
    y[i]! -= minY;
    for (const [scaleX, scaleY] of scales) {
      x[i]! *= scaleX;
      y[i]! *= scaleY;
    }
  }
}

/** One factor for both directions, where a line or a single place leaves C with 0 / 0. */
function fitFlat(points: Points, box: Box, size: FisheyeSize): void {
  const scale = Math.min(
    box.width > 0 ? size.width / box.width : Infinity,
    box.height > 0 ? size.height / box.height : Infinity,
  );
  const finite = scale === Infinity ? 1 : scale;
  transform(points, box, [[finite, finite]]);
}

/** Moves the points to the origin and scales them to fill `size`, `aspectRatio` wide. */
function fit(points: Points, aspectRatio: number, size: FisheyeSize): void {
  const box = boundingBox(points);
  const scaleX = (aspectRatio * box.height) / box.width;
  const scaleRatio = Math.min(size.width / (aspectRatio * box.height), size.height / box.height);
  const usable = [scaleX, scaleRatio].every((scale) => scale > 0 && scale < Infinity);
  if (usable) transform(points, box, [[scaleX, 1], [scaleRatio, scaleRatio]]);
  else fitFlat(points, box, size);
}

function isFinitePoints({ x, y }: Points): boolean {
  return x.every(Number.isFinite) && y.every(Number.isFinite);
}

/**
 * For one focus; C can also take the average over several.
 * @see lib/topfish/rescale_layout.c:rescale_layout_polar
 */
export function rescaleLayoutPolar(
  points: Points, parms: PolarParms, size: FisheyeSize, triangulate: Triangulate,
): Points {
  const original = boundingBox(points);
  const aspectRatio = original.width / original.height;
  const moved = { x: points.x.slice(), y: points.y.slice() };
  rescaleLayoutPolarFocus(ugGraph(points.x, points.y, triangulate), moved, parms);
  if (isFinitePoints(moved)) {
    fit(moved, aspectRatio, size);
    if (isFinitePoints(moved)) return moved;
  }
  // An extreme distortion left the range of a double: do without it.
  fitFlat(points, original, size);
  return points;
}
