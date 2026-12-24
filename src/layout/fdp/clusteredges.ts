// SPDX-License-Identifier: EPL-2.0

/**
 * fdp's `splines=compound`: splines that go round the clusters they do not
 * belong to.
 *
 * @see lib/fdpgen/clusteredges.c
 */

import type { Edge } from '../../model/edge.js';
import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import { agerr, agwarningf } from '../../common/agerr.js';
import { fma } from '../../common/fma.js';
import { CL_OFFSET } from '../dot/position-aux.js';
import { EDGETYPE_SPLINE } from '../dot/splines.js';
import { nodesInSeq } from '../dot/decomp.js';
import { legalArrangement } from '../neato/legal.js';
import { sepFactor, type ExpandT } from '../neato/sep-factor.js';
import {
  graphNodesep, makeObstacle, makeSelfArcs, makeSplineEdge, type EdgeRouter,
} from '../neato/splines.js';
import { getPack } from '../pack/index.js';
import { obsClose, obsOpen } from '../../pathplan/index.js';
import type { Poly } from '../../pathplan/types.js';
import { gdata, getParent } from './fdp-model.js';

/** A node or a cluster that no edge must avoid: one of the edge's own ends. */
type Excluded = Node | Graph | null;

/** One side of an edge while `objectList` climbs to the common graph. */
interface Side {
  g: Graph;
  ex: Excluded;
}

/** @see lib/fdpgen/fdp.h:LEVEL */
const levelOf = (g: Graph): number => gdata(g).level;

/** GPARENT of a graph below the root. @see lib/fdpgen/fdp.h:GPARENT */
const parentOf = (g: Graph): Graph => gdata(g).parent!;

/** The bounding box of a cluster, with the margin, clockwise. @see lib/fdpgen/clusteredges.c:makeClustObs */
export function makeClustObs(g: Graph, pm: ExpandT): Poly {
  const { ll, ur } = g.info.bb!;
  const grow = (own: number, lo: number, hi: number, by: number, sign: number): number =>
    pm.doAdd ? own + sign * by : fma(by, own, -((by - 1) * ((hi + lo) / 2)));
  const x0 = grow(ll.x, ll.x, ur.x, pm.x, -1);
  const y0 = grow(ll.y, ll.y, ur.y, pm.y, -1);
  const x1 = grow(ur.x, ll.x, ur.x, pm.x, 1);
  const y1 = grow(ur.y, ll.y, ur.y, pm.y, 1);
  return { ps: [{ x: x0, y: y0 }, { x: x0, y: y1 }, { x: x1, y: y1 }, { x: x1, y: y0 }] };
}

/**
 * Adds the nodes whose smallest graph is `g`, and its child clusters, except
 * the two excluded.
 * @see lib/fdpgen/clusteredges.c:addGraphObjs
 */
function addGraphObjs(l: Poly[], g: Graph, tex: Excluded, hex: Excluded, pm: ExpandT): void {
  for (const n of nodesInSeq(g)) {
    if (getParent(n) !== g || n === tex || n === hex || n.info.clustnode) continue;
    const obs = makeObstacle(n, pm);
    if (obs !== null) l.push(obs);
  }
  for (const sg of g.info.clust ?? []) {
    if (sg !== tex && sg !== hex) l.push(makeClustObs(sg, pm));
  }
}

/** Climbs one side to `minlvl`, then one graph more. @see lib/fdpgen/clusteredges.c:raiseLevel */
function raiseLevel(l: Poly[], side: Side, minlvl: number, pm: ExpandT): void {
  for (let i = levelOf(side.g); i > minlvl; i--) {
    addGraphObjs(l, side.g, side.ex, null, pm);
    side.ex = side.g;
    side.g = parentOf(side.g);
  }
}

/** The end `n` of an edge; a cluster's proxy node stands for the cluster. */
function sideOf(n: Node): Side {
  const g = getParent(n)!;
  return n.info.clustnode ? { g: parentOf(g), ex: g } : { g, ex: n };
}

/**
 * Everything the edge must avoid: never one of its ends, nor a cluster that
 * holds an end. The edge is not a loop.
 * @see lib/fdpgen/clusteredges.c:objectList
 */
export function objectList(e: Edge, pm: ExpandT): Poly[] {
  const h = sideOf(e.head);
  const t = sideOf(e.tail);
  const list: Poly[] = [];
  const hlevel = levelOf(h.g);
  const tlevel = levelOf(t.g);
  if (hlevel > tlevel) raiseLevel(list, h, tlevel, pm);
  else if (tlevel > hlevel) raiseLevel(list, t, hlevel, pm);
  while (h.g !== t.g) {
    addGraphObjs(list, h.g, null, h.ex, pm);
    addGraphObjs(list, t.g, t.ex, null, pm);
    h.ex = h.g;
    h.g = parentOf(h.g);
    t.ex = t.g;
    t.g = parentOf(t.g);
  }
  addGraphObjs(list, t.g, t.ex, h.ex, pm);
  return list;
}

/** Says why the edges are not routed. @see lib/fdpgen/clusteredges.c:compoundEdges */
function warnTouch(g: Graph, pm: ExpandT): void {
  const margin = sepFactor(g);
  const pack = getPack(g, CL_OFFSET, CL_OFFSET);
  const pair = (m: ExpandT): string => `(${m.x.toFixed(3)},${m.y.toFixed(3)})`;
  agwarningf('compoundEdges: nodes touch - falling back to straight line edges');
  if (pack <= pm.x || pack <= pm.y) {
    agerr('prev', `pack value ${pack} is smaller than esep ${pair(pm)}`);
  } else if (margin.x <= pm.x || margin.y <= pm.y) {
    agerr('prev', `sep value ${pair(margin)} is smaller than esep ${pair(pm)}`);
  }
}

/** Routes `e` and the edges equal to it; false when its obstacles touch. */
function routeCompound(e: Edge, pm: ExpandT): boolean {
  const obstacles = objectList(e, pm);
  if (!legalArrangement(obstacles)) return false;
  const vconfig = obsOpen(obstacles);
  for (let e0: Edge | undefined = e; e0; e0 = e0.info.to_virt) {
    makeSplineEdge(e0, obstacles, vconfig, EDGETYPE_SPLINE, false);
  }
  obsClose(vconfig);
  return true;
}

/**
 * Splines that avoid clusters where they must. True when the obstacles of
 * some edge touch: that edge is left without a spline, and the first one
 * prints why. C's other warning, for a NULL from Pobsopen, cannot happen here.
 * @see lib/fdpgen/clusteredges.c:compoundEdges
 */
export const compoundEdges: EdgeRouter = (g, pm) => {
  let failed = false;
  for (const n of nodesInSeq(g)) {
    for (const e of n.outEdges(g)) {
      if (!e.info.count) continue;
      if (e.head === n) {
        makeSelfArcs(e, graphNodesep(g));
      } else if (!routeCompound(e, pm)) {
        if (!failed) warnTouch(g, pm);
        failed = true;
      }
    }
  }
  return failed;
};
