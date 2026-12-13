// SPDX-License-Identifier: EPL-2.0

/**
 * Dot layout engine entry point.
 *
 * Wires together the full dot layout pipeline:
 *   setAspect → dotInitSubg → dotInitNodeEdge →
 *   dotRank → dotMincross → dotPosition →
 *   removeFill → dotSameports → dotSplines → dotCompoundEdges
 *
 * Also exports DOT_LAYOUT_ENGINE, the LayoutEngine registration object
 * used by GvcContext.
 *
 * @see lib/dotgen/dotinit.c:dot_layout
 * @see lib/dotgen/dotinit.c:dotLayout (static)
 */

import type { Graph } from '../../model/graph.js';
import type { LayoutEngine } from '../../gvc/context.js';
import { setAspect } from './aspect.js';
import { dotRank } from './rank.js';
import { dotMincross } from './mincross.js';
import { dotPosition } from './position.js';
import { dotSameports } from './sameport.js';
import { dotSplines } from './splines.js';
import { dotCompoundEdges } from './compound.js';
import { mapbool } from './rank.js';
import { EDGETYPE_SPLINE, EDGETYPE_NONE } from './splines.js';
import { edgeTypeFromString } from './splines-type.js';
import {
  dotInitSubg,
  dotInitNodeEdge,
  removeFill,
  dotCleanup,
  dotGraphInit,
} from './init.js';
import { gvPostprocess } from '../../common/postproc.js';
import {
  getPack, getPackModeInfo, getPackInfo, PackMode,
} from '../pack/index.js';
import type { PackInfo } from '../pack/index.js';
import { ratioIsNone, layoutAndPack, cccompsWithClusters } from './pack-components.js';
import { ownAttrs } from '../../model/lazy-attrs.js';

// Re-export init helpers for external consumers.
export {
  CL_CROSS,
  dotInitNode,
  dotInitEdge,
  dotInitSubg,
  dotInitNodeEdge,
  removeFill,
  dotCleanup,
  dotGraphInit,
  RANKDIR_TB,
  RANKDIR_LR,
  RANKDIR_BT,
  RANKDIR_RL,
} from './init.js';

// ---------------------------------------------------------------------------
// setEdgeType — writes EDGETYPE into the low nibble of GD_flags
// @see lib/common/const.h:setEdgeType
// ---------------------------------------------------------------------------

/**
 * Stores the edge-type flag in the low 4 bits of g.info.flags.
 * Mirrors the C macro setEdgeType(g, t).
 *
 * @see lib/common/const.h:setEdgeType
 */
export function setEdgeType(g: Graph, t: number): void {
  g.info.flags = (g.info.flags & ~0xf) | (t & 0xf);
}

/**
 * Set the edge type from the graph's `splines` attribute: unset → defaultValue,
 * empty string → NONE, otherwise the parsed value. Mirrors C's setEdgeType
 * (which reads `agget(g, "splines")`). @see lib/common/utils.c:setEdgeType
 *
 * C's `agget` resolves a graph attribute up the ancestor chain, so a component
 * subgraph sees the root's `splines`. The port's `attrs` map holds only the
 * attributes written on that graph, so walk to the root ourselves — otherwise
 * the per-component call sites (neato's `gc`, sfdp's `sg`) read `undefined` and
 * silently fall back to the default.
 */
export function setEdgeTypeFromAttr(g: Graph, defaultValue: number): void {
  let s = g.attrs.get('splines');
  for (let p = g.parent; s === undefined && p !== null; p = p.parent) {
    s = p.attrs.get('splines');
  }
  let et: number;
  if (s === undefined) et = defaultValue;
  else if (s === '') et = EDGETYPE_NONE;
  else et = edgeTypeFromString(s, defaultValue);
  setEdgeType(g, et);
}

// ---------------------------------------------------------------------------
// getAttrInt — attribute reading helper
// ---------------------------------------------------------------------------

/**
 * Reads an integer graph attribute, returning defaultVal if not set.
 * Mirrors late_int() from lib/common/utils.c for graph-level reads.
 *
 * @see lib/common/utils.c:late_int
 */
export function getAttrInt(g: Graph, key: string, defaultVal: number): number {
  const v = g.attrs.get(key);
  if (v === undefined || v === '') return defaultVal;
  const n = parseInt(v, 10);
  return isNaN(n) ? defaultVal : n;
}

// ---------------------------------------------------------------------------
// Pipeline phase helpers — each phase is its own function so that
// dotLayoutPipeline stays within the 30-line body limit.
// ---------------------------------------------------------------------------

