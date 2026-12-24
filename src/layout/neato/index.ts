// SPDX-License-Identifier: EPL-2.0
/**
 * Neato layout engine entry point.
 *
 * Wires together neatoInitNode, setSeed, solveModel, adjustNodes,
 * splineEdges, neatoTranslate, and neatoSetAspect into the full neato
 * layout pipeline, and exports NEATO_LAYOUT_ENGINE for registration with
 * GvcContext.
 *
 * @see lib/neatogen/neatoinit.c:neato_layout
 * @see lib/neatogen/neatoprocs.h
 */

import type { Graph } from '../../model/graph.js';
import type { BuiltinEngine, LayoutEngine } from '../../gvc/context.js';
import { getNop, requestedNop, withNop, type NopLevel } from '../../common/nop.js';
import { initNop } from './nop.js';
import {
  MODE_KK,
  neatoInitNode,
  userPos,
  solveModel,
  neatoCleanup,
  MODEL_SHORTPATH,
  MODEL_CIRCUIT,
  MODEL_SUBSET,
  MODEL_MDS,
} from './init.js';
import { neatoMode } from './start.js';
import { neatoInitGraphDim, addZ } from './init-dim.js';
import { agerr, agwarningf } from '../../common/agerr.js';
import { agNameOf } from '../../model/cgraph-ops.js';
import type { AdjustData } from './adjust-modes.js';
import { removeOverlapWith, graphAdjustMode } from './fdp-adjust.js';
import { splineEdgesShifted, EDGETYPE_LINE } from './splines.js';
import { setEdgeTypeFromAttr } from '../dot/index.js';
import {
  pccomps,
  computeSubgraphBB,
  getPack,
  getPackInfo,
  getPackModeInfo,
  packGraphs,
  PackMode,
  type PackInfo,
} from '../pack/index.js';
import { CL_OFFSET } from '../twopi/pipeline.js';
import { isACluster } from '../dot/rank.js';
import { doGraphLabel } from '../dot/graph-label.js';
import { graphInit } from '../../common/graph-init.js';
import { placeGraphLabel } from '../dot/position-bbox.js';
import { gvPostprocess } from '../../common/postproc.js';
import { layoutMeasurer } from '../../common/nodeinit.js';
import { commonInitNodeEdge } from '../../common/nodeinit.js';
import { edgesInInitOrder, initEdgeLabels } from '../../common/edge-label-init.js';

// Re-export constants for downstream consumers
export {
  MODE_KK, MODE_MAJOR, MODE_HIER, MODE_IPSEP, MODE_SGD,
  MODEL_SHORTPATH, MODEL_CIRCUIT, MODEL_SUBSET, MODEL_MDS,
  neatoInitNode, setSeed, solveModel,
  neatoTranslate, neatoSetAspect, neatoCleanup,
} from './init.js';

// ---------------------------------------------------------------------------
// Mode parsing
// ---------------------------------------------------------------------------

/**
 * Parse the root `mode` attribute into a numeric mode constant (C neatoMode).
 * Defaults to MODE_MAJOR when unset; warns and defaults on an unknown value.
 *
 * @see lib/neatogen/neatoinit.c:neatoMode
 */
export function parseMode(g: Graph): number {
  return neatoMode(g);
}

// ---------------------------------------------------------------------------
// Model parsing
// ---------------------------------------------------------------------------

/** Edge attribute whose declaration lets `model=mds` stand. @see lib/neatogen/neatoinit.c:neatoModel */
const EDGE_LEN_ATTR = 'len';

/**
 * C's `agattr_text(g, AGEDGE, "len", 0)` lookup: true when the edge attribute
 * `len` has been declared anywhere in the root graph's dictionary. cgraph
 * declares it by an `edge [len=...]` default in the root or any subgraph (even
 * with no edge to use it) and by any edge carrying `len=`; the port keeps those
 * three places apart, so this walks all of them. Native-verified: an
 * `edge [len=2]` in a subgraph with no edges, or in a graph with no edges at
 * all, suppresses the warning; `node [len=2]` does not.
 *
 * @see lib/neatogen/neatoinit.c:neatoModel (agattr_text lookup)
 */
