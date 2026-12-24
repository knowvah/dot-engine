// SPDX-License-Identifier: EPL-2.0

/**
 * The edges of a Voronoi diagram, and the list of half edges that crosses the
 * sweep line. C keeps the clipping window and the ranges of the sites as
 * globals; here they are in {@link InfoState}. Its arena is the garbage
 * collector.
 *
 * Products and sums are fused where the reference build (arm64, clang's
 * default `-ffp-contract=on`) fuses them.
 *
 * @see lib/neatogen/edges.c, lib/neatogen/hedges.c, lib/neatogen/info.c
 */

import { fma } from '../../common/fma.js';
import type { Point } from '../../model/geom.js';
import type { InfoState, Site } from './adjust-info.js';

/** @see lib/neatogen/edges.h:le */
export const LE = 0;
/** @see lib/neatogen/edges.h:re */
export const RE = 1;
/** Which side of its edge a half edge is on. */
export type Side = typeof LE | typeof RE;

/** The line `a * x + b * y = c`. @see lib/neatogen/edges.h:Edge */
export interface VoronoiEdge {
  a: number;
  b: number;
  c: number;
  /** Its two ends, null until they are found. */
  ep: [Site | null, Site | null];
  /** The sites on its two sides. */
  reg: [Site, Site];
}

/** @see lib/neatogen/hedges.h:Halfedge */
export interface Halfedge {
  elLeft: Halfedge | null;
  elRight: Halfedge | null;
  /** Null for the two ends of the list. */
  edge: VoronoiEdge | null;
  /** C marks a deleted half edge with an impossible `ELedge`. */
  deleted: boolean;
  pm: Side;
  vertex: Site | null;
  ystar: number;
  pqNext: Halfedge | null;
}

/** @see lib/neatogen/hedges.h:el_state_t */
export interface ElState {
  hash: (Halfedge | null)[];
  leftend: Halfedge;
  rightend: Halfedge;
  /** The first site, which has no half edge to its left. C: a global. */
  bottomsite: Site;
}

/** Lines closer to parallel than this do not cross. */
const PARALLEL = 1.0e-10;

/** Convert `v` to an int between two bounds. @see lib/neatogen/hedges.c:clamp */
export function clamp(lower: number, v: number, upper: number): number {
  if (v < lower) return lower;
  if (v > upper) return upper;
  return Math.trunc(v) || 0; // arm64 converts NaN to 0
}

/** The hash sizes follow from it. @see lib/neatogen/geometry.c:geominit */
export function sqrtNsites(st: InfoState): number {
  return Math.trunc(Math.sqrt(st.nodeInfo.length + 4));
}

// ---------------------------------------------------------------------------
// Vertices
// ---------------------------------------------------------------------------

/** Two vectors on the same side of the y axis: by slope, then by `closer`. */
function compareSlopes(p: Point, q: Point, closer: boolean): number {
  const a = q.y / q.x;
  const b = p.y / p.x;
  if (b < a) return -1;
  if (b > a) return 1;
  return closer ? -1 : 1;
}

/** `p` is on the y axis, and `q` on it or to its right. */
function compareFromAxis(p: Point, q: Point): number {
  if (q.x > 0) return p.y <= 0 ? -1 : 1;
  if (p.y < q.y) return q.y <= 0 ? 1 : -1;
  return p.y <= 0 ? -1 : 1;
}

/**
 * Order `p` and `q` by their angle around `o`, from -pi/2 to 3pi/2.
 * @see lib/neatogen/info.c:compare
 */
export function compareAround(o: Point, p: Point, q: Point): number {
  if (p.x === q.x && p.y === q.y) return 0;
  const a = { x: p.x - o.x, y: p.y - o.y };
  const b = { x: q.x - o.x, y: q.y - o.y };
  if (a.x >= 0) {
    if (b.x < 0) return -1;
    if (!(a.x > 0)) return compareFromAxis(a, b);
    if (b.x > 0) return compareSlopes(a, b, a.x < b.x);
    return b.y > 0 ? -1 : 1;
  }
  if (b.x >= 0) return 1;
  return compareSlopes(a, b, a.x > b.x);
}

/**
 * Add a corner to the polygon of `s`, in order and only once.
 * @see lib/neatogen/info.c:addVertex
 */
export function addVertex(st: InfoState, s: Site, x: number, y: number): void {
  const { verts } = st.nodeInfo[s.sitenbr]!;
  const vertex = { x, y };
  let i = 0;
  for (; i < verts.length; i++) {
    const cmp = compareAround(s.coord, vertex, verts[i]!);
    if (cmp === 0) return;
    if (cmp < 0) break;
  }
  verts.splice(i, 0, vertex);
}

// ---------------------------------------------------------------------------
// Edges
// ---------------------------------------------------------------------------

