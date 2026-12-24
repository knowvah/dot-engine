// SPDX-License-Identifier: EPL-2.0

/**
 * Fortune's sweep: the Voronoi diagram of the sites, clipped to the window.
 * @see lib/neatogen/voronoi.c
 */

import { libmHypot } from '../../common/libm-hypot.js';
import type { InfoState, Site } from './adjust-info.js';
import {
  clipLine, elDelete, elInitialize, elInsert, elLeftbnd, endpoint, gvbisect, heCreate, hintersect,
  LE, leftreg, RE, rightreg, type ElState, type Halfedge, type Side,
} from './voronoi-hedges.js';
import {
  pqDelete, pqEmpty, pqExtractmin, pqInitialize, pqInsert, pqMin, type PriorityQueue,
} from './voronoi-heap.js';

/** @see lib/neatogen/site.c:ngdist */
function ngdist(s: Site, t: Site): number {
  return libmHypot(s.coord.x - t.coord.x, s.coord.y - t.coord.y);
}

/** Queue the place where `he` meets the next half edge, if they meet. */
function queueMeeting(pq: PriorityQueue, he: Halfedge, p: Site | null, site: Site): void {
  if (p !== null) pqInsert(pq, he, p, ngdist(p, site));
}

/** The next thing the sweep line reaches is a site. */
function handleSite(st: InfoState, el: ElState, pq: PriorityQueue, site: Site): void {
  const lbnd = elLeftbnd(st, el, site.coord);
  const rbnd = lbnd.elRight!;
  const e = gvbisect(rightreg(el, lbnd), site);
  const left = heCreate(e, LE);
  elInsert(lbnd, left);
  const p = hintersect(lbnd, left);
  if (p !== null) {
    pqDelete(pq, lbnd);
    queueMeeting(pq, lbnd, p, site);
  }
  const right = heCreate(e, RE);
  elInsert(left, right);
  queueMeeting(pq, right, hintersect(right, rbnd), site);
}

/** The next thing the sweep line reaches is a vertex of the diagram. */
function handleVertex(st: InfoState, el: ElState, pq: PriorityQueue): void {
  const lbnd = pqExtractmin(pq);
  const llbnd = lbnd.elLeft!;
  const rbnd = lbnd.elRight!;
  const rrbnd = rbnd.elRight!;
  let bot = leftreg(el, lbnd);
  let top = rightreg(el, rbnd);
  const v = lbnd.vertex!;
  endpoint(st, lbnd.edge!, lbnd.pm, v);
  endpoint(st, rbnd.edge!, rbnd.pm, v);
  elDelete(lbnd);
  pqDelete(pq, rbnd);
  elDelete(rbnd);
  let pm: Side = LE;
  if (bot.coord.y > top.coord.y) {
    [bot, top] = [top, bot];
    pm = RE;
  }
  const e = gvbisect(bot, top);
  const bisector = heCreate(e, pm);
  elInsert(llbnd, bisector);
  endpoint(st, e, pm === LE ? RE : LE, v);
  const p = hintersect(llbnd, bisector);
  if (p !== null) {
    pqDelete(pq, llbnd);
    queueMeeting(pq, llbnd, p, bot);
  }
  queueMeeting(pq, bisector, hintersect(bisector, rrbnd), bot);
}

/** Whether the sweep line reaches `site` before any queued vertex. */
function isNext(site: Site, pq: PriorityQueue): boolean {
  if (pqEmpty(pq)) return true;
  const vertex = pqMin(pq);
  return site.coord.y < vertex.y || (site.coord.y === vertex.y && site.coord.x < vertex.x);
}

/**
 * Give each site in `st.sites` its polygon, in the `verts` of its node. The
 * sites must be sorted and their ranges known (`geomUpdate`).
 *
 * C takes a function that returns the next site; its only caller goes through
 * the array.
 * @see lib/neatogen/voronoi.c:voronoi
 */
export function voronoi(st: InfoState): void {
  const pq = pqInitialize(st);
  const el = elInitialize(st, st.sites[0]!);
  let next = 1;
  for (;;) {
    const site = st.sites[next];
    // C looks for the lowest vertex even if there are no more sites.
    if (site !== undefined && isNext(site, pq)) {
      handleSite(st, el, pq, site);
      next++;
    } else if (!pqEmpty(pq)) {
      pqMin(pq);
      handleVertex(st, el, pq);
    } else {
      break;
    }
  }
  for (let he = el.leftend.elRight!; he !== el.rightend; he = he.elRight!) clipLine(st, he.edge!);
}