function edgeLenDeclared(g: Graph): boolean {
  if (g.edgeDefaults.has(EDGE_LEN_ATTR)) return true;
  for (const e of g.edges) if (e.attrs.has(EDGE_LEN_ATTR)) return true;
  for (const sub of g.subgraphs.values()) if (edgeLenDeclared(sub)) return true;
  return false;
}

/**
 * Parse the root `model` attribute into a numeric model constant (init.ts
 * numbering). Unset or empty is MODEL_SHORTPATH; `circuit`, `subset` and
 * `shortpath` match case-sensitively. `mds` stands only when the edge attribute
 * `len` is declared, else it warns and reverts to MODEL_SHORTPATH; any other
 * value warns and is ignored. Call once, where neato_layout does.
 *
 * @see lib/neatogen/neatoinit.c:neatoModel (605-627)
 */
export function parseModel(g: Graph): number {
  const p = g.attrs.get('model');
  if (p === undefined || p === '') return MODEL_SHORTPATH;
  if (p === 'circuit') return MODEL_CIRCUIT;
  if (p === 'subset') return MODEL_SUBSET;
  if (p === 'shortpath') return MODEL_SHORTPATH;
  if (p === 'mds') {
    if (edgeLenDeclared(g)) return MODEL_MDS;
    agwarningf(`edges in graph ${agNameOf(g.root)} have no len attribute. Hence, the mds model`);
    agerr('prev', 'is inappropriate. Reverting to the shortest path model.');
    return MODEL_SHORTPATH;
  }
  agwarningf(`Unknown value ${p} for attribute "model" in graph ${agNameOf(g.root)} - ignored`);
  return MODEL_SHORTPATH;
}

// ---------------------------------------------------------------------------
// Overlap removal
// ---------------------------------------------------------------------------

/**
 * Remove node overlaps with the mode neato_layout resolved once
 * (graphAdjustMode): C's removeOverlapWith dispatch for every mode.
 *
 * @see lib/neatogen/neatoinit.c:neato_layout (removeOverlapWith calls)
 * @see lib/neatogen/adjust.c:removeOverlapWith
 */
export function maybeRemoveOverlap(g: Graph, am: AdjustData): void {
  removeOverlapWith(g, am);
}

// ---------------------------------------------------------------------------
// neatoLayout
// ---------------------------------------------------------------------------

/**
 * C's neato_init_node_edge: neato_init_node then user_pos per node (user_pos
 * seeds a `pos=` input into the initial layout, P_SET/hasPos, so majorization
 * starts from it instead of a random init), then a SECOND loop calling
 * neato_init_edge -> common_init_edge, which creates ED_label(e) and ORs
 * GD_has_labels with EDGE_LABEL. Without it the edge label object never exists
 * and addXLabels' gate (has_labels & EDGE_LABEL) is dead.
 * @see lib/neatogen/neatoinit.c:128 neato_init_node_edge
 * @see lib/neatogen/neatoinit.c:68 neato_init_edge
 */
function neatoInitNodeEdge(g: Graph, ndim: number): void {
  for (const [, n] of g.nodes) {
    neatoInitNode(n, ndim);
    userPos(n, ndim, g.nodes.size);
  }
  const measurer = layoutMeasurer(g);
  if (measurer !== undefined) {
    for (const e of edgesInInitOrder(g)) initEdgeLabels(e, g, measurer);
  }
}

/**
 * Full neato layout pipeline for a single graph.
 *
 * Pipeline (matches neato_layout in C):
 * 1. Init common node geometry (lw, rw, ht defaults)
 * 2. Init each node (pos, UF_size, default width/height)
 * 3. Parse mode and seed from graph attributes
 * 4. Solve the layout (SGD, stress majorization, or KK)
 * 5. Optionally remove overlaps via VPSC
 * 6. Route edges as splines
 * 7. Translate so minimum position is (0,0)
 * 8. Convert inches → points into coord
 *
 * @see lib/neatogen/neatoinit.c:neato_layout
 */