/**
 * abomShift is port-only (AD-2): C's abomination uses rank -1 and leaves ND_rank
 * alone, so a later layout starts from unshifted ranks. expand_ranksets adds to a
 * rank set member's old ND_rank when no free ran, so the old shift comes off too.
 * @see lib/dotgen/flat.c:abomination
 * @see lib/dotgen/rank.c:expand_ranksets
 */
function resetAbomShift(g: Graph): void {
  const shift = g.info.abomShift ?? 0;
  if (shift !== 0) {
    for (const n of g.nodes.values()) n.info.rank = (n.info.rank ?? 0) - shift;
  }
  g.info.abomShift = 0;
}

/**
 * Phase 0: parse rankdir, set edge type, and run aspect + init passes.
 * dotGraphInit must run first so g.info.flip is set before nodeinit uses it.
 * @see lib/common/input.c:600-663 graph_init
 * @see lib/dotgen/dotinit.c:dotLayout (static)
 */
export function dotPhaseInit(g: Graph): void {
  resetAbomShift(g);
  dotGraphInit(g);
  setEdgeTypeFromAttr(g, EDGETYPE_SPLINE);
  setAspect(g);
  dotInitSubg(g);
  dotInitNodeEdge(g);
}

/**
 * Phase 4a: post-position passes WITHOUT the final gvPostprocess —
 * removeFill, sameports, splines, compound. This is C's static `dotLayout`
 * tail; the per-component pack branch runs exactly this (gvPostprocess is run
 * once on the root afterwards, not per component).
 *
 * Returns dot_splines' status: C's `if (r != 0) return r;` skips
 * dot_compoundEdges, and the caller's doDot/dot_layout then skip
 * dotneato_postprocess. Since graphviz 16.1 (8fd4b59ef) this is non-zero when
 * splines=ortho cannot build its maze (tests/2784.dot).
 * @see lib/dotgen/dotinit.c:dotLayout (static)
 */
export function dotPhasePostNoFinish(g: Graph): number {
  removeFill(g);
  dotSameports(g);
  const r = dotSplines(g);
  if (r !== 0) return r;
  // C: if (mapbool(agget(g, "compound"))) dot_compoundEdges(g);
  // agget on a pack-branch component subgraph (_cc_N) falls back to the
  // attribute default declared by the root's `compound=true`, so C's gate
  // passes per component; mirror that with a root fallback (local wins).
  // @see lib/dotgen/dotinit.c:338
  if (mapbool(g.attrs.get('compound') ?? g.root.attrs.get('compound'))) dotCompoundEdges(g);
  return 0;
}

/**
 * Phase 4: post-position passes — the no-finish tail plus gvPostprocess to
 * rotate/translate coordinates per rankdir. A splines failure is a doDot
 * error, so `dot_layout` returns WITHOUT dotneato_postprocess: native 16.1
 * still renders (exit 0) from the untranslated layout coordinates.
 * @see lib/dotgen/dotinit.c:dotLayout (static)
 * @see lib/dotgen/dotinit.c:dot_layout (`if (doDot(g) != 0) return;`)
 * @see lib/common/postproc.c:dotneato_postprocess
 */
export function dotPhasePost(g: Graph): void {
  if (dotPhasePostNoFinish(g) !== 0) return;
  gvPostprocess(g);
}

// ---------------------------------------------------------------------------
// dotLayoutPipeline — the static dotLayout function from dotinit.c
// ---------------------------------------------------------------------------

/**
 * How many pipeline phases to run: C's
 * `late_int(g, agfindgraphattr(g, "phase"), -1, 1)`.
 *
 * The DOT attribute is `phase`; `maxphase` is only the name of C's local
 * variable. The port read `maxphase` as the attribute name, so it responded to
 * a name C ignores and ignored the one C honours — invisible to every parity
 * track, because no corpus graph declares either (found via the attribute
 * blind-spot scan, test/corpus/attr-frequency.ts).
 *
 * late_int's `minimum` argument is 1, and it clamps rather than rejects, so a
 * present-but-smaller value becomes 1 — only an ABSENT or unparseable value
 * yields the -1 "run everything" default.
 * @see lib/dotgen/dotinit.c:297 · lib/common/utils.c:40 late_int
 */