/** The line halfway between two sites. @see lib/neatogen/edges.c:gvbisect */
export function gvbisect(s1: Site, s2: Site): VoronoiEdge {
  const dx = s2.coord.x - s1.coord.x;
  const dy = s2.coord.y - s1.coord.y;
  const c = fma(fma(dx, dx, dy * dy), 0.5, fma(s1.coord.x, dx, s1.coord.y * dy));
  const line = Math.abs(dx) > Math.abs(dy)
    ? { a: 1, b: dy / dx, c: c / dx }
    : { a: dx / dy, b: 1, c: c / dy };
  return { ...line, ep: [null, null], reg: [s1, s2] };
}

/** An end of an edge: along the axis it mostly follows, and across it. */
interface End { along: number; across: number }

/** The edge as `across = c - slope * along`, with the window in the same terms. */
interface Line { slope: number; c: number; lo: number; hi: number; min: number; max: number }

function acrossAt(line: Line, along: number): number {
  return fma(-line.slope, along, line.c);
}

/** The end with the lower `along`, or null if the edge is above the window. */
function lowerEnd(line: Line, end: End | null): End | null {
  if (end !== null) {
    if (end.along > line.hi) return null;
    if (end.along >= line.lo) return end;
  }
  return { along: line.lo, across: acrossAt(line, line.lo) };
}

/** The end with the higher `along`, or null if the edge is below the window. */
function upperEnd(line: Line, end: End | null): End | null {
  if (end !== null) {
    if (end.along < line.lo) return null;
    if (end.along <= line.hi) return end;
  }
  return { along: line.hi, across: acrossAt(line, line.hi) };
}

/** Move an end along the line until it is in the window. */
function clipAcross(line: Line, end: End): End {
  let { along, across } = end;
  if (across > line.max) {
    across = line.max;
    along = (line.c - across) / line.slope;
  }
  if (across < line.min) {
    across = line.min;
    along = (line.c - across) / line.slope;
  }
  return { along, across };
}

/** Both ends of the part in the window, or null if there is none. */
function clipToWindow(line: Line, first: End | null, second: End | null): [End, End] | null {
  const one = lowerEnd(line, first);
  if (one === null) return null;
  const two = upperEnd(line, second);
  if (two === null) return null;
  if (one.across > line.max && two.across > line.max) return null;
  if (one.across < line.min && two.across < line.min) return null;
  return [clipAcross(line, one), clipAcross(line, two)];
}

/**
 * Add the part of an edge inside the window to the polygons on its two sides.
 *
 * C writes this out twice, for edges that mostly follow y (`a == 1`) and x. The
 * two are the same with the axes swapped.
 * @see lib/neatogen/edges.c:clip_line, lib/neatogen/edges.c:doSeg
 */
export function clipLine(st: InfoState, e: VoronoiEdge): void {
  const upright = e.a === 1;
  const [s1, s2] = upright && e.b >= 0 ? [e.ep[1], e.ep[0]] : e.ep;
  const line: Line = upright
    ? { slope: e.b, c: e.c, lo: st.pymin, hi: st.pymax, min: st.pxmin, max: st.pxmax }
    : { slope: e.a, c: e.c, lo: st.pxmin, hi: st.pxmax, min: st.pymin, max: st.pymax };
  const endOf = (s: Site | null): End | null => {
    if (s === null) return null;
    return upright ? { along: s.coord.y, across: s.coord.x } : { along: s.coord.x, across: s.coord.y };
  };
  const ends = clipToWindow(line, endOf(s1), endOf(s2));
  if (ends === null) return;
  for (const site of e.reg) {
    for (const { along, across } of ends) {
      if (upright) addVertex(st, site, across, along);
      else addVertex(st, site, along, across);
    }
  }
}

/** Set one end of an edge, and finish the edge if it has both. @see lib/neatogen/edges.c:endpoint */
export function endpoint(st: InfoState, e: VoronoiEdge, lr: Side, s: Site): void {
  e.ep[lr] = s;
  if (e.ep[RE - lr] === null) return;
  clipLine(st, e);
}

// ---------------------------------------------------------------------------
// Half edges
// ---------------------------------------------------------------------------

/** @see lib/neatogen/hedges.c:HEcreate */
export function heCreate(edge: VoronoiEdge | null, pm: Side): Halfedge {
  return {
    elLeft: null, elRight: null, edge, deleted: false, pm, vertex: null, ystar: 0, pqNext: null,
  };
}

/** @see lib/neatogen/hedges.c:ELinitialize */
export function elInitialize(st: InfoState, bottomsite: Site): ElState {
  const hash = new Array<Halfedge | null>(2 * sqrtNsites(st)).fill(null);
  const leftend = heCreate(null, LE);
  const rightend = heCreate(null, LE);
  leftend.elRight = rightend;
  rightend.elLeft = leftend;
  hash[0] = leftend;
  hash[hash.length - 1] = rightend;
  return { hash, leftend, rightend, bottomsite };
}

/** Whether `s` comes before `t` in the sweep. */
function isBelow(s: Point, t: Point): boolean {
  return s.y < t.y || (s.y === t.y && s.x < t.x);
}

