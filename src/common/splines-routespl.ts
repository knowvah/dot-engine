// SPDX-License-Identifier: EPL-2.0

/**
 * Box-sequence spline routing, ported from lib/common/routespl.c. checkpath
 * and printpath live in splines-routespl-check.ts.
 *
 * @see lib/common/routespl.c:routesplines_
 * @see lib/common/routespl.c:routesplines
 * @see lib/common/routespl.c:routepolylines
 * @see lib/common/routespl.c:limitBoxes
 */

import type { Point, Box } from '../model/geom.js';
import type { Edge } from '../model/edge.js';
import type { Path } from './types.js';
import { shortestPath, routeSpline, makePolyline } from '../pathplan/index.js';
import type { Poly } from '../pathplan/types.js';
import {
  INIT_DELTA, LOOP_TRIES, NORMAL, ROUTESPL_FUDGE,
  ROUTESPL_ILLEGAL_FWD_LINE, ROUTESPL_ILLEGAL_REV_LINE,
} from './splines-constants.js';
import { fma } from './fma.js';
import { agerrorf, agwarningf } from './agerr.js';
import { checkPath } from './splines-routespl-check.js';
import { agNamesOf } from '../model/cgraph-ops.js';

export { checkPath };

// ---------------------------------------------------------------------------
// Stage-dump hook (diagnosis only; null in production — same pattern as
// mincross-order.ts:setMincrossTrace). The callback receives the routing
// stage name, the real edge's tail/head names (resolved through to_orig like
// C's routesplines_ realedge walk), and a stage payload; filtering and
// serialization are the callback's job. Browser-safe: no env reads here.
// ---------------------------------------------------------------------------

/** Stage payload consumer installed by a diagnosis harness. */
export type RouteDumpFn = (
  stage: string, tail: string, head: string, payload: unknown,
) => void;

let routeDump: RouteDumpFn | null = null;

/** Install (or clear) the routing stage-dump callback. Diagnosis only. */
export function setRouteDump(fn: RouteDumpFn | null): void {
  routeDump = fn;
}

/**
 * The edge a path is routed for: C's walk from `pp->data` through
 * `ED_to_orig` to the first NORMAL edge, or null when there is none.
 * `pp.data` is the edge `beginpath` stored (possibly a virtual or
 * forward-copy edge).
 * @see lib/common/routespl.c:routesplines_ (271-273)
 */
function realEdgeOf(pp: Path): Edge | null {
  let e = (pp.data ?? null) as Edge | null;
  // C: for (realedge = pp->data; realedge && ED_edge_type(realedge) != NORMAL;
  //         realedge = ED_to_orig(realedge));
  while (e !== null && (e.info.edge_type ?? NORMAL) !== NORMAL) e = e.info.to_orig ?? null;
  return e;
}

/** The real edge's tail and head names, for the stage dump. */
function dumpEdgeNames(realedge: Edge): [string, string] {
  return [realedge.tail.name, realedge.head.name];
}

/** Invoke the dump callback when installed; payload built lazily. */
function emitDump(stage: string, names: [string, string] | null, mk: () => unknown): void {
  if (routeDump !== null && names !== null) routeDump(stage, names[0], names[1], mk());
}

// ---------------------------------------------------------------------------
// limitBoxes helpers
// ---------------------------------------------------------------------------

/** C's inlined de Casteljau: `sp[k].x += t * (sp[k+1].x - sp[k].x)`, which clang
 * contracts to fma(t, b - a, a) (oracle `_limitBoxes`: fsub + fmadd, x12). Not
 * utils.c:Bezier's form, so it does not use the shared bezier().
 * @see lib/common/routespl.c:limitBoxes (lines 251-262)
 */
function deCasteljauPoint(
  p0: Point, p1: Point, p2: Point, p3: Point, t: number,
): Point {
  let s0x = p0.x, s0y = p0.y, s1x = p1.x, s1y = p1.y, s2x = p2.x, s2y = p2.y;
  s0x = fma(t, s1x - s0x, s0x);
  s0y = fma(t, s1y - s0y, s0y);
  s1x = fma(t, s2x - s1x, s1x);
  s1y = fma(t, s2y - s1y, s1y);
  s2x = fma(t, p3.x - s2x, s2x);
  s2y = fma(t, p3.y - s2y, s2y);
  s0x = fma(t, s1x - s0x, s0x);
  s0y = fma(t, s1y - s0y, s0y);
  s1x = fma(t, s2x - s1x, s1x);
  s1y = fma(t, s2y - s1y, s1y);
  s0x = fma(t, s1x - s0x, s0x);
  s0y = fma(t, s1y - s0y, s0y);
  return { x: s0x, y: s0y };
}

