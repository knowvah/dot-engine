// SPDX-License-Identifier: EPL-2.0

/**
 * The nop engines: neato on a graph that already has positions. What the input
 * leaves out (edges, boxes, labels) is filled in as neato does it.
 *
 * @see lib/neatogen/neatoinit.c:init_nop
 * @see plugin/neato_layout/gvlayout_neato_layout.c:nop1_layout, nop2_layout
 */

import { agerr, agerrorf } from '../../common/agerr.js';
import { graphAttrInherited, nodeAttr } from '../../common/attr-get.js';
import { addLabelBB, expandbbf, type LabelBox } from '../../common/compute-bb.js';
import { GVSPLINES, setState } from '../../common/layout-state.js';
import { layoutMeasurer } from '../../common/nodeinit.js';
import { getNop } from '../../common/nop.js';
import { scanCommaDoubles } from '../../common/scan-doubles.js';
import { stashBezierArrows } from '../../common/splines-clip.js';
import type { TextlabelT } from '../../common/types.js';
import { RenderError } from '../../errors.js';
import { graphXdots } from '../../gvc/init-xdot.js';
import { xdotBB } from '../../gvc/xdot-bb.js';
import { agNameOf } from '../../model/cgraph-ops.js';
import type { Edge } from '../../model/edge.js';
import type { Box } from '../../model/geom.js';
import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import { doGraphLabel } from '../dot/graph-label.js';
import { isACluster, mapbool } from '../dot/rank.js';
import { computeSubgraphBB } from '../pack/index.js';
import { setEdgeLen } from './edge-len.js';
import { adjustNodesFull } from './fdp-adjust.js';
import { assignNodeIds, neatoSetAspect } from './init.js';
import { neatoTranslate, parseNeatoDrawing } from './set-aspect.js';
import { splineEdges } from './splines.js';
import { setLabel, userSpline } from './user-spline.js';

const POINTS_PER_INCH = 72;

/** How many edges have a position. @see lib/neatogen/neatoinit.c:pos_edge */
type PosEdges = 'none' | 'some' | 'all';

/** @see lib/neatogen/neatoinit.c:nop_init_edges */
function nopInitEdges(g: Graph): PosEdges {
  if (g.edges.length === 0) return 'all';
  if (getNop() < 2) return 'none';
  let nedges = 0;
  for (const n of g.nodes.values()) {
    for (const e of n.outEdges(g)) if (userSpline(e)) nedges++;
  }
  if (nedges === 0) return 'none';
  return nedges === g.edges.length ? 'all' : 'some';
}

/**
 * The `bb` of a graph, with its corners in order: `-y` output has them swapped.
 * @see lib/neatogen/neatoinit.c:chkBB
 */
function chkBB(g: Graph): Box | null {
  const { vals } = scanCommaDoubles(graphAttrInherited(g, 'bb') ?? '', 4);
  if (vals.length < 4) return null;
  const [llx, y0, urx, y1] = vals as [number, number, number, number];
  const [lly, ury] = y0 > y1 ? [y1, y0] : [y0, y1];
  return { ll: { x: llx, y: lly }, ur: { x: urx, y: ury } };
}

/** @see lib/neatogen/neatoinit.c:add_cluster */
function addCluster(g: Graph, subg: Graph): void {
  (g.info.clust ??= []).push(subg);
  g.info.n_cluster = g.info.clust.length;
  doGraphLabel(subg, layoutMeasurer(g));
}

/**
 * Registers `subg` as a cluster of `parent` if it is one and has a box; looks for
 * clusters inside it otherwise.
 * @see lib/neatogen/neatoinit.c:dfs
 */
function dfs(subg: Graph, parent: Graph): void {
  const bb = isACluster(subg) ? chkBB(subg) : null;
  if (bb === null) {
    for (const sg of subg.subgraphs.values()) dfs(sg, parent);
    return;
  }
  subg.info.bb = bb;
  addCluster(parent, subg);
  nopInitGraphs(subg);
}

/** Reads the clusters and the graph labels. @see lib/neatogen/neatoinit.c:nop_init_graphs */
function nopInitGraphs(g: Graph): void {
  setLabel(g.info.label as TextlabelT | undefined, graphAttrInherited(g, 'lp'));
  for (const subg of g.subgraphs.values()) dfs(subg, g);
}

