// SPDX-License-Identifier: EPL-2.0

/**
 * `overlap=voronoi`: move each node to the centre of its Voronoi polygon until
 * no nodes overlap.
 * @see lib/neatogen/adjust.c:vAdjust
 */

import { fma } from '../../common/fma.js';
import type { Graph } from '../../model/graph.js';
import type { Point } from '../../model/geom.js';
import {
  chkBoundBox, countOverlap, geomUpdate, INCR, makeInfo, newInfoState, rmEquality, setBoundBox,
  updateGraph, type InfoState, type InfoT,
} from './adjust-info.js';
import { voronoi } from './voronoi.js';
import { addVertex } from './voronoi-hedges.js';

/** @see lib/neatogen/geometry.c:dist_2 */
function dist2(p: Point, q: Point): number {
  const dx = p.x - q.x;
  const dy = p.y - q.y;
  return fma(dx, dx, dy * dy);
}

/** @see lib/neatogen/adjust.c:increaseBoundBox */
function increaseBoundBox(st: InfoState): void {
  const ydelta = INCR * (st.pymax - st.pymin);
  const xdelta = INCR * (st.pxmax - st.pxmin);
  setBoundBox(
    st,
    { x: st.pxmin - xdelta, y: st.pymin - ydelta },
    { x: st.pxmax + xdelta, y: st.pymax + ydelta },
  );
}

/** @see lib/neatogen/adjust.c:areaOf */
function areaOf(a: Point, b: Point, c: Point): number {
  const twoTerms = fma(a.x, b.y - c.y, b.x * (c.y - a.y));
  return Math.abs(fma(c.x, a.y - b.y, twoTerms)) / 2;
}

/**
 * Move a site to the centroid of its polygon.
 * @see lib/neatogen/adjust.c:newpos, lib/neatogen/adjust.c:centroidOf
 */
function newpos(ip: InfoT): void {
  const { verts } = ip;
  const anchor = verts[0]!;
  let totalArea = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 1; i + 1 < verts.length; i++) {
    const p = verts[i]!;
    const q = verts[i + 1]!;
    const area = areaOf(anchor, p, q);
    cx = fma(area, (anchor.x + p.x + q.x) / 3, cx);
    cy = fma(area, (anchor.y + p.y + q.y) / 3, cy);
    totalArea += area;
  }
  ip.site.coord.x = cx / totalArea;
  ip.site.coord.y = cy / totalArea;
}

/** The first of the nodes closest to `corner`. */
function closestTo(st: InfoState, corner: Point): InfoT {
  let closest = st.nodeInfo[0]!;
  let distance = dist2(closest.site.coord, corner);
  for (const ip of st.nodeInfo) {
    const d = dist2(ip.site.coord, corner);
    if (d < distance) {
      distance = d;
      closest = ip;
    }
  }
  return closest;
}

/** Give each corner of the window to its closest site. @see lib/neatogen/adjust.c:addCorners */
function addCorners(st: InfoState): void {
  for (const corner of [st.sw, st.se, st.nw, st.ne]) {
    addVertex(st, closestTo(st, corner).site, corner.x, corner.y);
  }
}

/** Move the nodes that overlap, or all of them. @see lib/neatogen/adjust.c:newPos */
function newPos(st: InfoState, doAll: boolean): void {
  addCorners(st);
  for (const ip of st.nodeInfo) if (doAll || ip.overlaps) newpos(ip);
}

/**
 * Returns 1 if it moved nodes. The window grows each time a round does not
 * reduce the number of overlaps; as in C, nothing limits the rounds.
 * @see lib/neatogen/adjust.c:vAdjust
 */
export function vAdjust(st: InfoState): number {
  let iterCnt = 0;
  let overlapCnt = countOverlap(st, iterCnt);
  if (overlapCnt === 0) return 0;
  rmEquality(st);
  geomUpdate(st, false);
  voronoi(st);
  for (let doAll = false; ; doAll = true) {
    newPos(st, doAll);
    iterCnt++;
    const cnt = countOverlap(st, iterCnt);
    if (cnt === 0) return 1;
    // C counts the bad rounds in a row, but asks only whether there was one.
    if (cnt >= overlapCnt) increaseBoundBox(st);
    overlapCnt = cnt;
    geomUpdate(st, true);
    voronoi(st);
  }
}

/** The AM_VOR branch. @see lib/neatogen/adjust.c:removeOverlapWith */
export function vAdjustGraph(g: Graph): number {
  const st = newInfoState();
  if (!makeInfo(st, g)) return 0;
  chkBoundBox(st, g);
  const ret = vAdjust(st);
  if (ret !== 0) updateGraph(st);
  return ret;
}