function graphPhase(g: Graph): number {
  const v = g.attrs.get('phase');
  if (v === undefined || v === '') return -1;
  // strtol parses a numeric PREFIX, so "3abc" is 3, and parseInt agrees. The
  // two failure exits return defaultValue WITHOUT clamping, so `phase=abc`
  // runs the whole pipeline while `phase=0` clamps up to 1 — the distinction
  // getAttrInt cannot express, since it collapses both onto defaultVal.
  const n = parseInt(v, 10);
  if (isNaN(n) || n > 2147483647) return -1;
  return n < 1 ? 1 : n;
}

/**
 * Declare a node attribute with an empty default, as `agattr_text(g, AGNODE,
 * name, "")` does. An existing root definition has its default reset to "",
 * and stays printed (write.c prints a declared default even when empty); with
 * none, the port's convention for an empty default is a missing key, so
 * nothing is stored. Subgraph definitions are local symbols and keep theirs.
 * @see lib/cgraph/attr.c:setattr (update old local definition)
 */
function declareEmptyNodeAttr(g: Graph, name: string): void {
  if (g.nodeDefaults.has(name)) g.nodeDefaults.set(name, '');
}

/**
 * Write each node's rank, and from phase 2 its order, as node attributes when
 * a `phase` stop ends the layout early.
 * @see lib/dotgen/dotinit.c:attach_phase_attrs
 */
function attachPhaseAttrs(g: Graph, maxphase: number): void {
  declareEmptyNodeAttr(g, 'rank');
  declareEmptyNodeAttr(g, 'order');
  for (const n of g.nodes.values()) {
    // ITOS of calloc'd ints: an unset field is 0.
    if (maxphase >= 1) ownAttrs(n).set('rank', String(n.info.rank ?? 0));
    if (maxphase >= 2) ownAttrs(n).set('order', String(n.info.order ?? 0));
  }
}

/**
 * Runs the full dot layout pipeline on graph g.
 *
 * The optional `phase` attribute (read from g.attrs) controls how many
 * phases run (1=rank only, 2=+mincross, 3=+position, ≥4 or absent=all).
 *
 * C's `dotLayout` checks `dot_mincross`'s return code and returns immediately
 * on failure, skipping `dot_position` (phase 3) and `dotneato_postprocess`
 * entirely — `dot_position` is never reached with a rank/cluster-window state
 * that `dot_mincross` has already given up on (e.g. a cluster's rank window
 * outliving root's rank-array allocation after malformed-input rankset
 * recovery deletes cluster members but leaves the window unshrunk). The port
 * previously discarded `dotMincross`'s return value and always ran
 * `dotPosition` regardless, so `dotPosition` could observe exactly that
 * unreachable-in-C state and crash (e.g. `position-ycoords.ts:clustHt`
 * indexing the root rank array one past its allocated length). Corpus 1581
 * was the input for this until graphviz!5195 (issue #376); no known input
 * makes `dot_mincross` fail now, and pipeline-abort.test.ts sets the status
 * by hand.
 * @see lib/dotgen/dotinit.c:dotLayout (static) — `if (rc != 0) return rc;`
 *   after `dot_mincross`, propagated through `doDot`/`dot_layout` to also
 *   skip `dotneato_postprocess`.
 *
 * C applies the identical `if (r != 0) return r;` check after `dot_position`
 * (dotinit.c:322-325), also skipping `dotPhasePost` (removeFill/sameports/
 * splines/compound) and `gvPostprocess`. `dot_position` fails when
 * `create_aux_edges` finds an edge longer than INT_MAX (`Edge length ...
 * larger than maximum`) or `dot_concentrate` fails (`rebuild_vlists: lead is
 * null for rank N`; corpus 2825 until graphviz!5195, issue #376); C's
 * renderer then walks the still-fully-connected `Agraph_t` but every node
 * fails `node_in_box` against the never-computed (all-zero) `GD_bb`, so only
 * cluster frames (also zero-sized, since `set_aspect`/cluster geometry never
 * ran) reach the page. The port previously discarded `dotPosition`'s return
 * value and always ran `dotPhasePost`, producing a full (non-degenerate)
 * rendering where C produces near-empty output.
 */