/** Update box x-extents for a sample point if it lies in the y-band. C
 *  writes fmin / fmax; `<` / `>` store the same value for every sample the
 *  port's fma can produce (a NaN sample changes nothing either way).
 *  @see lib/common/routespl.c:limitBoxes (222-231) */
function updateBoxExtents(boxes: Box[], boxn: number, sp: Point): void {
  for (let bi = 0; bi < boxn; bi++) {
    if (sp.y <= boxes[bi].ur.y + ROUTESPL_FUDGE &&
        sp.y >= boxes[bi].ll.y - ROUTESPL_FUDGE) {
      if (sp.x < boxes[bi].ll.x) boxes[bi].ll.x = sp.x;
      if (sp.x > boxes[bi].ur.x) boxes[bi].ur.x = sp.x;
    }
  }
}

/** Sample one cubic Bezier segment at numDiv+1 points.
 *  @see lib/common/routespl.c:limitBoxes (204-232) */
function sampleBezierSegment(
  boxes: Box[], boxn: number, pps: Point[],
  splinepi: number, numDiv: number,
): void {
  const p0 = pps[splinepi];
  const p1 = pps[splinepi + 1];
  const p2 = pps[splinepi + 2];
  const p3 = pps[splinepi + 3];
  for (let si = 0; si <= numDiv; si++) {
    const sp = deCasteljauPoint(p0, p1, p2, p3, si / numDiv);
    updateBoxExtents(boxes, boxn, sp);
  }
}

// ---------------------------------------------------------------------------
// limitBoxes
// ---------------------------------------------------------------------------

/**
 * Samples the spline to determine the x-extent of each box.
 * Called after routing to shrink boxes for better space reclamation.
 *
 * @see lib/common/routespl.c:limitBoxes
 */
export function limitBoxes(
  boxes: Box[],
  boxn: number,
  pps: Point[],
  pn: number,
  delta: number,
): void {
  const numDiv = delta * boxn; // C: const double num_div (routespl.c:242)
  for (let splinepi = 0; splinepi + 3 < pn; splinepi += 3) {
    sampleBezierSegment(boxes, boxn, pps, splinepi, numDiv);
  }
}

// ---------------------------------------------------------------------------
// Box → polygon conversion
// ---------------------------------------------------------------------------

/** C's `illegal values` error; `line` is C's `__LINE__` at the call.
 *  @see lib/common/routespl.c:routesplines_ (338-340, 372-374) */
function illegalPrevNext(prev: number, next: number, line: number): void {
  agerrorf(`in routesplines, illegal values of prev ${prev} and next ${next}, line ${line}`);
}

/** One box of the forward (left-side) pass over the box list; false after
 *  C's `illegal values` error.
 *  @see lib/common/routespl.c:routesplines_ (312-344) */
function addForwardCorner(
  polypoints: Point[], boxes: Box[], bi: number, prev: number, next: number,
): boolean {
  if (prev !== next) {
    if (next === -1 || prev === 1) {
      polypoints.push({ x: boxes[bi].ll.x, y: boxes[bi].ur.y });
      polypoints.push({ x: boxes[bi].ll.x, y: boxes[bi].ll.y });
    } else {
      polypoints.push({ x: boxes[bi].ur.x, y: boxes[bi].ll.y });
      polypoints.push({ x: boxes[bi].ur.x, y: boxes[bi].ur.y });
    }
  } else if (prev === 0) {
    polypoints.push({ x: boxes[bi].ll.x, y: boxes[bi].ur.y });
    polypoints.push({ x: boxes[bi].ll.x, y: boxes[bi].ll.y });
  } else {
    if (!(prev === -1 && next === -1)) {
      illegalPrevNext(prev, next, ROUTESPL_ILLEGAL_FWD_LINE);
      return false;
    }
  }
  return true;
}

/** One box of the reverse (right-side) pass; false after C's `illegal
 *  values` error ("it went badly, e.g. degenerate box in boxlist").
 *  @see lib/common/routespl.c:routesplines_ (345-386) */