export function neatoLayout(g: Graph): void {
  // C runs graph_init(g, LAYOUT_USES_RANKDIR) for EVERY engine from
  // gvLayoutJobs (gvlayout.c:81) before the engine's layout(). neato does not
  // set LAYOUT_USES_RANKDIR, so useRankdir=false: the real rankdir lands in
  // bits 2-3 and the effective rankdir stays TB. graph_init also creates the
  // ROOT graph label (do_graph_label) — without it GD_label(g) is NULL and
  // gv_postprocess's `GD_label(g) && !set` gate skips BOTH the bb expansion and
  // place_root_label. @see lib/common/input.c:600 graph_init
  graphInit(g, false);
  // C: neato_init_graph calls setEdgeType(g, EDGETYPE_LINE) — the FUNCTION
  // (utils.c:1423), which reads the `splines` attr and uses EDGETYPE_LINE only
  // as the DEFAULT. The bare macro would pin LINE and ignore `splines=`.
  // @see lib/neatogen/neatoinit.c:598
  setEdgeTypeFromAttr(g, EDGETYPE_LINE);
  commonInitNodeEdge(g);
  // neato_init_graph reads dim/dimen first, so ND_pos has GD_ndim entries.
  neatoInitNodeEdge(g, neatoInitGraphDim(g));
  if (getNop() !== 0) {
    addZ(g);
    initNop(g);
    placeGraphLabel(g);
    gvPostprocess(g, false);
    return;
  }

  const mode = parseMode(g);
  // C resolves the overlap mode once, before any component. @see neatoinit.c:1369
  const am = graphAdjustMode(g);
  const model = parseModel(g);

  // C uses pccomps (pin-aware): components with a pinned node are collected
  // first (index 0) so the packer can hold them fixed. @see neatoinit.c:1391
  const pack = neatoPack(g, mode);
  const { graphs: comps, pinned } = pack >= 0
    ? pccomps(g, '_neato_cc')
    : { graphs: [g], pinned: false };
  if (comps.length > 1) {
    layoutComponents(g, comps, { mode, model, am }, pinned);
  } else {
    solveModel(g, mode, model, am); // srand48 happens inside (C checkStart)
    maybeRemoveOverlap(g, am);
    // C: spline_edges shifts pos to the origin, syncs coord, routes.
    splineEdgesShifted(g);
  }
  // C: addZ before gv_postprocess on every path (neatoinit.c:1417,1433).
  addZ(g);
  // C: addCluster registers top-level clusters (label + compute_bb)
  // after layout; gv_postprocess then places the cluster labels.
  addClusters(g);
  // C runs compute_bb after routing only in its Pack >= 0 branch. The Pack < 0
  // branch (mode=KK with no pack) keeps the bb spline_edges made, which counts
  // a no-free relayout's stale beziers and carries neato_set_aspect's scale.
  // @see lib/neatogen/neatoinit.c:1416
  // @see lib/neatogen/neatoinit.c:1431-1436
  if (pack >= 0) g.info.bb = computeSubgraphBB(g, 0);
  // C: gv_postprocess(g, !noTranslate) — place_graph_label (cluster labels),
  // then addXLabels, which is what positions the *edge* labels under neato:
  // neato never sets ED_label(e)->pos during routing (unlike dot's
  // dot_position), so the label arrives here unset and is placed by the
  // xlabel map placement pass. @see lib/neatogen/neatoinit.c:1440
  placeGraphLabel(g);
  gvPostprocess(g);
}

/**
 * C's Pack decision: unset `pack` with no `packmode` packs (CL_OFFSET) unless
 * layoutMode is MODE_KK (0); a set `packmode` always packs. Negative means the
 * whole graph is laid out at once.
 * @see lib/neatogen/neatoinit.c:1371-1383 (neato_layout)
 */
function neatoPack(g: Graph, layoutMode: number): number {
  const pinfo: PackInfo = {
    aspect: 1, sz: 0, margin: CL_OFFSET, doSplines: false,
    mode: PackMode.Undef, fixed: null, vals: null, flags: 0,
  };
  const mode = getPackModeInfo(g, PackMode.Undef, pinfo);
  const pack = getPack(g, -1, CL_OFFSET);
  if (mode === PackMode.Undef) return pack < 0 && layoutMode !== MODE_KK ? CL_OFFSET : pack;
  return pack < 0 ? CL_OFFSET : pack;
}

/**
 * Register direct cluster subgraphs: build their labels and tight
 * member bounding boxes for emission.
 * @see lib/neatogen/neatoinit.c:addCluster
 */