/** Where two half edges meet, or null. @see lib/neatogen/hedges.c:hintersect */
export function hintersect(el1: Halfedge, el2: Halfedge): Site | null {
  const e1 = el1.edge;
  const e2 = el2.edge;
  if (e1 === null || e2 === null || e1.reg[1] === e2.reg[1]) return null;
  const d = fma(e1.a, e2.b, -(e1.b * e2.a));
  if (-PARALLEL < d && d < PARALLEL) return null;
  const x = fma(e1.c, e2.b, -(e2.c * e1.b)) / d;
  const y = fma(e2.c, e1.a, -(e1.c * e2.a)) / d;
  const [el, e] = isBelow(e1.reg[1].coord, e2.reg[1].coord) ? [el1, e1] : [el2, e2];
  const rightOfSite = x >= e.reg[1].coord.x;
  if (rightOfSite === (el.pm === LE)) return null;
  return { coord: { x, y }, sitenbr: 0 };
}

/** `right_of` for an edge that mostly follows y. */
function isAboveUpright(e: VoronoiEdge, p: Point, rightOfSite: boolean): boolean {
  const top = e.reg[1].coord;
  const dyp = p.y - top.y;
  const dxp = p.x - top.x;
  let above: boolean;
  if (rightOfSite ? e.b >= 0 : e.b < 0) {
    above = dyp >= e.b * dxp;
    if (above) return above;
  } else {
    above = fma(p.y, e.b, p.x) > e.c;
    if (e.b < 0) above = !above;
    if (!above) return above;
  }
  const dxs = top.x - e.reg[0].coord.x;
  above = e.b * fma(dxp, dxp, -(dyp * dyp)) < dxs * dyp * fma(e.b, e.b, 1 + (2 * dxp) / dxs);
  return e.b < 0 ? !above : above;
}

/** Whether `p` is to the right of a half edge. @see lib/neatogen/hedges.c:right_of */
function rightOf(el: Halfedge, p: Point): boolean {
  const e = el.edge!;
  const top = e.reg[1].coord;
  const rightOfSite = p.x > top.x;
  if (rightOfSite && el.pm === LE) return true;
  if (!rightOfSite && el.pm === RE) return false;
  let above: boolean;
  if (e.a === 1) {
    above = isAboveUpright(e, p, rightOfSite);
  } else {
    const yl = fma(-e.a, p.x, e.c);
    const t1 = p.y - yl;
    const t2 = p.x - top.x;
    const t3 = yl - top.y;
    above = t1 * t1 > fma(t2, t2, t3 * t3);
  }
  return el.pm === LE ? above : !above;
}

/** @see lib/neatogen/hedges.c:ELinsert */
export function elInsert(lb: Halfedge, he: Halfedge): void {
  he.elLeft = lb;
  he.elRight = lb.elRight;
  lb.elRight!.elLeft = he;
  lb.elRight = he;
}

/** @see lib/neatogen/hedges.c:ELdelete */
export function elDelete(he: Halfedge): void {
  he.elLeft!.elRight = he.elRight;
  he.elRight!.elLeft = he.elLeft;
  he.deleted = true;
}

/** The half edge in bucket `b`, unless it was deleted. @see lib/neatogen/hedges.c:ELgethash */
function elGethash(el: ElState, b: number): Halfedge | null {
  const he = el.hash[b] ?? null;
  if (he === null || !he.deleted) return he;
  el.hash[b] = null;
  return null;
}

/** The nearest bucket with a half edge in it. */
function nearestHashed(el: ElState, bucket: number): Halfedge {
  let he = elGethash(el, bucket);
  for (let i = 1; he === null; i++) he = elGethash(el, bucket - i) ?? elGethash(el, bucket + i);
  return he;
}

/** The half edge just to the left of `p`. @see lib/neatogen/hedges.c:ELleftbnd */
export function elLeftbnd(st: InfoState, el: ElState, p: Point): Halfedge {
  const size = el.hash.length;
  const bucket = clamp(0, ((p.x - st.xmin) / st.deltax) * size, size - 1);
  let he = nearestHashed(el, bucket);
  if (he === el.leftend || (he !== el.rightend && rightOf(he, p))) {
    do he = he.elRight!; while (he !== el.rightend && rightOf(he, p));
    he = he.elLeft!;
  } else {
    do he = he.elLeft!; while (he !== el.leftend && !rightOf(he, p));
  }
  if (bucket > 0 && bucket < size - 1) el.hash[bucket] = he;
  return he;
}

/** The site to the left of a half edge. @see lib/neatogen/hedges.c:leftreg */
export function leftreg(el: ElState, he: Halfedge): Site {
  return he.edge === null ? el.bottomsite : he.edge.reg[he.pm];
}

/** The site to the right of a half edge. @see lib/neatogen/hedges.c:rightreg */
export function rightreg(el: ElState, he: Halfedge): Site {
  return he.edge === null ? el.bottomsite : he.edge.reg[he.pm === LE ? RE : LE];
}