function addReverseCorner(
  polypoints: Point[], boxes: Box[], bi: number, prev: number, next: number,
): boolean {
  if (prev !== next) {
    if (next === -1 || prev === 1) {
      polypoints.push({ x: boxes[bi].ll.x, y: boxes[bi].ur.y });
      polypoints.push({ x: boxes[bi].ll.x, y: boxes[bi].ll.y });
    } else {
      polypoints.push({ x: boxes[bi].ur.x, y: boxes[bi].ll.y });
      polypoints.push({ x: boxes[bi].ur.x, y: boxes[bi].ur.y });
    }
  } else if (prev === 0) {
    polypoints.push({ x: boxes[bi].ur.x, y: boxes[bi].ll.y });
    polypoints.push({ x: boxes[bi].ur.x, y: boxes[bi].ur.y });
  } else {
    if (!(prev === -1 && next === -1)) {
      illegalPrevNext(prev, next, ROUTESPL_ILLEGAL_REV_LINE);
      return false;
    }
    polypoints.push({ x: boxes[bi].ur.x, y: boxes[bi].ll.y });
    polypoints.push({ x: boxes[bi].ur.x, y: boxes[bi].ur.y });
    polypoints.push({ x: boxes[bi].ll.x, y: boxes[bi].ur.y });
    polypoints.push({ x: boxes[bi].ll.x, y: boxes[bi].ll.y });
  }
  return true;
}

/** Build the containing polygon from the box sequence: down the left side,
 *  then back up the right. Null after C's `illegal values` error.
 *  @see lib/common/routespl.c:routesplines_ (312-386) */
function buildPolyPoints(boxes: Box[], boxn: number): Point[] | null {
  const polypoints: Point[] = [];
  for (let bi = 0; bi < boxn; bi++) {
    const prev = bi > 0 ? (boxes[bi].ll.y > boxes[bi - 1].ll.y ? -1 : 1) : 0;
    const next = bi + 1 < boxn ? (boxes[bi + 1].ll.y > boxes[bi].ll.y ? 1 : -1) : 0;
    if (!addForwardCorner(polypoints, boxes, bi, prev, next)) return null;
  }
  for (let bi = boxn - 1; bi >= 0; bi--) {
    const prev = bi + 1 < boxn ? (boxes[bi].ll.y > boxes[bi + 1].ll.y ? -1 : 1) : 0;
    const next = bi > 0 ? (boxes[bi - 1].ll.y > boxes[bi].ll.y ? 1 : -1) : 0;
    if (!addReverseCorner(polypoints, boxes, bi, prev, next)) return null;
  }
  return polypoints;
}

// ---------------------------------------------------------------------------
// Flip helpers
// ---------------------------------------------------------------------------

/** Negate and swap each box's y-extent (C's `flip`, applied and undone).
 *  @see lib/common/routespl.c:routesplines_ (299-303, 395-399) */
function flipBoxesY(boxes: Box[], boxn: number): void {
  for (let bi = 0; bi < boxn; bi++) {
    const v = boxes[bi].ur.y;
    boxes[bi].ur.y = -boxes[bi].ll.y;
    boxes[bi].ll.y = -v;
  }
}

/** @see lib/common/routespl.c:routesplines_ (400-401) */
function flipPointsY(polypoints: Point[]): void {
  for (const p of polypoints) p.y *= -1;
}

// ---------------------------------------------------------------------------
// routeSplines_ (internal)
// ---------------------------------------------------------------------------

/** The polygon's sides, as Proutespline's barriers.
 *  @see lib/common/routespl.c:routesplines_ (428-432) */
function buildEdgesFromPoly(polypoints: Point[]): Array<{ a: Point; b: Point }> {
  return polypoints.map((pt, idx) => ({
    a: pt,
    b: polypoints[(idx + 1) % polypoints.length],
  }));
}

/** The end tangents: zero unless the port is constrained.
 *  @see lib/common/routespl.c:routesplines_ (433-441) */
function buildConstraintVectors(pp: Path): [Point, Point] {
  const evs: [Point, Point] = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  if (pp.start.constrained) {
    evs[0] = { x: Math.cos(pp.start.theta), y: Math.sin(pp.start.theta) };
  }
  if (pp.end.constrained) {
    evs[1] = { x: -Math.cos(pp.end.theta), y: -Math.sin(pp.end.theta) };
  }
  return evs;
}