function addClusters(g: Graph): void {
  const clusters: Graph[] = [];
  for (const subg of g.subgraphs.values()) {
    if (!isACluster(subg) || subg === g.root) continue;
    doGraphLabel(subg, layoutMeasurer(g));
    subg.info.bb = computeSubgraphBB(subg, 0);
    clusters.push(subg);
  }
  if (clusters.length === 0) return;
  g.info.clust = clusters;
  g.info.n_cluster = clusters.length;
}

/**
 * Disconnected graphs: stress-solve each component (the RNG is
 * reseeded per component, as C's checkStart runs inside majorization),
 * route its edges, then pack the components in l_node mode with
 * spline-aware translation, and translate the whole drawing to the
 * origin.
 * @see lib/neatogen/neatoinit.c:neato_layout (Pack >= 0 branch)
 */
function layoutComponents(
  g: Graph, comps: Graph[], solve: { mode: number; model: number; am: AdjustData }, pinned: boolean,
): void {
  for (const gc of comps) {
    // @see lib/neatogen/neatoinit.c:1398 (setEdgeType FUNCTION, per component)
    setEdgeTypeFromAttr(gc, EDGETYPE_LINE);
    solveModel(gc, solve.mode, solve.model, solve.am);
    maybeRemoveOverlap(gc, solve.am);
    splineEdgesShifted(gc);
  }
  // C sets fixed[0]=true when a pinned node is present: pccomps merges every
  // pinned component into index 0, which packGraphs then holds in place.
  // @see lib/neatogen/neatoinit.c:1400-1405
  const pinfo: PackInfo = {
    aspect: 1, sz: 0, margin: CL_OFFSET, doSplines: false,
    mode: PackMode.Node, fixed: null, vals: null, flags: 0,
  };
  getPackInfo(g, PackMode.Node, CL_OFFSET, pinfo);
  // C sets pinfo.fixed and pinfo.doSplines AFTER getPackModeInfo, right before
  // packGraphs (getPackInfo resets both). fixed[0]=true holds the merged
  // pinned component in place; doSplines makes the packer follow each
  // component's routed splines. @see lib/neatogen/neatoinit.c:1405-1409
  pinfo.fixed = pinned ? comps.map((_, i) => i === 0) : null;
  pinfo.doSplines = true;
  packGraphs(comps.length, comps, g, pinfo);
  // C does NOT translate here — after packGraphs it runs compute_bb (no shift)
  // then gv_postprocess, whose translate_drawing shifts the packed drawing to
  // the origin AFTER addXLabels. Translating here (a premature shiftOneGraph)
  // makes addXLabels run in the origin frame while C runs it in the packed
  // (pre-translate) frame; round() in the xlabel obstacle rects then tips the
  // edge-label side-selection knife-edge (lp off by one label height on
  // share-nhg/2476/2470). Leave the shift to gvPostprocess.
  // @see lib/neatogen/neatoinit.c:neato_layout (compute_bb then gv_postprocess)
  // @see lib/common/postproc.c:gv_postprocess (addXLabels before translate_drawing)
  g.info.bb = computeSubgraphBB(g, 0);
}

// ---------------------------------------------------------------------------
// NEATO_LAYOUT_ENGINE
// ---------------------------------------------------------------------------

/**
 * LayoutEngine descriptor for registration with GvcContext.
 *
 * @see lib/gvc/gvplugin.h:gvlayout_engine_s
 * @see lib/neatogen/neatoprocs.h
 */
export const NEATO_LAYOUT_ENGINE: LayoutEngine = {
  type: 'neato',
  layout: (g) => withNop(requestedNop(), () => neatoLayout(g)),
  cleanup: neatoCleanup,
};

function nopEngine(type: BuiltinEngine, level: NopLevel): LayoutEngine {
  return { type, layout: (g) => withNop(level, () => neatoLayout(g)), cleanup: neatoCleanup };
}

/**
 * neato without the layout: see src/common/nop.ts for what each keeps.
 * @see plugin/neato_layout/gvlayout_neato_layout.c:gvlayout_neato_types
 */
export const NOP_LAYOUT_ENGINES: readonly LayoutEngine[] = [
  nopEngine('nop', 1), nopEngine('nop1', 1), nopEngine('nop2', 2),
];