/** @see lib/neatogen/neatoinit.c:init_nop (the hasPos test) */
function requirePositions(nodes: readonly Node[], g: Graph): void {
  for (const n of nodes) {
    const name = agNameOf(n);
    if (n.info.posSet !== true && !name.startsWith('cluster')) {
      const what = `node ${name} in graph ${agNameOf(g)} has no position`;
      agerrorf(what);
      agerr('prev', 'as required by the -n flag');
      throw new RenderError(`${what}, which a nop layout needs`, 'RENDER_ERROR', { context: { node: name } });
    }
    setLabel(n.info.xlabel as TextlabelT | undefined, nodeAttr(n, g, 'xlp'));
  }
}

/**
 * All of C's compute_bb: computeSubgraphBB leaves out the node xlabels, the
 * clusters and the graph label, which the other engines add later.
 * @see lib/common/utils.c:compute_bb
 */
function computeBB(g: Graph): Box {
  for (const n of g.nodes.values()) {
    const [x = 0, y = 0] = n.info.pos ?? [];
    n.info.coord = { x: x * POINTS_PER_INCH, y: y * POINTS_PER_INCH };
  }
  const { ll, ur } = computeSubgraphBB(g, 0);
  const b = { llx: ll.x, lly: ll.y, urx: ur.x, ury: ur.y };
  const addLabel = (label: unknown): void => {
    if ((label as TextlabelT | undefined)?.set) addLabelBB(b, label as LabelBox, false);
  };
  for (const n of g.nodes.values()) addLabel(n.info.xlabel);
  for (const { info } of g.info.clust ?? []) {
    expandbbf(b, { llx: info.bb.ll.x, lly: info.bb.ll.y, urx: info.bb.ur.x, ury: info.bb.ur.y });
  }
  addLabel(g.info.label);
  return { ll: { x: b.llx, y: b.lly }, ur: { x: b.urx, y: b.ury } };
}

/** @see lib/neatogen/neatoinit.c:freeEdgeInfo */
function freeEdgeInfo(g: Graph): void {
  for (const e of g.edges) e.info.spl = undefined;
}

/** C makes the arrows when it draws; the port needs them on the finished spline. */
function drawArrows(edges: readonly Edge[]): void {
  for (const e of edges) for (const bz of e.info.spl?.list ?? []) stashBezierArrows(e, bz);
}

/** Scales the drawing as `ratio` asks; true if a node moved, adjusted ones included. */
function placeNodes(g: Graph, hasBackground: boolean): boolean {
  const didAdjust = getNop() === 1 && !hasBackground && adjustNodesFull(g) !== 0;
  const label = g.info.label as TextlabelT | undefined;
  if (didAdjust && label) label.set = false;
  g.info.bb = computeBB(g);
  if (hasBackground) g.info.bb = xdotBB(g);
  const { ll } = g.info.bb;
  const translate = !mapbool(g.attrs.get('notranslate'));
  if (translate && !hasBackground && (ll.x !== 0 || ll.y !== 0)) neatoTranslate(g);
  return neatoSetAspect(g) || didAdjust;
}

/**
 * Fills in the layout around the given positions.
 * @throws RenderError `RENDER_ERROR` if a node has no position
 * @see lib/neatogen/neatoinit.c:init_nop
 */
export function initNop(g: Graph): void {
  const nodes = assignNodeIds(g); // scan_graph
  setEdgeLen(g);
  requirePositions(nodes, g);
  nopInitGraphs(g);
  let posEdges = nopInitEdges(g);
  const hasBackground = graphXdots(g) !== undefined;
  parseNeatoDrawing(g);
  // A background fits the positions as they are, so nothing may stretch them.
  if (hasBackground && g.info.drawing) g.info.drawing.ratioKind = 'none';
  const moved = placeNodes(g, hasBackground);
  if (posEdges !== 'none' && moved) {
    freeEdgeInfo(g);
    posEdges = 'none';
  }
  const given = g.edges.filter((e) => e.info.spl !== undefined);
  drawArrows(given);
  if (posEdges !== 'all' || getNop() === 3) splineEdges(g);
  else setState(GVSPLINES);
}