/** C's `static const double INITIAL_LLX = DBL_MAX` / `INITIAL_URX`: the
 *  x-extents a box holds until limitBoxes samples the route inside it.
 *  @see lib/common/routespl.c:routesplines_ (404-405) */
const INITIAL_LLX = Number.MAX_VALUE;
const INITIAL_URX = -Number.MAX_VALUE;

/**
 * C's is_horizontal || is_vertical. Both start as `spl.pn > 0`, so a route
 * with no points is neither.
 * @see lib/common/routespl.c:routesplines_ (469-500)
 */
function isTriviallyBounded(ps: Point[]): boolean {
  if (ps.length === 0) return false;
  const isHoriz = ps.every(p => Math.abs(ps[0].y - p.y) <= ROUTESPL_FUDGE);
  const isVert = ps.every(p => Math.abs(ps[0].x - p.x) <= ROUTESPL_FUDGE);
  return isHoriz || isVert;
}

/** @see lib/common/routespl.c:routesplines_ (500-506) */
function applyTrivialBounds(boxes: Box[], boxn: number, ps: Point[]): void {
  for (let i = 0; i < boxn; i++) {
    boxes[i].ll.x = ps[0].x;
    boxes[i].ur.x = ps[0].x;
  }
}

/**
 * The limitBoxes loop: sample the route with a finer interval each try until
 * every box has left its initial extents or LOOP_TRIES is spent. Returns C's
 * `unbounded` flag: true when the last try still left a box untouched.
 * @see lib/common/routespl.c:routesplines_ (509-531)
 */
function runLimitLoop(boxes: Box[], boxn: number, ps: Point[]): boolean {
  let delta = INIT_DELTA;
  let unbounded = true;
  for (let cnt = 0; unbounded && cnt < LOOP_TRIES; cnt++) {
    limitBoxes(boxes, boxn, ps, ps.length, delta);
    let bi = 0;
    for (; bi < boxn; bi++) {
      if (boxes[bi].ll.x === INITIAL_LLX || boxes[bi].ur.x === INITIAL_URX) {
        delta *= 2; // try again with a finer interval
        break;
      }
    }
    if (bi === boxn) unbounded = false;
  }
  return unbounded;
}

/**
 * Shrink each box to the x-extent of the route inside it. When the sampling
 * loop cannot reach every box, warn and bound the boxes with the shortest
 * path instead.
 * @see lib/common/routespl.c:routesplines_ (464-545)
 */
function reclaimBoxSpace(pp: Path, ps: Point[], pl: Point[], realedge: Edge): void {
  const boxes = pp.boxes;
  const boxn = pp.nbox;
  if (isTriviallyBounded(ps)) {
    applyTrivialBounds(boxes, boxn, ps);
    return;
  }
  if (!runLimitLoop(boxes, boxn, ps)) return;
  const [tail, head] = agNamesOf(realedge.tail, realedge.head);
  agwarningf(
    `Unable to reclaim box space in spline routing for edge "${tail}" -> ` +
    `"${head}". Something is probably seriously wrong.`,
  );
  const polyspl = makePolyline(pl);
  limitBoxes(boxes, boxn, polyspl, polyspl.length, INIT_DELTA);
}

/**
 * The polygon containing the box list: negate y when box 0 lies above box 1
 * (C's `flip`), walk the boxes down the left side and back up the right, and
 * restore. Null after an error, with the boxes still flipped, as C returns
 * from inside the flipped section.
 * @see lib/common/routespl.c:routesplines_ (297-402)
 */
function boxesToPolygon(boxes: Box[], boxn: number, realedge: Edge): Point[] | null {
  const flip = boxn > 1 && boxes[0].ll.y > boxes[1].ll.y;
  if (flip) flipBoxesY(boxes, boxn);
  // C: if (agtail(realedge) != aghead(realedge)) { both loops } else { error }
  if (realedge.tail === realedge.head) {
    agerrorf(`in routesplines, edge is a loop at ${realedge.head.name}`);
    return null;
  }
  const polypoints = buildPolyPoints(boxes, boxn);
  if (polypoints === null) return null;
  if (flip) {
    flipBoxesY(boxes, boxn);
    flipPointsY(polypoints);
  }
  return polypoints;
}

