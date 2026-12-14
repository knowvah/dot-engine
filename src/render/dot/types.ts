// SPDX-License-Identifier: EPL-2.0

/** Shared shapes for the dot/xdot renderer and its agwrite serializer. */

import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import type { Edge } from '../../model/edge.js';
import type { Values } from './obj-record.js';
import type { StoredGraphAttrs, XdotRun } from './write-back.js';

/** Accumulated xdot draw strings for one model object (agset side-table). */
export interface XdotDraws {
  draw?: string;
  ldraw?: string;
  hdraw?: string;
  tdraw?: string;
  hldraw?: string;
  tldraw?: string;
}

/** The graph whose body is being written, and what its statements depend on. */
export interface WriteScope {
  readonly g: Graph;
  /** The defaults in force here, which each statement's values are compared with. */
  readonly nodeDefaults: Values;
  readonly edgeDefaults: Values;
  /** The nodes with an edge in `g`. @see lib/cgraph/write.c:has_no_edges */
  readonly linked: ReadonlySet<Node>;
}

/** Mutable state threaded through the recursive agwrite serializer. */
export interface SerCtx {
  out: string[];
  /** subgraph → preorder number (write.c:subgdfs). */
  preorder: Map<Graph, number>;
  /** node → preorder of the subgraph it was last written in (node_last_written). */
  nodeLW: Map<Node, number>;
  /** Edges the current body has pended, keyed on `Edge.seq` (AGSEQ), which dedupes as the C's
   *  ordered dictionary does. Empty at the start of every body's node walk.
   *  @see lib/cgraph/write.c:info_t (edges_todo) */
  edgesTodo: Map<number, Edge>;
  /** `Edge.seq` of every edge already written in this agwrite.
   *  @see lib/cgraph/write.c:info_t (edges_done) */
  edgesDone: Set<number>;
  /** The edges written so far, in the order of their statements. */
  edgesWritten: Edge[];
  /** objects whose attributes have already been emitted (AGATTRWF/attrs_written).
   *  A new set is set_attrwf's clearing pass. @see lib/cgraph/write.c:set_attrwf, attrs_written */
  attrsWritten: Set<Node | Edge>;
  /** The names to print in brackets. @see Graph.htmlAttrNames */
  htmlNames: Graph['htmlAttrNames'];
  /** What this render drew; undefined in a format that stores no draw strings. */
  run: XdotRun | undefined;
  /** Each node's record, built when it is first tested. */
  // Code review: one full record per node lives until serialize returns. Revisit if memory on graphs
  // of 10^5 nodes or more becomes a concern.
  nodeRecords: Map<Node, Values>;
  /** The root's node defaults. @see obj-record.ts notDefaultAttrs */
  rootNodeDefaults: Values;
  /** What this render stores on each graph. @see write-back.ts storedGraphAttrs */
  stored: StoredGraphAttrs;
  /** The subgraphs written as part of their parent. @see lib/cgraph/write.c:irrelevant_subgraph */
  omitted: Set<Graph>;
  /** current indentation depth. */
  level: number;
}