export function dotLayoutPipeline(g: Graph): void {
  const maxphase = graphPhase(g);
  dotPhaseInit(g);
  dotRank(g);
  // A phase stop is a SUCCESS return in C (dotLayout returns 0), and
  // `dot_layout` skips dotneato_postprocess only when doDot reports an ERROR
  // (dotinit.c:512-517). So the postprocess still runs on every phase stop —
  // without it the drawing keeps raw layout coordinates and is translated off
  // the origin. The rc/posRc paths below are the error paths and stay bare.
  if (maxphase === 1) { attachPhaseAttrs(g, 1); gvPostprocess(g); return; }
  const rc = dotMincross(g);
  if (rc !== 0) return;
  if (maxphase === 2) { attachPhaseAttrs(g, 2); gvPostprocess(g); return; }
  const posRc = dotPosition(g);
  if (posRc !== 0) return;
  // C passes 2 here too: positions are attached on output.
  if (maxphase === 3) { attachPhaseAttrs(g, 2); gvPostprocess(g); return; }
  dotPhasePost(g);
}

// ---------------------------------------------------------------------------
// doDot — the pack-aware layout dispatcher
// @see lib/dotgen/dotinit.c:doDot
// ---------------------------------------------------------------------------

/** Offset/margin default for packing, in points. @see lib/pack/pack.h:CL_OFFSET */
const CL_OFFSET = 8;

/** A zeroed PackInfo the getPack* readers fill in. @see lib/pack/pack.h:pack_info */
function newPackInfo(): PackInfo {
  return {
    aspect: 1, sz: 0, margin: CL_OFFSET, doSplines: false,
    mode: PackMode.Node, fixed: null, vals: null, flags: 0,
  };
}

/**
 * Port of C's `doDot`: when `pack`/`packmode` is set, decompose the graph into
 * connected components, lay out each one, and polyomino-pack them; otherwise
 * (and for a single component, or a non-R_NONE ratio) fall back to whole-graph
 * `dotLayoutPipeline`. The thin component loop + cluster carry live in
 * pack-components.ts (ADR-1). `dotLayoutPipeline` already includes the root
 * `gvPostprocess`, so the simple arms map exactly to C's `dotLayout(g)` +
 * `dotneato_postprocess(g)`; the pack arm runs `gvPostprocess` once inside
 * `layoutAndPack`.
 *
 * @see lib/dotgen/dotinit.c:doDot
 */
export function doDot(g: Graph): void {
  const pinfo = newPackInfo();
  const Pack = getPack(g, -1, CL_OFFSET);
  const mode = getPackModeInfo(g, PackMode.Undef, pinfo);
  getPackInfo(g, PackMode.Node, CL_OFFSET, pinfo);
  // No pack information: old dot with components handled during layout.
  if (mode === PackMode.Undef && Pack < 0) {
    dotLayoutPipeline(g);
    return;
  }
  // Fill in default values (C doDot: l_undef → l_graph; Pack<0 → CL_OFFSET).
  let pack = Pack;
  if (mode === PackMode.Undef) pinfo.mode = PackMode.Graph;
  else if (pack < 0) pack = CL_OFFSET;
  pinfo.margin = pack; // pack >= 0 here
  pinfo.fixed = null;
  // Cluster-aware decomposition: cluster members stay in one component, and each
  // component carries a clone of its clusters/same-rank sets (C's cccomps).
  const { comps, origOf } = cccompsWithClusters(g);
  if (comps.length === 1) {
    dotLayoutPipeline(g);
  } else if (ratioIsNone(g)) {
    pinfo.doSplines = true;
    layoutAndPack(g, comps, pinfo, origOf);
    for (const comp of comps) resetAbomShift(comp); // the next layout builds new components
  } else {
    // Non-trivial ratio with multiple components: C lays out the whole graph.
    dotLayoutPipeline(g);
  }
}

// ---------------------------------------------------------------------------
// dotLayoutEntry — the public LayoutEngine.layout function
// ---------------------------------------------------------------------------

/**
 * LayoutEngine.layout implementation for the dot engine.
 * Skips empty graphs (matching C's agnnodes(g) guard).
 *
 * @see lib/dotgen/dotinit.c:dot_layout
 */
export function dotLayoutEntry(g: Graph): void {
  if (g.nodes.size === 0) return;
  doDot(g);
}

// ---------------------------------------------------------------------------
// DOT_LAYOUT_ENGINE — registration object
// ---------------------------------------------------------------------------

/**
 * The dot layout engine registration object.
 * Register with GvcContext.register(DOT_LAYOUT_ENGINE).
 *
 * @see lib/gvc/gvplugin.h:gvlayout_engine_s
 * @see lib/dotgen/dotinit.c:dot_layout
 */
export const DOT_LAYOUT_ENGINE: LayoutEngine = {
  type: 'dot',
  layout: dotLayoutEntry,
  cleanup: dotCleanup,
};