/**
 * The route through the polygon along the shortest path `pl`: make_polyline,
 * or Proutespline with the ports' tangents. Null after C's `Proutespline
 * failed` error. C's Proutespline returns -1 on a failed fit; the port's
 * signal is routeSpline's `[]` (#302; tests/2746.dot reaches it).
 * @see lib/common/routespl.c:routesplines_ (425-456)
 */
function routeThroughPolygon(
  pp: Path, polypoints: Point[], pl: Point[], polyline: boolean,
): Point[] | null {
  if (polyline) return makePolyline(pl);
  const ps = routeSpline(buildEdgesFromPoly(polypoints), pl, buildConstraintVectors(pp));
  if (ps.length === 0) {
    agerrorf('in routesplines, Proutespline failed');
    return null;
  }
  return ps;
}

const copyBoxes = (boxes: Box[], n: number): Box[] =>
  boxes.slice(0, n).map(b => ({ ll: { ...b.ll }, ur: { ...b.ur } }));

/** S1_INPUT / S2_CHECKED stage dumps: the path before and after checkpath. */
function dumpPath(stage: string, names: [string, string] | null, pp: Path): void {
  emitDump(stage, names, () => ({
    nbox: pp.nbox,
    boxes: copyBoxes(pp.boxes, pp.nbox),
    start: { p: { ...pp.start.p }, theta: pp.start.theta, constrained: pp.start.constrained },
    end: { p: { ...pp.end.p }, theta: pp.end.theta, constrained: pp.end.constrained },
  }));
}

/**
 * Route a path through its boxes: the boxes become a containing polygon, a
 * shortest path is found in it between the end points, and that path becomes
 * a polyline or a fitted spline. Null on C's "catastrophic error" returns,
 * each after its agerrorf.
 * @see lib/common/routespl.c:routesplines_
 */
function routeSplinesInternal(pp: Path, polyline: boolean): Point[] | null {
  const realedge = realEdgeOf(pp);
  if (realedge === null) {
    agerrorf('in routesplines, cannot find NORMAL edge');
    return null;
  }
  const dumpNames = routeDump ? dumpEdgeNames(realedge) : null;
  const boxes = pp.boxes;
  const boxn = pp.nbox; // C: const size_t boxn; checkpath never writes it back
  dumpPath('S1_INPUT', dumpNames, pp);
  if (checkPath(boxn, boxes, pp)) return null;
  dumpPath('S2_CHECKED', dumpNames, pp);

  const polypoints = boxesToPolygon(boxes, boxn, realedge);
  if (polypoints === null) return null;

  for (let bi = 0; bi < boxn; bi++) {
    boxes[bi].ll.x = INITIAL_LLX;
    boxes[bi].ur.x = INITIAL_URX;
  }
  const poly: Poly = { ps: polypoints };
  const eps: [Point, Point] = [{ ...pp.start.p }, { ...pp.end.p }];
  const pl = shortestPath(poly, eps);
  if (pl === null) {
    // C: Pshortestpath < 0; the caller then loses the edge.
    agerrorf('in routesplines, Pshortestpath failed');
    return null;
  }
  emitDump('S3_POLY', dumpNames, () => ({
    poly: polypoints.map(p => ({ ...p })), eps: [{ ...eps[0] }, { ...eps[1] }],
    pl: pl.map(p => ({ ...p })),
  }));

  const ps = routeThroughPolygon(pp, polypoints, pl, polyline);
  if (ps === null) return null;
  emitDump('S4_SPL', dumpNames, () => ({
    polyline,
    evs: polyline ? undefined : buildConstraintVectors(pp).map(v => ({ ...v })),
    ps: ps.map(p => ({ ...p })),
  }));

  reclaimBoxSpace(pp, ps, pl, realedge);
  return ps;
}

// ---------------------------------------------------------------------------
// Public exports
// ---------------------------------------------------------------------------

/**
 * Routes a spline through the box sequence in pp.
 * Returns control points or null on failure.
 *
 * @see lib/common/routespl.c:routesplines
 */
export function routeSplines(pp: Path): Point[] | null {
  return routeSplinesInternal(pp, false);
}

/**
 * Routes a polyline through the box sequence in pp.
 * Returns control points or null on failure.
 *
 * @see lib/common/routespl.c:routepolylines
 */
export function routePolylines(pp: Path): Point[] | null {
  return routeSplinesInternal(pp, true);
}
